import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const department = searchParams.get('department');

    const where: any = { status: 'ACTIVE' };
    if (department) where.department = department;

    const employees = await prisma.employee.findMany({
      where,
      include: {
        branch: { select: { name: true, city: true } },
      },
      orderBy: { firstName: 'asc' },
    });

    const totalStaff = employees.length;
    const totalPayroll = employees.reduce((sum, e) => sum + e.salary, 0);

    return NextResponse.json({
      summary: {
        totalStaff,
        totalPayroll,
        averageSalary: totalStaff > 0 ? Math.round(totalPayroll / totalStaff) : 0,
      },
      employees,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { firstName, lastName, designation, department, salary, phone, email, employmentType } = body;

    const org = await prisma.organization.findFirst({ include: { branches: true } });
    if (!org) return NextResponse.json({ error: 'Organization not found' }, { status: 400 });

    const count = await prisma.employee.count({ where: { organizationId: org.id } });
    const employeeCode = `EMP-2026-${String(count + 1).padStart(4, '0')}`;

    const employee = await prisma.employee.create({
      data: {
        organizationId: org.id,
        branchId: org.branches[0]?.id || '',
        employeeCode,
        firstName,
        lastName,
        designation,
        department,
        salary: parseFloat(salary) || 50000,
        phone: phone || '+91-98000-00000',
        email: email || `${firstName.toLowerCase()}@maxhealthcare.in`,
        employmentType: employmentType || 'FULL_TIME',
        joiningDate: new Date().toISOString().split('T')[0],
      },
    });

    return NextResponse.json(employee, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

