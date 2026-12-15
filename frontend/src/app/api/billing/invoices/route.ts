import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const patientId = searchParams.get('patientId');
    const paymentStatus = searchParams.get('paymentStatus');

    const where: any = {};
    if (patientId) where.patientId = patientId;
    if (paymentStatus) where.paymentStatus = paymentStatus;

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        patient: { select: { id: true, uhid: true, fullName: true, phone: true, address: true, email: true } },
        items: true,
        payments: true,
        branch: { select: { name: true, city: true, phone: true, emergencyPhone: true } },
        organization: { select: { name: true, address: true, taxGstNumber: true, contactPhone: true } },
      },
      orderBy: { invoiceDate: 'desc' },
    });

    // Summary metrics
    const totalBilled = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
    const totalCollected = invoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
    const outstanding = invoices.reduce((sum, inv) => sum + inv.balanceAmount, 0);

    return NextResponse.json({
      summary: {
        totalBilled,
        totalCollected,
        outstanding,
        totalInvoices: invoices.length,
      },
      invoices,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      patientId,
      branchId,
      items,
      discountAmount = 0,
      taxAmount = 0,
      notes,
      paymentMethod = 'UPI',
      markPaid = false,
    } = body;

    if (!patientId || !items || !items.length) {
      return NextResponse.json({ error: 'patientId and items are required' }, { status: 400 });
    }

    const patient = await prisma.patient.findUnique({ where: { id: patientId } });
    if (!patient) return NextResponse.json({ error: 'Patient not found' }, { status: 404 });

    const subtotal = items.reduce((sum: number, it: any) => sum + it.unitPrice * (it.quantity || 1), 0);
    const totalAmount = Math.max(0, subtotal + taxAmount - discountAmount);
    const paidAmount = markPaid ? totalAmount : 0;
    const balanceAmount = totalAmount - paidAmount;
    const paymentStatus = markPaid ? 'PAID' : 'UNPAID';

    const count = await prisma.invoice.count({ where: { organizationId: patient.organizationId } });
    const invoiceNumber = `INV-2026-${String(count + 1).padStart(4, '0')}`;

    const invoice = await prisma.invoice.create({
      data: {
        organizationId: patient.organizationId,
        branchId: branchId || patient.branchId,
        patientId,
        invoiceNumber,
        subtotal,
        taxAmount,
        discountAmount,
        totalAmount,
        paidAmount,
        balanceAmount,
        paymentStatus,
        paymentMethod,
        notes,
        items: {
          create: items.map((it: any) => ({
            itemType: it.itemType || 'PROCEDURE',
            description: it.description,
            quantity: it.quantity || 1,
            unitPrice: it.unitPrice,
            taxRate: it.taxRate || 0,
            taxAmount: it.taxAmount || 0,
            totalAmount: it.unitPrice * (it.quantity || 1),
          })),
        },
        ...(markPaid && {
          payments: {
            create: {
              paymentNumber: `PAY-2026-${String(count + 1).padStart(4, '0')}`,
              amount: totalAmount,
              paymentMethod,
              status: 'SUCCESS',
            },
          },
        }),
      },
      include: { items: true, payments: true, patient: true },
    });

    return NextResponse.json(invoice, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

