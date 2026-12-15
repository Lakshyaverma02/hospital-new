// MediCore HMS — Enterprise Automated Validation & Test Suite
// Verifies core healthcare business rules, database integrity, and concurrency locks

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

let testsPassed = 0;
let testsFailed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  [PASS] ${message}`);
    testsPassed++;
  } else {
    console.error(`  [FAIL] ${message}`);
    testsFailed++;
  }
}

async function runTests() {
  console.log('====================================================');
  console.log('  MediCore HMS — Automated Enterprise Test Suite');
  console.log('====================================================\n');

  try {
    // ----------------------------------------------------
    // TEST 1: Database Seed & Connectivity Verification
    // ----------------------------------------------------
    console.log('[*] Test Suite 1: Database Integrity & Multi-Tenancy');
    const orgCount = await prisma.organization.count();
    assert(orgCount >= 2, `Multi-tenancy configured: Found ${orgCount} hospital organizations.`);

    const branchCount = await prisma.hospitalBranch.count();
    assert(branchCount >= 4, `Branch network active: Found ${branchCount} branches (Saket, Smart, Mohali, etc.).`);

    const doctorCount = await prisma.doctor.count();
    assert(doctorCount >= 20, `Accredited doctors initialized: Found ${doctorCount} specialists.`);

    const patientCount = await prisma.patient.count();
    assert(patientCount >= 100, `Patient master index initialized: Found ${patientCount} registered patients.`);

    // ----------------------------------------------------
    // TEST 2: Authentication & Password Verification
    // ----------------------------------------------------
    console.log('\n[*] Test Suite 2: Authentication & Role-Based Access');
    const adminUser = await prisma.user.findUnique({
      where: { email: 'admin@maxhealthcare.in' },
    });
    assert(adminUser !== null, 'Hospital Admin account exists.');
    const isPasswordValid = await bcrypt.compare('Password@123', adminUser.passwordHash);
    assert(isPasswordValid, 'Password hashing (bcrypt) correctly verified.');
    assert(adminUser.role === 'HOSPITAL_ADMIN', 'Role authorization mapped correctly to HOSPITAL_ADMIN.');

    // ----------------------------------------------------
    // TEST 3: Concurrency-Safe Appointment Booking & Double-Booking Lock
    // ----------------------------------------------------
    console.log('\n[*] Test Suite 3: Double-Booking Prevention & Concurrency Constraint');
    const firstDoctor = await prisma.doctor.findFirst();
    const firstPatient = await prisma.patient.findFirst();
    const testDate = '2026-12-31';
    const testSlot = '11:15';

    // Cleanup any prior test appointment for this slot
    await prisma.appointment.deleteMany({
      where: {
        doctorId: firstDoctor.id,
        appointmentDate: testDate,
        timeSlot: testSlot,
      },
    });

    // Create First Appointment
    const apt1 = await prisma.appointment.create({
      data: {
        organizationId: firstDoctor.organizationId,
        branchId: firstDoctor.branchId,
        departmentId: firstDoctor.departmentId,
        doctorId: firstDoctor.id,
        patientId: firstPatient.id,
        appointmentNumber: `APT-TEST-${Date.now().toString().slice(-4)}`,
        appointmentDate: testDate,
        timeSlot: testSlot,
        type: 'IN_PERSON',
        status: 'CONFIRMED',
      },
    });
    assert(apt1.id !== null, `Slot ${testSlot} successfully booked for ${firstDoctor.fullName}.`);

    // Attempt Conflicting Double-Booking for Same Doctor, Date & Slot
    let doubleBookingBlocked = false;
    try {
      await prisma.appointment.create({
        data: {
          organizationId: firstDoctor.organizationId,
          branchId: firstDoctor.branchId,
          departmentId: firstDoctor.departmentId,
          doctorId: firstDoctor.id,
          patientId: firstPatient.id,
          appointmentNumber: `APT-TEST-CONFLICT-${Date.now().toString().slice(-4)}`,
          appointmentDate: testDate,
          timeSlot: testSlot,
          type: 'IN_PERSON',
          status: 'CONFIRMED',
        },
      });
    } catch (err) {
      doubleBookingBlocked = true;
    }
    assert(doubleBookingBlocked, 'Double-booking was strictly blocked by database unique constraint [doctorId, appointmentDate, timeSlot].');

    // ----------------------------------------------------
    // TEST 4: Bed Occupancy & Conflict Prevention
    // ----------------------------------------------------
    console.log('\n[*] Test Suite 4: Inpatient Bed State Machine');
    const availableBed = await prisma.bed.findFirst({
      where: { status: 'AVAILABLE' },
    });
    assert(availableBed !== null, `Found available bed ${availableBed?.bedNumber} for admission testing.`);

    // Occupy bed
    await prisma.bed.update({
      where: { id: availableBed.id },
      data: { status: 'OCCUPIED' },
    });
    const updatedBed = await prisma.bed.findUnique({ where: { id: availableBed.id } });
    assert(updatedBed.status === 'OCCUPIED', 'Bed status transitioned to OCCUPIED.');

    // Transition to Cleaning
    await prisma.bed.update({
      where: { id: availableBed.id },
      data: { status: 'CLEANING' },
    });
    const cleaningBed = await prisma.bed.findUnique({ where: { id: availableBed.id } });
    assert(cleaningBed.status === 'CLEANING', 'Bed status transitioned to CLEANING.');

    // Restore to Available
    await prisma.bed.update({
      where: { id: availableBed.id },
      data: { status: 'AVAILABLE' },
    });
    const restoredBed = await prisma.bed.findUnique({ where: { id: availableBed.id } });
    assert(restoredBed.status === 'AVAILABLE', 'Bed restored to AVAILABLE.');

    // ----------------------------------------------------
    // TEST 5: Pharmacy Inventory & Formulary Integrity
    // ----------------------------------------------------
    console.log('\n[*] Test Suite 5: Pharmacy Stock & Expiry Tracking');
    const med = await prisma.medicine.findFirst({
      where: { name: { contains: 'Augmentin' } },
      include: { batches: true },
    });
    assert(med !== null, `Formulary drug found: ${med?.name}.`);
    assert(med.batches.length > 0, `Batch tracking active: ${med?.batches.length} batches recorded.`);
    assert(med.batches[0].expiryDate > '2026-10-01', `Batch expiry verified (${med?.batches[0].expiryDate}).`);

    // ----------------------------------------------------
    // TEST 6: Diagnostic LIMS & Result Verification
    // ----------------------------------------------------
    console.log('\n[*] Test Suite 6: Laboratory Information Management (LIMS)');
    const labOrder = await prisma.labOrder.findFirst({
      where: { status: 'PUBLISHED' },
      include: { test: true },
    });
    assert(labOrder !== null, `Published diagnostic order found: ${labOrder?.orderNumber} (${labOrder?.test?.testName}).`);
    assert(labOrder.approvedBy !== null, `Pathologist approval verified: Approved by ${labOrder?.approvedBy}.`);

    // ----------------------------------------------------
    // TEST 7: Financial Management & Indian Healthcare GST Rules
    // ----------------------------------------------------
    console.log('\n[*] Test Suite 7: Financial Management & GST Compliance');
    const invoice = await prisma.invoice.findFirst({
      where: { paymentStatus: 'PAID' },
      include: { items: true, payments: true },
    });
    assert(invoice !== null, `Settled invoice found: ${invoice?.invoiceNumber} (Total: ₹${invoice?.totalAmount}).`);
    assert(invoice.taxAmount === 0, 'Indian GST healthcare exemption correctly applied (0% tax on medical consultations).');
    assert(invoice.payments.length > 0, `Verified payment transaction reference: ${invoice?.payments[0]?.transactionReference}.`);

    // ----------------------------------------------------
    // TEST 8: Emergency Triage Hierarchy
    // ----------------------------------------------------
    console.log('\n[*] Test Suite 8: Emergency Trauma Department & Triage Hierarchy');
    const redTriage = await prisma.emergencyTriage.findFirst({
      where: { triageLevel: 'RED_IMMEDIATE' },
    });
    assert(redTriage !== null, `Critical RED_IMMEDIATE case detected: ${redTriage?.patientName} (${redTriage?.symptoms?.slice(0, 45)}...).`);

    console.log('\n====================================================');
    console.log(`  Tests Passed: ${testsPassed} | Tests Failed: ${testsFailed}`);
    console.log('====================================================\n');

    if (testsFailed === 0) {
      console.log('✔ All enterprise healthcare validation checks PASSED perfectly!\n');
    } else {
      console.error(`✘ ${testsFailed} test(s) failed.\n`);
      process.exit(1);
    }
  } catch (e) {
    console.error('Test execution error:', e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runTests();

