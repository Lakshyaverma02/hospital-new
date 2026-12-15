import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const departmentId = searchParams.get('departmentId');
    const branchId = searchParams.get('branchId');
    const specialty = searchParams.get('specialty');
    const maxFee = searchParams.get('maxFee') ? parseFloat(searchParams.get('maxFee')!) : undefined;

    const where: any = {
      status: 'ACTIVE',
    };

    if (departmentId) {
      where.departmentId = departmentId;
    }

    if (branchId) {
      where.branchId = branchId;
    }

    if (specialty) {
      where.specialization = { contains: specialty };
    }

    if (maxFee) {
      where.consultationFee = { lte: maxFee };
    }

    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { specialization: { contains: search } },
        { qualification: { contains: search } },
      ];
    }

    const doctors = await prisma.doctor.findMany({
      where,
      include: {
        department: {
          select: { id: true, name: true, code: true, icon: true },
        },
        branch: {
          select: { id: true, name: true, city: true, address: true, phone: true },
        },
        schedules: {
          where: { isAvailable: true },
          orderBy: { dayOfWeek: 'asc' },
        },
      },
      orderBy: { rating: 'desc' },
    });

    return NextResponse.json(doctors);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      organizationId,
      branchId,
      fullName,
      email,
      registrationNumber,
      specialization,
      qualification,
      experienceYears,
      consultationFee,
      biography,
      departmentId,
    } = body;

    const org = organizationId
      ? { id: organizationId }
      : await prisma.organization.findFirst();

    if (!org) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 400 });
    }

    // Create user account for doctor
    const bcrypt = require('bcryptjs');
    const passwordHash = await bcrypt.hash('Password@123', 10);

    const user = await prisma.user.create({
      data: {
        organizationId: org.id,
        email: email.toLowerCase().trim(),
        passwordHash,
        fullName: fullName.trim(),
        role: 'DOCTOR',
        status: 'ACTIVE',
      },
    });

    const doctor = await prisma.doctor.create({
      data: {
        organizationId: org.id,
        branchId,
        userId: user.id,
        fullName,
        registrationNumber,
        specialization,
        qualification,
        experienceYears: parseInt(experienceYears) || 5,
        consultationFee: parseFloat(consultationFee) || 1000,
        biography,
        departmentId,
      },
    });

    return NextResponse.json(doctor, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

