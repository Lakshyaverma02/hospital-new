import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const patientId = searchParams.get('patientId');

    const where: any = {};
    if (status) where.status = status;
    if (patientId) where.patientId = patientId;

    const orders = await prisma.labOrder.findMany({
      where,
      include: {
        test: true,
        patient: { select: { id: true, uhid: true, fullName: true, phone: true, gender: true, dateOfBirth: true } },
      },
      orderBy: { orderDate: 'desc' },
    });

    return NextResponse.json(orders);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { patientId, testId, doctorId, priority = 'ROUTINE' } = body;

    if (!patientId || !testId) {
      return NextResponse.json({ error: 'patientId and testId are required' }, { status: 400 });
    }

    const test = await prisma.labTest.findUnique({ where: { id: testId } });
    if (!test) return NextResponse.json({ error: 'Lab test not found' }, { status: 404 });

    const patient = await prisma.patient.findUnique({ where: { id: patientId } });
    if (!patient) return NextResponse.json({ error: 'Patient not found' }, { status: 404 });

    const count = await prisma.labOrder.count({ where: { organizationId: patient.organizationId } });
    const orderNumber = `LAB-2026-${String(count + 1).padStart(4, '0')}`;
    const sampleBarcode = `BAR-${test.testCode}-${Date.now().toString().slice(-4)}`;

    const order = await prisma.labOrder.create({
      data: {
        organizationId: patient.organizationId,
        patientId,
        doctorId: doctorId || null,
        testId,
        orderNumber,
        sampleBarcode,
        priority,
        status: 'ORDERED',
        totalAmount: test.price,
        paymentStatus: 'PAID',
      },
      include: { test: true, patient: true },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, status, resultValue, resultUnit, isAbnormal, pathologistNotes, approvedBy } = body;

    if (!orderId || !status) {
      return NextResponse.json({ error: 'orderId and status are required' }, { status: 400 });
    }

    const updateData: any = { status };

    if (status === 'SAMPLE_COLLECTED') {
      updateData.collectedAt = new Date();
    }

    if (resultValue !== undefined) {
      updateData.resultValue = resultValue;
      updateData.resultUnit = resultUnit;
      updateData.isAbnormal = !!isAbnormal;
    }

    if (pathologistNotes !== undefined) {
      updateData.pathologistNotes = pathologistNotes;
    }

    if (status === 'APPROVED' || status === 'PUBLISHED') {
      updateData.approvedBy = approvedBy || 'Dr. Sunita Rao, MD (Consultant Pathologist)';
      updateData.approvedAt = new Date();
    }

    const updated = await prisma.labOrder.update({
      where: { id: orderId },
      data: updateData,
      include: { test: true, patient: true },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

