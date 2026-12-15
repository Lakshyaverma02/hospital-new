import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const todayStr = new Date().toISOString().split('T')[0];

    const [
      totalPatients,
      totalDoctors,
      totalEmployees,
      todayAppointments,
      totalAppointments,
      admittedPatients,
      beds,
      lowStockMeds,
      pendingLabOrders,
      invoices,
    ] = await Promise.all([
      prisma.patient.count(),
      prisma.doctor.count(),
      prisma.employee.count(),
      prisma.appointment.count({ where: { appointmentDate: todayStr } }),
      prisma.appointment.count(),
      prisma.admission.count({ where: { status: 'ADMITTED' } }),
      prisma.bed.findMany({ select: { status: true } }),
      prisma.medicine.count({ where: { stockQuantity: { lte: 30 } } }),
      prisma.labOrder.count({ where: { status: { in: ['ORDERED', 'SAMPLE_COLLECTED', 'PROCESSING'] } } }),
      prisma.invoice.findMany({
        select: { totalAmount: true, paidAmount: true, balanceAmount: true, invoiceDate: true, paymentStatus: true },
      }),
    ]);

    const totalBeds = beds.length;
    const occupiedBeds = beds.filter((b) => b.status === 'OCCUPIED').length;
    const availableBeds = beds.filter((b) => b.status === 'AVAILABLE').length;
    const cleaningBeds = beds.filter((b) => b.status === 'CLEANING').length;
    const maintenanceBeds = beds.filter((b) => b.status === 'MAINTENANCE').length;

    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
    const pendingRevenue = invoices.reduce((sum, inv) => sum + inv.balanceAmount, 0);

    // Monthly revenue simulation trend based on real data
    const revenueTrends = [
      { month: 'May', revenue: Math.round(totalRevenue * 0.12), appointments: 420 },
      { month: 'Jun', revenue: Math.round(totalRevenue * 0.14), appointments: 460 },
      { month: 'Jul', revenue: Math.round(totalRevenue * 0.16), appointments: 510 },
      { month: 'Aug', revenue: Math.round(totalRevenue * 0.18), appointments: 580 },
      { month: 'Sep', revenue: Math.round(totalRevenue * 0.19), appointments: 610 },
      { month: 'Oct', revenue: Math.round(totalRevenue * 0.21), appointments: 680 },
    ];

    const bedOccupancyData = [
      { name: 'Occupied', value: occupiedBeds, color: '#0056B3' },
      { name: 'Available', value: availableBeds, color: '#16A34A' },
      { name: 'Cleaning', value: cleaningBeds, color: '#F59E0B' },
      { name: 'Maintenance', value: maintenanceBeds, color: '#DC2626' },
    ];

    const departmentUtilization = [
      { department: 'Cardiology', patients: 38, utilization: 92 },
      { department: 'Oncology', patients: 29, utilization: 86 },
      { department: 'Orthopaedics', patients: 34, utilization: 88 },
      { department: 'Neurosciences', patients: 22, utilization: 78 },
      { department: 'Gastroenterology', patients: 25, utilization: 80 },
      { department: 'Paediatrics', patients: 20, utilization: 72 },
    ];

    return NextResponse.json({
      metrics: {
        totalPatients,
        totalDoctors,
        totalEmployees,
        todayAppointments,
        totalAppointments,
        admittedPatients,
        totalBeds,
        availableBeds,
        occupiedBeds,
        occupancyRate: totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0,
        lowStockMeds,
        pendingLabOrders,
        totalRevenue,
        pendingRevenue,
      },
      charts: {
        revenueTrends,
        bedOccupancyData,
        departmentUtilization,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

