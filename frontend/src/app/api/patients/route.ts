import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const phone = searchParams.get('phone');
    const uhid = searchParams.get('uhid');
    const limit = parseInt(searchParams.get('limit') || '50');

    const where: any = { status: 'ACTIVE' };

    if (uhid) {
      where.uhid = uhid;
    } else if (phone) {
      where.phone = { contains: phone };
    } else if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { uhid: { contains: search } },
        { phone: { contains: search } },
        { email: { contains: search } },
        { nationalIdNumber: { contains: search } },
      ];
    }

    const patients = await prisma.patient.findMany({
      where,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        appointments: {
          take: 3,
          orderBy: { appointmentDate: 'desc' },
          include: { doctor: { select: { fullName: true } } },
        },
        _count: {
          select: { appointments: true, medicalRecords: true, invoices: true },
        },
      },
    });

    return NextResponse.json(patients);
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
      dateOfBirth,
      gender,
      bloodGroup,
      phone,
      email,
      address,
      city,
      state,
      postalCode,
      emergencyContactName,
      emergencyContactPhone,
      nationalIdNumber,
      maritalStatus,
      allergies,
      chronicConditions,
      insuranceProvider,
      insurancePolicyNumber,
    } = body;

    if (!fullName || !phone) {
      return NextResponse.json(
        { error: 'Patient full name and phone number are required' },
        { status: 400 }
      );
    }

    // Default organization if not provided
    const org = organizationId
      ? { id: organizationId }
      : await prisma.organization.findFirst();

    if (!org) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 400 });
    }

    // Duplicate detection workflow: Check if patient already exists by phone + fullName or Aadhaar/National ID
    if (nationalIdNumber) {
      const duplicateNationalId = await prisma.patient.findFirst({
        where: {
          organizationId: org.id,
          nationalIdNumber: nationalIdNumber.trim(),
        },
      });
      if (duplicateNationalId) {
        return NextResponse.json(
          {
            error: 'Duplicate patient record detected with this National ID / Aadhaar / ABHA number.',
            existingPatient: duplicateNationalId,
          },
          { status: 409 }
        );
      }
    }

    const duplicatePhone = await prisma.patient.findFirst({
      where: {
        organizationId: org.id,
        phone: phone.trim(),
        fullName: { contains: fullName.trim() },
      },
    });

    if (duplicatePhone) {
      return NextResponse.json(
        {
          error: `Patient already registered with UHID: ${duplicatePhone.uhid}`,
          existingPatient: duplicatePhone,
        },
        { status: 409 }
      );
    }

    // Auto-generate Unique Hospital Identification (UHID)
    const patientCount = await prisma.patient.count({
      where: { organizationId: org.id },
    });
    const uhid = `MC-DEL-2026-${String(patientCount + 1).padStart(4, '0')}`;

    const newPatient = await prisma.patient.create({
      data: {
        organizationId: org.id,
        branchId: branchId || null,
        uhid,
        fullName: fullName.trim(),
        dateOfBirth: dateOfBirth || '1990-01-01',
        gender: gender || 'OTHER',
        bloodGroup: bloodGroup || null,
        phone: phone.trim(),
        email: email ? email.toLowerCase().trim() : null,
        address,
        city: city || 'New Delhi',
        state: state || 'Delhi',
        postalCode,
        emergencyContactName,
        emergencyContactPhone,
        nationalIdNumber,
        maritalStatus,
        allergies,
        chronicConditions,
        insuranceProvider,
        insurancePolicyNumber,
      },
    });

    return NextResponse.json(newPatient, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

