import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const doctor = await prisma.doctor.findUnique({
      where: { id: params.id },
      include: {
        department: true,
        branch: {
          include: { organization: true },
        },
        schedules: {
          where: { isAvailable: true },
        },
        appointments: {
          where: {
            appointmentDate: {
              gte: new Date().toISOString().split('T')[0],
            },
            status: { in: ['CONFIRMED', 'CHECKED_IN'] },
          },
          select: {
            appointmentDate: true,
            timeSlot: true,
          },
        },
      },
    });

    if (!doctor) {
      return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    }

    return NextResponse.json(doctor);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

