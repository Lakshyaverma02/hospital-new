import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
  try {
    const { fullName, email, password, phone, gender, dateOfBirth, bloodGroup } = await req.json();

    if (!fullName || !email || !password || !phone) {
      return NextResponse.json(
        { error: 'Full name, email, password, and phone are required' },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'An account with this email address already exists' },
        { status: 409 }
      );
    }

    // Default to the first organization (Max Healthcare)
    const org = await prisma.organization.findFirst({
      include: { branches: true },
    });

    if (!org) {
      return NextResponse.json(
        { error: 'Default healthcare organization not configured' },
        { status: 500 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        organizationId: org.id,
        email: email.toLowerCase().trim(),
        passwordHash,
        fullName: fullName.trim(),
        phone: phone.trim(),
        role: 'PATIENT',
        status: 'ACTIVE',
      },
    });

    // Auto-generate UHID
    const patientCount = await prisma.patient.count({
      where: { organizationId: org.id },
    });
    const uhid = `MC-DEL-2026-${String(patientCount + 1).padStart(4, '0')}`;

    // Create linked Patient Profile
    const patient = await prisma.patient.create({
      data: {
        organizationId: org.id,
        branchId: org.branches[0]?.id,
        userId: user.id,
        uhid,
        fullName: fullName.trim(),
        dateOfBirth: dateOfBirth || '1995-01-01',
        gender: gender || 'OTHER',
        bloodGroup: bloodGroup || 'B+',
        phone: phone.trim(),
        email: email.toLowerCase().trim(),
      },
    });

    const token = `mct_${user.id}_${Date.now()}`;

    return NextResponse.json({
      success: true,
      message: 'Account registered successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        organizationId: org.id,
        patientProfile: {
          id: patient.id,
          uhid: patient.uhid,
          fullName: patient.fullName,
        },
      },
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Failed to register account', detail: error.message },
      { status: 500 }
    );
  }
}

