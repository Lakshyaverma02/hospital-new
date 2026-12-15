import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      invoiceId,
      amount,
      paymentMethod = 'UPI',
      razorpayPaymentId,
      razorpayOrderId,
      notes,
    } = body;

    if (!invoiceId || !amount) {
      return NextResponse.json({ error: 'invoiceId and amount are required' }, { status: 400 });
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id: invoiceId },
    });

    if (!invoice) {
      return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
    }

    const payAmount = parseFloat(amount);
    const newPaidAmount = invoice.paidAmount + payAmount;
    const newBalanceAmount = Math.max(0, invoice.totalAmount - newPaidAmount);
    const newStatus = newBalanceAmount === 0 ? 'PAID' : 'PARTIALLY_PAID';

    const result = await prisma.$transaction(async (tx) => {
      const paymentNumber = `PAY-2026-${Date.now().toString().slice(-6)}`;

      const payment = await tx.payment.create({
        data: {
          invoiceId,
          paymentNumber,
          amount: payAmount,
          paymentMethod,
          transactionReference: razorpayPaymentId || `TXN-${Date.now()}`,
          razorpayPaymentId: razorpayPaymentId || null,
          razorpayOrderId: razorpayOrderId || null,
          status: 'SUCCESS',
          notes,
        },
      });

      const updatedInvoice = await tx.invoice.update({
        where: { id: invoiceId },
        data: {
          paidAmount: newPaidAmount,
          balanceAmount: newBalanceAmount,
          paymentStatus: newStatus,
          paymentMethod,
        },
        include: { items: true, payments: true, patient: true },
      });

      return { payment, invoice: updatedInvoice };
    });

    return NextResponse.json({
      success: true,
      message: 'Payment recorded successfully',
      payment: result.payment,
      invoice: result.invoice,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

