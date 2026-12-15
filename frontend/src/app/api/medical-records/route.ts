import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const patientId = searchParams.get('patientId');
    const doctorId = searchParams.get('doctorId');

    const where: any = {};
    if (patientId) where.patientId = patientId;
    if (doctorId) where.doctorId = doctorId;

    const records = await prisma.medicalRecord.findMany({
      where,
      include: {
        patient: { select: { id: true, uhid: true, fullName: true, phone: true, gender: true, dateOfBirth: true, allergies: true, chronicConditions: true } },
        doctor: { select: { id: true, fullName: true, specialization: true } },
        prescriptions: {
          include: { items: true },
        },
        labOrders: {
          include: { test: true },
        },
      },
      orderBy: { visitDate: 'desc' },
    });

    return NextResponse.json(records);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      patientId,
      doctorId,
      appointmentId,
      chiefComplaint,
      symptoms,
      clinicalObservations,
      vitalSigns,
      diagnosis,
      treatmentPlan,
      followUpDate,
      prescriptionItems, // array of { medicineName, dosage, frequency, duration, instructions }
      notes,
      status = 'FINALIZED',
    } = body;

    if (!patientId || !doctorId || !chiefComplaint || !diagnosis) {
      return NextResponse.json(
        { error: 'Patient, Doctor, Chief Complaint, and Diagnosis are required' },
        { status: 400 }
      );
    }

    const patient = await prisma.patient.findUnique({ where: { id: patientId } });
    if (!patient) return NextResponse.json({ error: 'Patient not found' }, { status: 404 });

    const result = await prisma.$transaction(async (tx) => {
      // Create Medical Record
      const record = await tx.medicalRecord.create({
        data: {
          organizationId: patient.organizationId,
          patientId,
          doctorId,
          appointmentId: appointmentId || null,
          chiefComplaint,
          symptoms,
          clinicalObservations,
          vitalSigns: typeof vitalSigns === 'object' ? JSON.stringify(vitalSigns) : vitalSigns,
          diagnosis,
          treatmentPlan,
          followUpDate,
          notes,
          status,
        },
      });

      // If prescription items were provided, create prescription
      let prescription = null;
      if (prescriptionItems && prescriptionItems.length > 0) {
        const rxCount = await tx.prescription.count();
        const prescriptionNumber = `RX-2026-${String(rxCount + 1).padStart(4, '0')}`;

        prescription = await tx.prescription.create({
          data: {
            medicalRecordId: record.id,
            patientId,
            doctorId,
            prescriptionNumber,
            instructions: 'Take medications as prescribed with water.',
            items: {
              create: prescriptionItems.map((pi: any) => ({
                medicineName: pi.medicineName,
                dosage: pi.dosage || '1 Tablet',
                frequency: pi.frequency || '1-0-1',
                timing: pi.timing || 'AFTER_FOOD',
                duration: pi.duration || '5 days',
                instructions: pi.instructions || null,
                quantity: parseInt(pi.quantity) || 10,
              })),
            },
          },
          include: { items: true },
        });
      }

      // If appointment was linked, mark as COMPLETED
      if (appointmentId) {
        await tx.appointment.update({
          where: { id: appointmentId },
          data: { status: 'COMPLETED' },
        });
      }

      return { record, prescription };
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Clinical encounter and prescription saved successfully',
        data: result,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

