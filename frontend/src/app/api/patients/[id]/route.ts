import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const patient = await prisma.patient.findFirst({
      where: {
        OR: [
          { id: params.id },
          { uhid: params.id },
          { userId: params.id },
        ],
      },
      include: {
        appointments: {
          include: {
            doctor: { select: { fullName: true, specialization: true } },
            department: { select: { name: true } },
          },
          orderBy: { appointmentDate: 'desc' },
        },
        medicalRecords: {
          include: {
            doctor: { select: { fullName: true, specialization: true } },
            prescriptions: { include: { items: true } },
          },
          orderBy: { visitDate: 'desc' },
        },
        prescriptions: {
          include: {
            doctor: { select: { fullName: true } },
            items: true,
          },
          orderBy: { date: 'desc' },
        },
        labOrders: {
          include: {
            test: true,
          },
          orderBy: { orderDate: 'desc' },
        },
        invoices: {
          include: {
            items: true,
            payments: true,
          },
          orderBy: { invoiceDate: 'desc' },
        },
        admissions: {
          include: {
            bed: { include: { ward: true } },
            doctor: { select: { fullName: true } },
          },
          orderBy: { admissionDate: 'desc' },
        },
      },
    });

    if (!patient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 });
    }

    return NextResponse.json(patient);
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
    const updated = await prisma.patient.update({
      where: { id: params.id },
      data: body,
    });
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

