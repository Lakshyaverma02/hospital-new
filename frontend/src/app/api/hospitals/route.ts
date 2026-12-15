import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const organizations = await prisma.organization.findMany({
      include: {
        branches: {
          include: {
            wards: {
              select: { id: true, name: true, wardType: true, totalBeds: true },
            },
            _count: {
              select: { doctors: true, patients: true },
            },
          },
        },
        settings: true,
      },
    });

    return NextResponse.json(organizations);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

