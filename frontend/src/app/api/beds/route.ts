import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const wardId = searchParams.get('wardId');
    const status = searchParams.get('status');

    const where: any = {};
    if (wardId) where.wardId = wardId;
    if (status) where.status = status;

    const beds = await prisma.bed.findMany({
      where,
      include: {
        ward: {
          select: { id: true, name: true, code: true, wardType: true, floor: true },
        },
        admissions: {
          where: { status: 'ADMITTED' },
          include: {
            patient: { select: { id: true, uhid: true, fullName: true, phone: true } },
            doctor: { select: { id: true, fullName: true } },
          },
        },
      },
      orderBy: { bedNumber: 'asc' },
    });

    // Also calculate summary statistics
    const total = beds.length;
    const available = beds.filter((b) => b.status === 'AVAILABLE').length;
    const occupied = beds.filter((b) => b.status === 'OCCUPIED').length;
    const cleaning = beds.filter((b) => b.status === 'CLEANING').length;
    const maintenance = beds.filter((b) => b.status === 'MAINTENANCE').length;

    // Fetch wards for grouping
    const wards = await prisma.ward.findMany({
      include: {
        beds: true,
      },
    });

    return NextResponse.json({
      summary: {
        total,
        available,
        occupied,
        cleaning,
        maintenance,
        occupancyRate: total > 0 ? Math.round((occupied / total) * 100) : 0,
      },
      beds,
      wards,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { bedId, status, notes } = body;

    if (!bedId || !status) {
      return NextResponse.json({ error: 'bedId and status are required' }, { status: 400 });
    }

    const updated = await prisma.bed.update({
      where: { id: bedId },
      data: {
        status,
        ...(notes !== undefined && { notes }),
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

