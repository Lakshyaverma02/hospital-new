import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const triages = await prisma.emergencyTriage.findMany({
      orderBy: [
        { triageLevel: 'asc' }, // RED first
        { arrivalTime: 'desc' },
      ],
    });

    const redCount = triages.filter((t) => t.triageLevel === 'RED_IMMEDIATE' && t.status === 'ACTIVE').length;
    const yellowCount = triages.filter((t) => t.triageLevel === 'YELLOW_URGENT' && t.status === 'ACTIVE').length;
    const greenCount = triages.filter((t) => t.triageLevel === 'GREEN_NON_URGENT' && t.status === 'ACTIVE').length;

    return NextResponse.json({
      summary: {
        activeEmergencyCount: triages.filter((t) => t.status === 'ACTIVE').length,
        redCount,
        yellowCount,
        greenCount,
      },
      triages,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { patientName, age, gender, contactPhone, triageLevel, symptoms, vitalSigns, attendingDoctor, assignedBed } = body;

    const org = await prisma.organization.findFirst();
    if (!org) return NextResponse.json({ error: 'Organization not found' }, { status: 400 });

    const triage = await prisma.emergencyTriage.create({
      data: {
        organizationId: org.id,
        patientName,
        age: parseInt(age) || null,
        gender: gender || 'OTHER',
        contactPhone,
        triageLevel: triageLevel || 'YELLOW_URGENT',
        symptoms,
        vitalSigns: typeof vitalSigns === 'object' ? JSON.stringify(vitalSigns) : vitalSigns,
        attendingDoctor: attendingDoctor || 'Dr. Tamorish Kole (Emergency Head)',
        assignedBed: assignedBed || 'ER-BAY-B02',
        status: 'ACTIVE',
      },
    });

    return NextResponse.json(triage, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { triageId, status, assignedBed, attendingDoctor } = body;

    const updated = await prisma.emergencyTriage.update({
      where: { id: triageId },
      data: {
        ...(status && { status }),
        ...(assignedBed && { assignedBed }),
        ...(attendingDoctor && { attendingDoctor }),
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

