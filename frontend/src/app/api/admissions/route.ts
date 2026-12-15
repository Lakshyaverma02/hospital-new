import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || undefined;

    const where: any = {};
    if (status) where.status = status;

    const admissions = await prisma.admission.findMany({
      where,
      include: {
        patient: { select: { id: true, uhid: true, fullName: true, phone: true, gender: true, dateOfBirth: true } },
        doctor: { select: { id: true, fullName: true, specialization: true } },
        bed: { include: { ward: true } },
      },
      orderBy: { admissionDate: 'desc' },
    });

    return NextResponse.json(admissions);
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
      bedId,
      reasonForAdmission,
      admissionType = 'ELECTIVE',
      triageCategory = 'YELLOW',
    } = body;

    if (!patientId || !doctorId || !bedId || !reasonForAdmission) {
      return NextResponse.json(
        { error: 'Patient, Doctor, Bed, and Reason for admission are required' },
        { status: 400 }
      );
    }

    // Verify bed is available
    const bed = await prisma.bed.findUnique({
      where: { id: bedId },
      include: { ward: true },
    });

    if (!bed) {
      return NextResponse.json({ error: 'Bed not found' }, { status: 404 });
    }

    if (bed.status !== 'AVAILABLE') {
      return NextResponse.json(
        { error: `Bed ${bed.bedNumber} is currently ${bed.status}. Only AVAILABLE beds can be assigned.` },
        { status: 409 }
      );
    }

    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
    });

    if (!patient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 });
    }

    // Transactionally create admission and update bed to OCCUPIED
    const result = await prisma.$transaction(async (tx) => {
      const count = await tx.admission.count({
        where: { organizationId: patient.organizationId },
      });
      const admissionNumber = `ADM-2026-${String(count + 1).padStart(4, '0')}`;

      const admission = await tx.admission.create({
        data: {
          organizationId: patient.organizationId,
          patientId,
          doctorId,
          bedId,
          admissionNumber,
          admissionDate: new Date(),
          reasonForAdmission,
          admissionType,
          triageCategory,
          status: 'ADMITTED',
          totalCost: bed.dailyRate,
        },
        include: {
          patient: true,
          doctor: true,
          bed: { include: { ward: true } },
        },
      });

      // Update bed status to OCCUPIED
      await tx.bed.update({
        where: { id: bedId },
        data: { status: 'OCCUPIED' },
      });

      return admission;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Discharge or Transfer
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { admissionId, action, targetBedId, dischargeSummary } = body;

    if (!admissionId || !action) {
      return NextResponse.json({ error: 'admissionId and action are required' }, { status: 400 });
    }

    const admission = await prisma.admission.findUnique({
      where: { id: admissionId },
      include: { bed: true },
    });

    if (!admission) {
      return NextResponse.json({ error: 'Admission not found' }, { status: 404 });
    }

    if (action === 'DISCHARGE') {
      await prisma.$transaction(async (tx) => {
        await tx.admission.update({
          where: { id: admissionId },
          data: {
            status: 'DISCHARGED',
            dischargeDate: new Date(),
            dischargeSummary: dischargeSummary || 'Patient medically stabilized and discharged with prescription.',
          },
        });

        // Mark bed for CLEANING
        await tx.bed.update({
          where: { id: admission.bedId },
          data: { status: 'CLEANING' },
        });
      });

      return NextResponse.json({ success: true, message: 'Patient discharged successfully. Bed marked for cleaning.' });
    }

    if (action === 'TRANSFER') {
      if (!targetBedId) {
        return NextResponse.json({ error: 'targetBedId is required for transfer' }, { status: 400 });
      }

      const targetBed = await prisma.bed.findUnique({
        where: { id: targetBedId },
      });

      if (!targetBed || targetBed.status !== 'AVAILABLE') {
        return NextResponse.json({ error: 'Target bed is not available' }, { status: 409 });
      }

      await prisma.$transaction(async (tx) => {
        // Free old bed
        await tx.bed.update({
          where: { id: admission.bedId },
          data: { status: 'CLEANING' },
        });

        // Occupy new bed
        await tx.bed.update({
          where: { id: targetBedId },
          data: { status: 'OCCUPIED' },
        });

        // Update admission
        await tx.admission.update({
          where: { id: admissionId },
          data: { bedId: targetBedId },
        });
      });

      return NextResponse.json({ success: true, message: 'Patient successfully transferred to new bed.' });
    }

    return NextResponse.json({ error: 'Invalid action. Must be DISCHARGE or TRANSFER.' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

