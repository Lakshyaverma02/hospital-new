import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category');
    const lowStock = searchParams.get('lowStock') === 'true';

    const where: any = { status: 'ACTIVE' };

    if (category) {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { genericName: { contains: search } },
        { category: { contains: search } },
      ];
    }

    const medicines = await prisma.medicine.findMany({
      where,
      include: {
        batches: {
          orderBy: { expiryDate: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    });

    const filtered = lowStock
      ? medicines.filter((m) => m.stockQuantity <= m.reorderLevel)
      : medicines;

    // Calculate inventory metrics
    const totalItems = medicines.length;
    const lowStockCount = medicines.filter((m) => m.stockQuantity <= m.reorderLevel).length;
    const totalInventoryValue = medicines.reduce((sum, m) => sum + m.stockQuantity * m.unitPrice, 0);

    return NextResponse.json({
      summary: {
        totalItems,
        lowStockCount,
        totalInventoryValue,
      },
      medicines: filtered,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      genericName,
      category,
      form,
      strength,
      manufacturer,
      unitPrice,
      mrp,
      stockQuantity,
      reorderLevel,
      batchNumber,
      expiryDate,
    } = body;

    const org = await prisma.organization.findFirst();
    if (!org) return NextResponse.json({ error: 'Organization not found' }, { status: 400 });

    const medicine = await prisma.medicine.create({
      data: {
        organizationId: org.id,
        name,
        genericName,
        category,
        form: form || 'Tablet',
        strength,
        manufacturer: manufacturer || 'Standard Pharmaceuticals',
        unitPrice: parseFloat(unitPrice) || 10,
        mrp: parseFloat(mrp) || 15,
        stockQuantity: parseInt(stockQuantity) || 100,
        reorderLevel: parseInt(reorderLevel) || 20,
        batches: {
          create: {
            batchNumber: batchNumber || `BT-${Date.now().toString().slice(-6)}`,
            expiryDate: expiryDate || '2028-12-31',
            quantity: parseInt(stockQuantity) || 100,
            purchasePrice: parseFloat(unitPrice) || 10,
            sellingPrice: parseFloat(mrp) || 15,
          },
        },
      },
      include: { batches: true },
    });

    return NextResponse.json(medicine, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

