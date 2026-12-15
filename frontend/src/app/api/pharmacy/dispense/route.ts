import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { patientId, items, paymentMethod = 'CASH' } = body;
    // items: [{ medicineId, quantity, unitPrice }]

    if (!items || !items.length) {
      return NextResponse.json({ error: 'No medicines specified for dispensing' }, { status: 400 });
    }

    const org = await prisma.organization.findFirst();
    if (!org) return NextResponse.json({ error: 'Organization not found' }, { status: 400 });

    const result = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const invoiceItemsData = [];

      for (const item of items) {
        const med = await tx.medicine.findUnique({
          where: { id: item.medicineId },
          include: { batches: true },
        });

        if (!med) throw new Error(`Medicine ${item.medicineId} not found`);

        if (med.stockQuantity < item.quantity) {
          throw new Error(`Insufficient stock for ${med.name}. Available: ${med.stockQuantity}, Requested: ${item.quantity}`);
        }

        // Deduct overall stock
        await tx.medicine.update({
          where: { id: med.id },
          data: { stockQuantity: med.stockQuantity - item.quantity },
        });

        // Deduct from earliest expiry batch
        if (med.batches.length > 0) {
          const batch = med.batches[0];
          await tx.medicineBatch.update({
            where: { id: batch.id },
            data: { quantity: Math.max(0, batch.quantity - item.quantity) },
          });
        }

        const price = item.unitPrice || med.mrp;
        const total = price * item.quantity;
        subtotal += total;

        invoiceItemsData.push({
          itemType: 'PHARMACY',
          description: `${med.name} (${med.strength}) - Qty: ${item.quantity}`,
          quantity: item.quantity,
          unitPrice: price,
          taxRate: 0,
          taxAmount: 0,
          totalAmount: total,
        });
      }

      // Generate invoice
      const invCount = await tx.invoice.count({ where: { organizationId: org.id } });
      const invoiceNumber = `INV-PHARM-2026-${String(invCount + 1).padStart(4, '0')}`;

      // Resolve patient
      const patient = patientId
        ? await tx.patient.findUnique({ where: { id: patientId } })
        : await tx.patient.findFirst({ where: { organizationId: org.id } });

      const invoice = await tx.invoice.create({
        data: {
          organizationId: org.id,
          invoiceNumber,
          patientId: patient!.id,
          subtotal,
          taxAmount: 0,
          discountAmount: 0,
          totalAmount: subtotal,
          paidAmount: subtotal,
          balanceAmount: 0,
          paymentStatus: 'PAID',
          paymentMethod,
          notes: 'Pharmacy Dispensing Counter Bill',
          items: {
            create: invoiceItemsData,
          },
          payments: {
            create: {
              paymentNumber: `PAY-PHARM-${Date.now().toString().slice(-6)}`,
              amount: subtotal,
              paymentMethod,
              status: 'SUCCESS',
            },
          },
        },
        include: { items: true, payments: true },
      });

      return invoice;
    });

    return NextResponse.json({
      success: true,
      message: 'Medicines dispensed and bill generated successfully',
      invoice: result,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

