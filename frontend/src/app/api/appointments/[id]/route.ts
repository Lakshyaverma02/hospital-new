import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const appointment = await prisma.appointment.findUnique({
      where: { id: params.id },
      include: {
        patient: true,
        doctor: {
          include: { department: true, branch: true },
        },
        department: true,
        branch: true,
        invoice: {
          include: { items: true, payments: true },
        },
        medicalRecord: {
          include: { prescriptions: { include: { items: true } } },
        },
      },
    });

    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    return NextResponse.json(appointment);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const { status, appointmentDate, timeSlot, paymentStatus, paymentMethod } = body;

    const data: any = {};
    if (status) data.status = status;
    if (appointmentDate) data.appointmentDate = appointmentDate;
    if (timeSlot) data.timeSlot = timeSlot;
    if (paymentStatus) data.paymentStatus = paymentStatus;
    if (paymentMethod) data.paymentMethod = paymentMethod;

    const updated = await prisma.appointment.update({
      where: { id: params.id },
      data,
      include: {
        patient: true,
        doctor: true,
        invoice: true,
      },
    });

    // If status became COMPLETED and invoice is unpaid, we can optionally note it
    if (paymentStatus === 'PAID' && updated.invoice) {
      await prisma.invoice.update({
        where: { id: updated.invoice.id },
        data: {
          paymentStatus: 'PAID',
          paidAmount: updated.invoice.totalAmount,
          balanceAmount: 0,
        },
      });
    }

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const updated = await prisma.appointment.update({
      where: { id: params.id },
      data: { status: 'CANCELLED' },
    });

    return NextResponse.json({
      success: true,
      message: 'Appointment cancelled successfully',
      appointment: updated,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

