import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const doctorId = searchParams.get('doctorId');
    const patientId = searchParams.get('patientId');
    const branchId = searchParams.get('branchId');
    const status = searchParams.get('status');
    const date = searchParams.get('date');

    const where: any = {};
    if (doctorId) where.doctorId = doctorId;
    if (patientId) where.patientId = patientId;
    if (branchId) where.branchId = branchId;
    if (status) where.status = status;
    if (date) where.appointmentDate = date;

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        patient: {
          select: { id: true, uhid: true, fullName: true, phone: true, gender: true, dateOfBirth: true },
        },
        doctor: {
          select: { id: true, fullName: true, specialization: true, consultationFee: true },
        },
        department: {
          select: { id: true, name: true, code: true },
        },
        branch: {
          select: { id: true, name: true, city: true, phone: true },
        },
        invoice: {
          select: { id: true, invoiceNumber: true, totalAmount: true, paymentStatus: true },
        },
      },
      orderBy: [
        { appointmentDate: 'desc' },
        { timeSlot: 'asc' },
      ],
    });

    return NextResponse.json(appointments);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      doctorId,
      branchId,
      departmentId,
      appointmentDate,
      timeSlot,
      patientDetails,
      patientId,
      type = 'IN_PERSON',
      symptoms,
      paymentMethod = 'PAY_AT_HOSPITAL',
      razorpayPaymentId,
    } = body;

    if (!doctorId || !appointmentDate || !timeSlot) {
      return NextResponse.json(
        { error: 'Doctor, appointment date, and time slot are required' },
        { status: 400 }
      );
    }

    // Verify doctor exists and get details
    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId },
      include: { department: true, branch: true },
    });

    if (!doctor) {
      return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    }

    // Concurrency / double-booking check
    const existingSlot = await prisma.appointment.findUnique({
      where: {
        doctorId_appointmentDate_timeSlot: {
          doctorId,
          appointmentDate,
          timeSlot,
        },
      },
    });

    if (existingSlot && existingSlot.status !== 'CANCELLED') {
      return NextResponse.json(
        { error: 'This time slot is already booked. Please select another slot.' },
        { status: 409 }
      );
    }

    // Resolve or create patient
    let resolvedPatientId = patientId;

    if (!resolvedPatientId && patientDetails) {
      // Check if patient already exists by phone or UHID
      let existingPatient = null;
      if (patientDetails.uhid) {
        existingPatient = await prisma.patient.findUnique({
          where: { uhid: patientDetails.uhid },
        });
      }
      if (!existingPatient && patientDetails.phone) {
        existingPatient = await prisma.patient.findFirst({
          where: {
            organizationId: doctor.organizationId,
            phone: patientDetails.phone,
          },
        });
      }

      if (existingPatient) {
        resolvedPatientId = existingPatient.id;
      } else {
        // Auto-register new patient
        const patientCount = await prisma.patient.count({
          where: { organizationId: doctor.organizationId },
        });
        const uhid = `MC-DEL-2026-${String(patientCount + 1).padStart(4, '0')}`;

        const newPatient = await prisma.patient.create({
          data: {
            organizationId: doctor.organizationId,
            branchId: doctor.branchId,
            uhid,
            fullName: patientDetails.fullName || 'Anonymous Patient',
            phone: patientDetails.phone || '+91-99999-99999',
            email: patientDetails.email || null,
            gender: patientDetails.gender || 'OTHER',
            dateOfBirth: patientDetails.dateOfBirth || '1990-01-01',
          },
        });
        resolvedPatientId = newPatient.id;
      }
    }

    if (!resolvedPatientId) {
      return NextResponse.json(
        { error: 'Patient information is required for appointment booking' },
        { status: 400 }
      );
    }

    // Use a transaction for safe booking and invoicing
    const result = await prisma.$transaction(async (tx) => {
      // If there was a cancelled slot, delete it first to allow new unique booking
      if (existingSlot && existingSlot.status === 'CANCELLED') {
        await tx.appointment.delete({
          where: { id: existingSlot.id },
        });
      }

      const count = await tx.appointment.count({
        where: { organizationId: doctor.organizationId },
      });
      const appointmentNumber = `APT-2026-${String(count + 1).padStart(4, '0')}`;

      const isPaid = paymentMethod === 'RAZORPAY' || paymentMethod === 'UPI';

      const appointment = await tx.appointment.create({
        data: {
          organizationId: doctor.organizationId,
          branchId: branchId || doctor.branchId,
          departmentId: departmentId || doctor.departmentId,
          doctorId: doctor.id,
          patientId: resolvedPatientId,
          appointmentNumber,
          appointmentDate,
          timeSlot,
          type,
          status: 'CONFIRMED',
          consultationFee: doctor.consultationFee,
          paymentStatus: isPaid ? 'PAID' : 'PENDING',
          paymentMethod,
          transactionRef: razorpayPaymentId || (isPaid ? `TXN-${Date.now()}` : null),
          symptoms: symptoms || 'Outpatient Consultation',
        },
        include: {
          patient: true,
          doctor: true,
          department: true,
          branch: true,
        },
      });

      // Generate invoice
      const invCount = await tx.invoice.count({
        where: { organizationId: doctor.organizationId },
      });
      const invoiceNumber = `INV-2026-${String(invCount + 1).padStart(4, '0')}`;

      const invoice = await tx.invoice.create({
        data: {
          organizationId: doctor.organizationId,
          branchId: doctor.branchId,
          invoiceNumber,
          patientId: resolvedPatientId,
          appointmentId: appointment.id,
          subtotal: doctor.consultationFee,
          taxAmount: 0,
          discountAmount: 0,
          totalAmount: doctor.consultationFee,
          paidAmount: isPaid ? doctor.consultationFee : 0,
          balanceAmount: isPaid ? 0 : doctor.consultationFee,
          paymentStatus: isPaid ? 'PAID' : 'UNPAID',
          paymentMethod: isPaid ? paymentMethod : 'CASH',
          items: {
            create: [
              {
                itemType: 'CONSULTATION',
                description: `Specialist Consultation - ${doctor.fullName} (${doctor.specialization})`,
                quantity: 1,
                unitPrice: doctor.consultationFee,
                taxRate: 0,
                taxAmount: 0,
                totalAmount: doctor.consultationFee,
              },
            ],
          },
        },
      });

      // Create notification
      await tx.notification.create({
        data: {
          organizationId: doctor.organizationId,
          title: `Appointment Confirmed: ${appointmentNumber}`,
          message: `Appointment with ${doctor.fullName} on ${appointmentDate} at ${timeSlot} is confirmed.`,
          type: 'APPOINTMENT',
        },
      });

      return { appointment, invoice };
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Appointment booked successfully',
        appointment: result.appointment,
        invoice: result.invoice,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Appointment booking error:', error);
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'This time slot was just booked by another patient. Please choose another slot.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

