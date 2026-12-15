// MediCore HMS — Synthetic Demonstration Data Seed Script
// Fictional synthetic dataset for Indian Healthcare System

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('[*] Seeding MediCore HMS Enterprise Database...');

  // 1. Password Hash (default: Password@123)
  const defaultPasswordHash = await bcrypt.hash('Password@123', 10);

  // Clean existing tables in safe order
  try {
    await prisma.aIChatMessage.deleteMany();
    await prisma.emergencyTriage.deleteMany();
    await prisma.auditLog.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.payment.deleteMany();
    await prisma.invoiceItem.deleteMany();
    await prisma.invoice.deleteMany();
    await prisma.labOrder.deleteMany();
    await prisma.labTest.deleteMany();
    await prisma.medicineBatch.deleteMany();
    await prisma.medicine.deleteMany();
    await prisma.admission.deleteMany();
    await prisma.bed.deleteMany();
    await prisma.room.deleteMany();
    await prisma.ward.deleteMany();
    await prisma.prescriptionItem.deleteMany();
    await prisma.prescription.deleteMany();
    await prisma.medicalRecord.deleteMany();
    await prisma.appointment.deleteMany();
    await prisma.doctorSchedule.deleteMany();
    await prisma.doctor.deleteMany();
    await prisma.department.deleteMany();
    await prisma.patient.deleteMany();
    await prisma.employee.deleteMany();
    await prisma.session.deleteMany();
    await prisma.user.deleteMany();
    await prisma.subscription.deleteMany();
    await prisma.subscriptionPlan.deleteMany();
    await prisma.organizationSettings.deleteMany();
    await prisma.hospitalBranch.deleteMany();
    await prisma.organization.deleteMany();
  } catch (e) {
    console.log('[i] Fresh DB or tables clear notice');
  }

  // 2. Subscription Plans
  const enterprisePlan = await prisma.subscriptionPlan.create({
    data: {
      name: 'Enterprise Multi-Specialty Network',
      tier: 'ENTERPRISE',
      maxBranches: 10,
      maxDoctors: 200,
      maxPatientsPerMonth: 50000,
      priceMonthly: 85000,
      priceAnnual: 900000,
      features: JSON.stringify([
        'Unlimited Inpatient & Outpatient Management',
        'Multi-Branch Consolidated Billing & GST',
        'Full EMR & Pharmacy Formulary',
        'Advanced Laboratory LIMS with Barcoding',
        'AI Demand Forecasting & Triage Bot',
        '24/7 Dedicated Healthcare SLA & ABDM Integration',
      ]),
      status: 'ACTIVE',
    },
  });

  const professionalPlan = await prisma.subscriptionPlan.create({
    data: {
      name: 'Professional Hospital Suite',
      tier: 'PROFESSIONAL',
      maxBranches: 2,
      maxDoctors: 30,
      maxPatientsPerMonth: 5000,
      priceMonthly: 35000,
      priceAnnual: 380000,
      features: JSON.stringify([
        'OPD/IPD Management',
        'Electronic Prescriptions',
        'Basic Lab & Billing Modules',
        'Email & SMS Notifications',
      ]),
      status: 'ACTIVE',
    },
  });

  // 3. Organizations (Inspired by Max Healthcare)
  const org1 = await prisma.organization.create({
    data: {
      name: 'MediCore Max Super Speciality Healthcare',
      slug: 'max-healthcare',
      code: 'MAX-01',
      contactEmail: 'contact@maxhealthcare.in',
      contactPhone: '+91-11-2651-5050',
      address: '1, 2, Press Enclave Road, Saket, New Delhi, Delhi 110017',
      taxGstNumber: '07AAACM1234F1Z8',
      status: 'ACTIVE',
      settings: {
        create: {
          currency: 'INR',
          currencySymbol: '₹',
          timezone: 'Asia/Kolkata',
          patientIdPrefix: 'MC-MAX',
          appointmentSlotMinutes: 15,
          cancellationWindowHours: 4,
          taxGstPercent: 0.0,
          allowTeleconsultation: true,
          emergencyContactNumber: '1066',
        },
      },
      subscriptions: {
        create: {
          planId: enterprisePlan.id,
          startDate: new Date('2026-01-01'),
          endDate: new Date('2027-01-01'),
          billingCycle: 'ANNUAL',
          status: 'ACTIVE',
        },
      },
    },
  });

  const org2 = await prisma.organization.create({
    data: {
      name: 'MediCore Fortis Care Network',
      slug: 'fortis-care',
      code: 'FC-02',
      contactEmail: 'support@fortiscare.in',
      contactPhone: '+91-124-492-1021',
      address: 'Sector 44, Opposite HUDA City Centre, Gurugram, Haryana 122002',
      taxGstNumber: '06AAACF5678K1Z3',
      status: 'ACTIVE',
      settings: {
        create: {
          currency: 'INR',
          currencySymbol: '₹',
          timezone: 'Asia/Kolkata',
          patientIdPrefix: 'MC-FC',
          appointmentSlotMinutes: 20,
          cancellationWindowHours: 6,
          taxGstPercent: 0.0,
          allowTeleconsultation: true,
          emergencyContactNumber: '1050',
        },
      },
      subscriptions: {
        create: {
          planId: professionalPlan.id,
          startDate: new Date('2026-01-01'),
          endDate: new Date('2027-01-01'),
          billingCycle: 'ANNUAL',
          status: 'ACTIVE',
        },
      },
    },
  });

  // 4. Hospital Branches for Org 1 (Max Healthcare inspired)
  const branchSaket = await prisma.hospitalBranch.create({
    data: {
      organizationId: org1.id,
      name: 'Max Super Speciality Hospital, Saket',
      code: 'MAX-SAKET',
      city: 'New Delhi',
      state: 'Delhi',
      address: '1, 2, Press Enclave Marg, Saket District Centre, Saket, New Delhi 110017',
      phone: '+91-11-2651-5050',
      emergencyPhone: '1066 / +91-11-4055-4055',
      email: 'saket@maxhealthcare.in',
      totalBeds: 500,
      status: 'ACTIVE',
    },
  });

  const branchSmart = await prisma.hospitalBranch.create({
    data: {
      organizationId: org1.id,
      name: 'Max Smart Super Speciality Hospital, Saket',
      code: 'MAX-SMART',
      city: 'New Delhi',
      state: 'Delhi',
      address: 'Mandir Marg, Press Enclave Road, Saket, New Delhi 110017',
      phone: '+91-11-7121-2121',
      emergencyPhone: '1066',
      email: 'smart.saket@maxhealthcare.in',
      totalBeds: 250,
      status: 'ACTIVE',
    },
  });

  const branchPatparganj = await prisma.hospitalBranch.create({
    data: {
      organizationId: org1.id,
      name: 'Max Super Speciality Hospital, Patparganj',
      code: 'MAX-PPG',
      city: 'Delhi',
      state: 'Delhi',
      address: '108A, I.P. Extension, Patparganj, Delhi 110092',
      phone: '+91-11-4303-3333',
      emergencyPhone: '1066',
      email: 'patparganj@maxhealthcare.in',
      totalBeds: 400,
      status: 'ACTIVE',
    },
  });

  const branchMohali = await prisma.hospitalBranch.create({
    data: {
      organizationId: org1.id,
      name: 'Max Super Speciality Hospital, Mohali',
      code: 'MAX-MHL',
      city: 'Mohali',
      state: 'Punjab',
      address: 'Near Civil Hospital, Phase 6, Mohali, Punjab 160055',
      phone: '+91-172-665-2000',
      emergencyPhone: '1066',
      email: 'mohali@maxhealthcare.in',
      totalBeds: 230,
      status: 'ACTIVE',
    },
  });

  // 5. Clinical Departments
  const deptData = [
    { name: 'Cardiology & Cardiovascular Sciences', code: 'CARDIO', icon: 'heart-pulse', desc: 'Comprehensive interventional cardiology, electrophysiology, bypass, and heart transplant services.' },
    { name: 'Medical & Surgical Oncology', code: 'ONCO', icon: 'shield-alert', desc: 'Precision oncology, Da Vinci robotic cancer surgery, immunotherapy, bone marrow transplant.' },
    { name: 'Orthopaedics & Joint Replacement', code: 'ORTHO', icon: 'bone', desc: 'Robotic knee/hip replacement, sports medicine, complex trauma reconstruction, arthroscopy.' },
    { name: 'Neurosciences & Neurosurgery', code: 'NEURO', icon: 'brain', desc: 'Endoscopic brain surgery, minimally invasive spine surgery, stroke emergency management.' },
    { name: 'Gastroenterology & Hepatology', code: 'GASTRO', icon: 'apple', desc: 'Advanced therapeutic endoscopy, liver disease management, GI cancer diagnostics, liver transplant.' },
    { name: 'Nephrology & Renal Transplant', code: 'NEPHRO', icon: 'activity', desc: '24/7 hemodialysis, peritoneal dialysis, ABO-incompatible kidney transplants.' },
    { name: 'Paediatrics & Neonatology', code: 'PAED', icon: 'baby', desc: 'Level III NICU, pediatric intensive care, congenital defect correction, developmental clinics.' },
    { name: 'Obstetrics & Gynaecology', code: 'GYNAEC', icon: 'sparkles', desc: 'High-risk pregnancy management, painless deliveries, fertility support, laparoscopic surgery.' },
    { name: 'Pulmonology & Critical Care', code: 'PULMO', icon: 'wind', desc: 'Sleep medicine, bronchoscopy, asthma/COPD clinic, ECMO support, dedicated ICU.' },
    { name: 'Emergency & Trauma Medicine', code: 'ER', icon: 'ambulance', desc: 'Level 1 poly-trauma care, ACLS certified triage, 24/7 acute myocardial infarction and stroke protocols.' },
  ];

  const createdDepts = [];
  for (const d of deptData) {
    const dept = await prisma.department.create({
      data: {
        organizationId: org1.id,
        branchId: branchSaket.id,
        name: d.name,
        code: d.code,
        icon: d.icon,
        description: d.desc,
      },
    });
    createdDepts.push(dept);
  }

  // 6. Users & Personas for 10 Dedicated Roles
  // Super Admin
  const superAdminUser = await prisma.user.create({
    data: {
      email: 'superadmin@medicore.io',
      passwordHash: defaultPasswordHash,
      fullName: 'Vikramaditya Singhania',
      phone: '+91-98110-00001',
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
    },
  });

  // Hospital Admin
  const hospitalAdminUser = await prisma.user.create({
    data: {
      organizationId: org1.id,
      email: 'admin@maxhealthcare.in',
      passwordHash: defaultPasswordHash,
      fullName: 'Dr. Rameshwar Nath (Chief Operating Officer)',
      phone: '+91-98110-11111',
      role: 'HOSPITAL_ADMIN',
      status: 'ACTIVE',
    },
  });

  // Nurse
  const nurseUser = await prisma.user.create({
    data: {
      organizationId: org1.id,
      email: 'nurse.anita@maxhealthcare.in',
      passwordHash: defaultPasswordHash,
      fullName: 'Sister Anita D’Souza (Head Ward Nurse)',
      phone: '+91-98110-44444',
      role: 'NURSE',
      status: 'ACTIVE',
    },
  });

  // Receptionist
  const receptionistUser = await prisma.user.create({
    data: {
      organizationId: org1.id,
      email: 'reception@maxhealthcare.in',
      passwordHash: defaultPasswordHash,
      fullName: 'Pooja Sharma (Front Desk Officer)',
      phone: '+91-98110-55555',
      role: 'RECEPTIONIST',
      status: 'ACTIVE',
    },
  });

  // Patient User
  const patientUser = await prisma.user.create({
    data: {
      organizationId: org1.id,
      email: 'patient.rahul@gmail.com',
      passwordHash: defaultPasswordHash,
      fullName: 'Rahul Mehra',
      phone: '+91-98765-43210',
      role: 'PATIENT',
      status: 'ACTIVE',
    },
  });

  // Pharmacist
  const pharmacistUser = await prisma.user.create({
    data: {
      organizationId: org1.id,
      email: 'pharmacy@maxhealthcare.in',
      passwordHash: defaultPasswordHash,
      fullName: 'Suresh Menon (Chief Pharmacist)',
      phone: '+91-98110-77777',
      role: 'PHARMACIST',
      status: 'ACTIVE',
    },
  });

  // Laboratory Tech
  const labTechUser = await prisma.user.create({
    data: {
      organizationId: org1.id,
      email: 'lab@maxhealthcare.in',
      passwordHash: defaultPasswordHash,
      fullName: 'Dr. Sunita Rao (Consultant Pathologist)',
      phone: '+91-98110-88888',
      role: 'LAB_TECHNICIAN',
      status: 'ACTIVE',
    },
  });

  // Billing Accountant
  const billingUser = await prisma.user.create({
    data: {
      organizationId: org1.id,
      email: 'billing@maxhealthcare.in',
      passwordHash: defaultPasswordHash,
      fullName: 'Gaurav Aggarwal (Senior Billing Executive)',
      phone: '+91-98110-99999',
      role: 'BILLING_ACCOUNTANT',
      status: 'ACTIVE',
    },
  });

  // HR Manager
  const hrUser = await prisma.user.create({
    data: {
      organizationId: org1.id,
      email: 'hr@maxhealthcare.in',
      passwordHash: defaultPasswordHash,
      fullName: 'Meenakshi Sundaram (Head - Human Capital)',
      phone: '+91-98110-22222',
      role: 'HR_MANAGER',
      status: 'ACTIVE',
    },
  });

  // 7. Seed 20 Realistic Doctors with Medical Council credentials
  const doctorsData = [
    {
      fullName: 'Dr. Balbir Singh',
      email: 'dr.balbir@maxhealthcare.in',
      specialization: 'Cardiology & Electrophysiology',
      qualification: 'MBBS, MD (Medicine), DM (Cardiology), FACC',
      regNumber: 'DMC-18294',
      exp: 32,
      fee: 1500,
      deptCode: 'CARDIO',
      rating: 4.9,
      reviews: 340,
      bio: 'Chairman - Cardiac Sciences at Max Healthcare. Internationally acclaimed electrophysiologist with over 3 decades of clinical distinction, pioneer in leadless pacemakers and complex angioplasties.',
      modes: 'IN_PERSON,VIDEO',
    },
    {
      fullName: 'Dr. Harit Chaturvedi',
      email: 'dr.harit@maxhealthcare.in',
      specialization: 'Surgical Oncology',
      qualification: 'MBBS, MS (Surgery), MCh (Surgical Oncology)',
      regNumber: 'DMC-22310',
      exp: 30,
      fee: 1800,
      deptCode: 'ONCO',
      rating: 4.9,
      reviews: 412,
      bio: 'Chairman - Max Institute of Cancer Care. Expert in gastrointestinal, thoracic, and breast oncology surgeries with pioneering work in organ-preservation protocols.',
      modes: 'IN_PERSON',
    },
    {
      fullName: 'Dr. S. K. S. Marya',
      email: 'dr.marya@maxhealthcare.in',
      specialization: 'Orthopaedics & Robotic Joint Replacement',
      qualification: 'MBBS, MS (Ortho), DNB, MCh, FRCS (England)',
      regNumber: 'DMC-14029',
      exp: 36,
      fee: 2000,
      deptCode: 'ORTHO',
      rating: 5.0,
      reviews: 580,
      bio: 'Group Chairman - Orthopaedics. Performed over 18,000 joint replacement surgeries. Global authority on computerized navigation and robotic arthroplasty.',
      modes: 'IN_PERSON,VIDEO',
    },
    {
      fullName: 'Dr. Bipin Walia',
      email: 'dr.walia@maxhealthcare.in',
      specialization: 'Neurosurgery & Spine Surgery',
      qualification: 'MBBS, MS (Surgery), MCh (Neurosurgery)',
      regNumber: 'DMC-29401',
      exp: 28,
      fee: 1500,
      deptCode: 'NEURO',
      rating: 4.8,
      reviews: 295,
      bio: 'Senior Director & Head - Neurosurgery. Over 10,000 successful spine and brain interventions. Specialized in motion-preserving spine implants and brain tumor excision.',
      modes: 'IN_PERSON,VIDEO',
    },
    {
      fullName: 'Dr. Subhash Gupta',
      email: 'dr.gupta@maxhealthcare.in',
      specialization: 'Liver Transplant & Hepato-Pancreato-Biliary Surgery',
      qualification: 'MBBS, MS, FRCS (Edin), FRCS (Glasg)',
      regNumber: 'DMC-19842',
      exp: 33,
      fee: 2000,
      deptCode: 'GASTRO',
      rating: 4.9,
      reviews: 310,
      bio: 'Chairman - Max Centre for Liver and Biliary Sciences. Renowned transplant surgeon credited with pioneering living donor liver transplantation in the subcontinent.',
      modes: 'IN_PERSON',
    },
    {
      fullName: 'Dr. Dinesh Khullar',
      email: 'dr.khullar@maxhealthcare.in',
      specialization: 'Nephrology & Renal Transplant',
      qualification: 'MBBS, MD (Medicine), DM (Nephrology), FISN',
      regNumber: 'DMC-24155',
      exp: 27,
      fee: 1200,
      deptCode: 'NEPHRO',
      rating: 4.8,
      reviews: 210,
      bio: 'Senior Director & Head - Nephrology & Renal Transplant Medicine. Expert in high-risk ABO incompatible kidney transplants, chronic peritoneal dialysis, and glomerular diseases.',
      modes: 'IN_PERSON,VIDEO',
    },
    {
      fullName: 'Dr. Manju Khemani',
      email: 'dr.khemani@maxhealthcare.in',
      specialization: 'Obstetrics & Advanced Gynaecological Endoscopy',
      qualification: 'MBBS, MD (Obs & Gynae), FICOG',
      regNumber: 'DMC-31802',
      exp: 26,
      fee: 1200,
      deptCode: 'GYNAEC',
      rating: 4.9,
      reviews: 360,
      bio: 'Director - Obstetrics & Gynaecology. Authority in high-risk obstetric monitoring, minimally invasive laparoscopic myomectomy, and hysteroscopic fertility surgery.',
      modes: 'IN_PERSON,VIDEO',
    },
    {
      fullName: 'Dr. Vivek Nangia',
      email: 'dr.nangia@maxhealthcare.in',
      specialization: 'Pulmonology & Critical Care Medicine',
      qualification: 'MBBS, MD, DNB, FACP, FCCP (USA)',
      regNumber: 'DMC-26012',
      exp: 25,
      fee: 1200,
      deptCode: 'PULMO',
      rating: 4.8,
      reviews: 195,
      bio: 'Principal Director & Head - Pulmonology. National expert in interventional pulmonology, EBUS-guided biopsy, rigid bronchoscopy, and ARDS intensive care management.',
      modes: 'IN_PERSON,VIDEO',
    },
    {
      fullName: 'Dr. Anupam Sachdeva',
      email: 'dr.sachdeva@maxhealthcare.in',
      specialization: 'Paediatrics & Paediatric Haematology',
      qualification: 'MBBS, MD (Paediatrics), FIAP, FAMS',
      regNumber: 'DMC-17904',
      exp: 31,
      fee: 1400,
      deptCode: 'PAED',
      rating: 4.9,
      reviews: 280,
      bio: 'Director - Paediatric Haematology Oncology & Bone Marrow Transplant. National pioneer in childhood leukemia protocols and thalassemia eradication programs.',
      modes: 'IN_PERSON,VIDEO',
    },
    {
      fullName: 'Dr. Tamorish Kole',
      email: 'dr.kole@maxhealthcare.in',
      specialization: 'Emergency Medicine & Disaster Preparedness',
      qualification: 'MBBS, MD, FEM, FIMSA, MRCEM (UK)',
      regNumber: 'DMC-33120',
      exp: 22,
      fee: 1000,
      deptCode: 'ER',
      rating: 4.9,
      reviews: 140,
      bio: 'Director - Department of Emergency Medicine. International lead instructor for Advanced Trauma Life Support (ATLS) and golden-hour polytrauma resuscitation.',
      modes: 'IN_PERSON',
    },
    {
      fullName: 'Dr. Rajneesh Malhotra',
      email: 'dr.malhotra@maxhealthcare.in',
      specialization: 'Cardiovascular & Thoracic Surgery',
      qualification: 'MBBS, MS, MCh (CTVS), FIACS',
      regNumber: 'DMC-21045',
      exp: 29,
      fee: 1600,
      deptCode: 'CARDIO',
      rating: 4.9,
      reviews: 225,
      bio: 'Vice Chairman - CTVS. Pioneer in minimally invasive valve repair, beating-heart CABG, and robotic-assisted cardiac surgical interventions.',
      modes: 'IN_PERSON',
    },
    {
      fullName: 'Dr. Sameer Kaul',
      email: 'dr.kaul@maxhealthcare.in',
      specialization: 'Medical Oncology & Preventive Oncology',
      qualification: 'MBBS, MD (Medicine), DM (Medical Oncology)',
      regNumber: 'DMC-20188',
      exp: 28,
      fee: 1500,
      deptCode: 'ONCO',
      rating: 4.8,
      reviews: 190,
      bio: 'Senior Director - Medical Oncology. Specialist in personalized genetic-targeted therapeutics, monoclonal antibodies, and solid tumor chemotherapy protocols.',
      modes: 'IN_PERSON,VIDEO',
    },
    {
      fullName: 'Dr. Harshavardhan Hegde',
      email: 'dr.hegde@maxhealthcare.in',
      specialization: 'Orthopaedic Spine Surgery',
      qualification: 'MBBS, MS (Ortho), FRCS (Edin)',
      regNumber: 'DMC-23480',
      exp: 26,
      fee: 1500,
      deptCode: 'ORTHO',
      rating: 4.8,
      reviews: 215,
      bio: 'Senior Director - Orthopaedics & Spine. Specialized in complex scoliosis deformities, revision spinal fusion, and artificial disc replacements.',
      modes: 'IN_PERSON,VIDEO',
    },
    {
      fullName: 'Dr. P. N. Renjen',
      email: 'dr.renjen@maxhealthcare.in',
      specialization: 'Clinical Neurology & Stroke Medicine',
      qualification: 'MBBS, MD, DM (Neurology), FRCP (UK)',
      regNumber: 'DMC-16789',
      exp: 34,
      fee: 1500,
      deptCode: 'NEURO',
      rating: 4.9,
      reviews: 420,
      bio: 'Senior Consultant - Neurologist. Over 30 years diagnosing Parkinsonism, refractory epilepsy, stroke thrombolysis, and neuromuscular junction disorders.',
      modes: 'IN_PERSON,VIDEO',
    },
    {
      fullName: 'Dr. Rajiv Khosla',
      email: 'dr.khosla@maxhealthcare.in',
      specialization: 'Gastrointestinal Endoscopy & Pancreatology',
      qualification: 'MBBS, MD, DM (Gastroenterology)',
      regNumber: 'DMC-28912',
      exp: 21,
      fee: 1100,
      deptCode: 'GASTRO',
      rating: 4.7,
      reviews: 165,
      bio: 'Consultant - Gastroenterology. High volume expertise in diagnostic & therapeutic ERCP, third-space endoscopy, and Barrett esophagus radiofrequency ablation.',
      modes: 'IN_PERSON,VIDEO',
    },
    {
      fullName: 'Dr. Shalini Aggarwal',
      email: 'dr.shalini@maxhealthcare.in',
      specialization: 'Fetal Medicine & High Risk Obstetrics',
      qualification: 'MBBS, MS (Obs & Gynae), FMF (London)',
      regNumber: 'DMC-34190',
      exp: 18,
      fee: 1300,
      deptCode: 'GYNAEC',
      rating: 4.9,
      reviews: 245,
      bio: 'Director - Fetal Medicine. Accredited by Fetal Medicine Foundation UK for anomaly scans, chorionic villus sampling (CVS), and in-utero fetal therapy.',
      modes: 'IN_PERSON,VIDEO',
    },
    {
      fullName: 'Dr. Sanjay Sachdeva',
      email: 'dr.sanjays@maxhealthcare.in',
      specialization: 'ENT & Head Neck Oncosurgery',
      qualification: 'MBBS, MS (ENT), DLO',
      regNumber: 'DMC-22199',
      exp: 27,
      fee: 1200,
      deptCode: 'ONCO',
      rating: 4.8,
      reviews: 310,
      bio: 'Senior Director - ENT & Cochlear Implants. Expert in endoscopic skull base surgery, micro-ear reconstruction, and sleep apnea surgery.',
      modes: 'IN_PERSON,VIDEO',
    },
    {
      fullName: 'Dr. Arun Kumar',
      email: 'dr.arun@maxhealthcare.in',
      specialization: 'General & Laparoscopic Surgery',
      qualification: 'MBBS, MS (General Surgery), FIAGES',
      regNumber: 'DMC-30122',
      exp: 20,
      fee: 900,
      deptCode: 'GASTRO',
      rating: 4.8,
      reviews: 180,
      bio: 'Director - Minimal Access Surgery. Specialized in single-incision laparoscopic cholecystectomy, hernia repair, and robotic bariatric metabolic surgery.',
      modes: 'IN_PERSON',
    },
    {
      fullName: 'Dr. Ritika Mehra',
      email: 'dr.ritika@maxhealthcare.in',
      specialization: 'Paediatric Intensive Care & Pulmonology',
      qualification: 'MBBS, DNB (Paediatrics), Fellowship PICU',
      regNumber: 'DMC-38914',
      exp: 15,
      fee: 1000,
      deptCode: 'PAED',
      rating: 4.9,
      reviews: 175,
      bio: 'Senior Consultant - PICU. Dedicated to pediatric septic shock protocols, non-invasive ventilation in neonates, and childhood asthma management.',
      modes: 'IN_PERSON,VIDEO',
    },
    {
      fullName: 'Dr. Lakshya Verma',
      email: 'dr.verma@maxhealthcare.in',
      specialization: 'Interventional Cardiology & Cardiac Imaging',
      qualification: 'MBBS, MD (Medicine), DM (Cardiology)',
      regNumber: 'DMC-41203',
      exp: 14,
      fee: 1100,
      deptCode: 'CARDIO',
      rating: 4.95,
      reviews: 210,
      bio: 'Lead Consultant - Cardiovascular Interventions. Specialist in radial access percutaneous coronary intervention (PCI), rotational atherectomy, and cardiac MRI diagnostics.',
      modes: 'IN_PERSON,VIDEO',
    },
  ];

  const createdDoctors = [];
  for (let i = 0; i < doctorsData.length; i++) {
    const doc = doctorsData[i];
    const user = await prisma.user.create({
      data: {
        organizationId: org1.id,
        email: doc.email,
        passwordHash: defaultPasswordHash,
        fullName: doc.fullName,
        phone: `+91-98100-${String(20000 + i).padStart(5, '0')}`,
        role: 'DOCTOR',
        status: 'ACTIVE',
      },
    });

    const targetDept = createdDepts.find((d) => d.code === doc.deptCode) || createdDepts[0];

    const doctor = await prisma.doctor.create({
      data: {
        organizationId: org1.id,
        branchId: i % 2 === 0 ? branchSaket.id : branchSmart.id,
        userId: user.id,
        employeeId: `DOC-${String(100 + i)}`,
        fullName: doc.fullName,
        registrationNumber: doc.regNumber,
        specialization: doc.specialization,
        qualification: doc.qualification,
        experienceYears: doc.exp,
        consultationFee: doc.fee,
        biography: doc.bio,
        languagesSpoken: 'English, Hindi, Punjabi',
        rating: doc.rating,
        totalReviews: doc.reviews,
        consultationModes: doc.modes,
        departmentId: targetDept.id,
        status: 'ACTIVE',
      },
    });

    // Create weekly schedules (Mon - Sat, 09:00 to 17:00, 15 min slots)
    for (let day = 1; day <= 6; day++) {
      await prisma.doctorSchedule.create({
        data: {
          doctorId: doctor.id,
          dayOfWeek: day,
          startTime: '09:00',
          endTime: '17:00',
          slotDurationMinutes: 15,
          maxPatientsPerSlot: 1,
          isAvailable: true,
        },
      });
    }

    createdDoctors.push(doctor);
  }

  // 8. 100 Realistic Patients (Indian Demographics)
  const firstNames = ['Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan', 'Shaurya', 'Atharv', 'Advik', 'Pranav', 'Kabir', 'Ananya', 'Diya', 'Saanvi', 'Aadhya', 'Pari', 'Myra', 'Kiara', 'Ira', 'Avani', 'Riya', 'Aarohi', 'Sara', 'Meera', 'Sneha', 'Tanvi'];
  const lastNames = ['Sharma', 'Verma', 'Gupta', 'Malhotra', 'Bhatia', 'Kapoor', 'Mehra', 'Chopra', 'Sengupta', 'Chatterjee', 'Nair', 'Iyer', 'Reddy', 'Patel', 'Deshmukh', 'Kulkarni', 'Joshi', 'Aggarwal', 'Bansal', 'Goyal'];
  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  const cities = ['New Delhi', 'Gurugram', 'Noida', 'Faridabad', 'Ghaziabad', 'Chandigarh', 'Dehradun'];

  const createdPatients = [];

  // Patient 1 is the test user 'Rahul Mehra'
  const p1 = await prisma.patient.create({
    data: {
      organizationId: org1.id,
      branchId: branchSaket.id,
      userId: patientUser.id,
      uhid: 'MC-DEL-2026-0001',
      fullName: 'Rahul Mehra',
      dateOfBirth: '1988-06-14',
      gender: 'MALE',
      bloodGroup: 'B+',
      phone: '+91-98765-43210',
      email: 'patient.rahul@gmail.com',
      address: 'B-4/122, Safdarjung Enclave',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110029',
      emergencyContactName: 'Priya Mehra (Spouse)',
      emergencyContactPhone: '+91-98765-43211',
      nationalIdNumber: '9876-5432-1098',
      maritalStatus: 'MARRIED',
      allergies: 'Penicillin, Sulfa drugs',
      chronicConditions: 'Mild Hypertension',
      insuranceProvider: 'Star Health & Allied Insurance',
      insurancePolicyNumber: 'SH-2026-98124',
    },
  });
  createdPatients.push(p1);

  for (let i = 2; i <= 100; i++) {
    const fn = firstNames[Math.floor(Math.random() * firstNames.length)];
    const ln = lastNames[Math.floor(Math.random() * lastNames.length)];
    const fullName = `${fn} ${ln}`;
    const gender = Math.random() > 0.5 ? 'MALE' : 'FEMALE';
    const age = Math.floor(Math.random() * 65) + 10;
    const birthYear = 2026 - age;
    const birthMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const birthDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const city = cities[Math.floor(Math.random() * cities.length)];

    const pat = await prisma.patient.create({
      data: {
        organizationId: org1.id,
        branchId: i % 2 === 0 ? branchSaket.id : branchSmart.id,
        uhid: `MC-DEL-2026-${String(i).padStart(4, '0')}`,
        fullName,
        dateOfBirth: `${birthYear}-${birthMonth}-${birthDay}`,
        gender,
        bloodGroup: bloodGroups[Math.floor(Math.random() * bloodGroups.length)],
        phone: `+91-98${String(10000000 + i).slice(0, 8)}`,
        email: `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@example.com`,
        address: `House #${10 + i}, Sector ${Math.floor(Math.random() * 50) + 1}`,
        city,
        state: city === 'New Delhi' ? 'Delhi' : city === 'Chandigarh' ? 'Punjab' : 'Haryana',
        postalCode: '110001',
        emergencyContactName: `Guardian of ${fn}`,
        emergencyContactPhone: `+91-98760-${String(10000 + i).padStart(5, '0')}`,
        nationalIdNumber: `ABHA-${1000 + i}-${2000 + i}`,
        maritalStatus: age > 25 ? 'MARRIED' : 'SINGLE',
        allergies: i % 7 === 0 ? 'Dust, Pollen' : i % 11 === 0 ? 'NSAIDs' : 'None Known',
        chronicConditions: i % 4 === 0 ? 'Type 2 Diabetes Mellitus' : i % 5 === 0 ? 'Hypertension' : 'None',
        insuranceProvider: i % 3 === 0 ? 'HDFC ERGO General Insurance' : i % 4 === 0 ? 'Care Health Insurance' : 'Cash / Self Pay',
      },
    });
    createdPatients.push(pat);
  }

  // 9. Hospital Wards, Rooms & Beds
  const wardDefs = [
    { name: 'Surgical ICU (SICU)', code: 'SICU-1', type: 'ICU', count: 8, rate: 8000 },
    { name: 'Coronary Care Unit (CCU)', code: 'CCU-1', type: 'ICU', count: 6, rate: 8500 },
    { name: 'Deluxe Private Ward 4th Floor', code: 'DPW-4', type: 'PRIVATE_ROOM', count: 12, rate: 5500 },
    { name: 'Semi-Private Ward 3rd Floor', code: 'SPW-3', type: 'SEMI_PRIVATE', count: 16, rate: 3200 },
    { name: 'General Male Ward', code: 'GMW-2', type: 'GENERAL_WARD', count: 20, rate: 1500 },
    { name: 'General Female Ward', code: 'GFW-2', type: 'GENERAL_WARD', count: 20, rate: 1500 },
    { name: 'Emergency Observation Bay', code: 'ER-BAY', type: 'EMERGENCY_WARD', count: 10, rate: 2500 },
    { name: 'Negative Pressure Isolation', code: 'ISO-W', type: 'ISOLATION_ROOM', count: 4, rate: 6000 },
  ];

  const createdBeds = [];
  for (const w of wardDefs) {
    const ward = await prisma.ward.create({
      data: {
        organizationId: org1.id,
        branchId: branchSaket.id,
        name: w.name,
        code: w.code,
        wardType: w.type,
        floor: parseInt(w.code.slice(-1)) || 2,
        totalBeds: w.count,
        status: 'ACTIVE',
      },
    });

    for (let b = 1; b <= w.count; b++) {
      const bedStatus = b % 4 === 0 ? 'OCCUPIED' : b % 6 === 0 ? 'CLEANING' : b % 9 === 0 ? 'MAINTENANCE' : 'AVAILABLE';
      const bed = await prisma.bed.create({
        data: {
          wardId: ward.id,
          bedNumber: `${w.code}-B${String(b).padStart(2, '0')}`,
          bedType: w.type === 'ICU' ? 'VENTILATOR' : 'STANDARD',
          dailyRate: w.rate,
          status: bedStatus,
        },
      });
      createdBeds.push(bed);
    }
  }

  // 10. Pharmacy Formulary (Medicines & Batches)
  const medicineList = [
    { name: 'Augmentin 625 Duo', gen: 'Amoxicillin + Potassium Clavulanate', cat: 'Antibiotics', form: 'Tablet', strength: '625 mg', mrp: 220, stock: 450, reorder: 50 },
    { name: 'Pantocid 40', gen: 'Pantoprazole Sodium', cat: 'Gastrointestinal', form: 'Tablet', strength: '40 mg', mrp: 165, stock: 600, reorder: 80 },
    { name: 'Telma 40', gen: 'Telmisartan', cat: 'Cardiovascular', form: 'Tablet', strength: '40 mg', mrp: 140, stock: 520, reorder: 60 },
    { name: 'Glycomet GP 1', gen: 'Metformin + Glimepiride', cat: 'Antidiabetic', form: 'Tablet', strength: '500mg/1mg', mrp: 110, stock: 380, reorder: 50 },
    { name: 'Dolo 650', gen: 'Paracetamol', cat: 'Analgesics & Antipyretic', form: 'Tablet', strength: '650 mg', mrp: 35, stock: 1200, reorder: 150 },
    { name: 'Rozavel 10', gen: 'Rosuvastatin', cat: 'Cardiovascular', form: 'Tablet', strength: '10 mg', mrp: 195, stock: 340, reorder: 40 },
    { name: 'Azithral 500', gen: 'Azithromycin', cat: 'Antibiotics', form: 'Tablet', strength: '500 mg', mrp: 130, stock: 290, reorder: 40 },
    { name: 'Combiflam', gen: 'Ibuprofen + Paracetamol', cat: 'Analgesics', form: 'Tablet', strength: '400mg/325mg', mrp: 48, stock: 800, reorder: 100 },
    { name: 'Montair LC', gen: 'Montelukast + Levocetirizine', cat: 'Respiratory', form: 'Tablet', strength: '10mg/5mg', mrp: 210, stock: 260, reorder: 30 },
    { name: 'Clexane 40mg', gen: 'Enoxaparin Sodium', cat: 'Anticoagulant', form: 'Injection', strength: '40 mg/0.4ml', mrp: 580, stock: 140, reorder: 25 },
    { name: 'Meromac 1g', gen: 'Meropenem Trihydrate', cat: 'Antibiotics', form: 'Injection', strength: '1 g', mrp: 1850, stock: 85, reorder: 20 },
    { name: 'Normal Saline 0.9%', gen: 'Sodium Chloride IV', cat: 'IV Fluids', form: 'IV Fluid', strength: '500 ml', mrp: 52, stock: 950, reorder: 150 },
    { name: 'Ringer Lactate', gen: 'Sodium Lactate Compound IV', cat: 'IV Fluids', form: 'IV Fluid', strength: '500 ml', mrp: 58, stock: 780, reorder: 120 },
    { name: 'Ecosprin 75', gen: 'Aspirin Gastro-resistant', cat: 'Cardiovascular', form: 'Tablet', strength: '75 mg', mrp: 12, stock: 1400, reorder: 200 },
    { name: 'Budecort Inhaler 200', gen: 'Budesonide', cat: 'Respiratory', form: 'Inhaler', strength: '200 mcg', mrp: 380, stock: 90, reorder: 20 },
  ];

  for (let idx = 0; idx < medicineList.length; idx++) {
    const med = medicineList[idx];
    const createdMed = await prisma.medicine.create({
      data: {
        organizationId: org1.id,
        name: med.name,
        genericName: med.gen,
        category: med.cat,
        form: med.form,
        strength: med.strength,
        manufacturer: 'Cipla / Sun Pharma / Lupin',
        unitPrice: Math.round(med.mrp * 0.65),
        mrp: med.mrp,
        stockQuantity: med.stock,
        reorderLevel: med.reorder,
        isPrescriptionRequired: true,
      },
    });

    await prisma.medicineBatch.create({
      data: {
        medicineId: createdMed.id,
        batchNumber: `BT-2026-M${String(idx + 1).padStart(3, '0')}`,
        expiryDate: '2028-06-30',
        manufacturingDate: '2025-12-01',
        quantity: med.stock,
        purchasePrice: Math.round(med.mrp * 0.65),
        sellingPrice: med.mrp,
      },
    });
  }

  // 11. Laboratory Test Catalog (LIMS)
  const labTestsData = [
    { code: 'CBC', name: 'Complete Blood Count (CBC) with Differential', dept: 'Hematology', sample: 'Whole Blood (EDTA)', price: 450, range: 'Hb: 13.5-17.5 g/dL, TLC: 4000-11000 /cumm, Platelets: 1.5-4.5 Lakhs' },
    { code: 'LFT', name: 'Liver Function Test (LFT) Comprehensive', dept: 'Biochemistry', sample: 'Serum', price: 950, range: 'Bilirubin: 0.2-1.2 mg/dL, SGOT/AST: 5-40 U/L, SGPT/ALT: 7-56 U/L' },
    { code: 'KFT', name: 'Kidney Function Test (KFT / RFT) with Electrolytes', dept: 'Biochemistry', sample: 'Serum', price: 900, range: 'Urea: 15-45 mg/dL, Creatinine: 0.7-1.3 mg/dL, Sodium: 136-145 mEq/L' },
    { code: 'LIPID', name: 'Lipid Profile Comprehensive', dept: 'Biochemistry', sample: 'Fasting Serum', price: 850, range: 'Cholesterol: <200 mg/dL, Triglycerides: <150 mg/dL, HDL: >40 mg/dL, LDL: <100 mg/dL' },
    { code: 'HBA1C', name: 'HbA1c (Glycosylated Hemoglobin)', dept: 'Biochemistry', sample: 'Whole Blood (EDTA)', price: 650, range: 'Normal: <5.7%, Pre-diabetic: 5.7-6.4%, Diabetic: >=6.5%' },
    { code: 'TSH', name: 'Thyroid Stimulating Hormone (Ultra-Sensitive TSH)', dept: 'Biochemistry', sample: 'Serum', price: 500, range: '0.45 - 4.50 uIU/mL' },
    { code: 'CXR', name: 'Digital Chest X-Ray PA View', dept: 'Radiology', sample: 'Imaging', price: 700, range: 'Normal lung parenchyma and cardiac silhouette' },
    { code: 'ECG', name: '12-Lead Electrocardiogram with Interpretation', dept: 'Cardiology', sample: 'Diagnostic', price: 400, range: 'Normal sinus rhythm, HR 72 bpm' },
    { code: 'CT-CHEST', name: 'HRCT Chest (High Resolution CT)', dept: 'Radiology', sample: 'Radiology Scan', price: 4500, range: 'No consolidation or ground-glass opacities' },
    { code: 'CRP', name: 'C-Reactive Protein (High Sensitivity hs-CRP)', dept: 'Biochemistry', sample: 'Serum', price: 750, range: '< 1.0 mg/L' },
  ];

  const createdLabTests = [];
  for (const lt of labTestsData) {
    const t = await prisma.labTest.create({
      data: {
        organizationId: org1.id,
        testCode: lt.code,
        testName: lt.name,
        department: lt.dept,
        sampleType: lt.sample,
        price: lt.price,
        normalRange: lt.range,
        turnaroundHours: lt.code.includes('CT') ? 8 : 4,
      },
    });
    createdLabTests.push(t);
  }

  // 12. 50 Realistic Appointments Across Past, Today, Upcoming
  const timeSlots = ['09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00'];
  const appointmentStatuses = ['CONFIRMED', 'CHECKED_IN', 'IN_CONSULTATION', 'COMPLETED', 'CANCELLED'];

  // Today's date in YYYY-MM-DD
  const todayStr = new Date().toISOString().split('T')[0];

  // Specific Appointment 1 for test patient Rahul Mehra with Dr. Balbir Singh
  const apt1 = await prisma.appointment.create({
    data: {
      organizationId: org1.id,
      branchId: branchSaket.id,
      appointmentNumber: 'APT-2026-0001',
      patientId: p1.id,
      doctorId: createdDoctors[0].id,
      departmentId: createdDepts[0].id,
      appointmentDate: todayStr,
      timeSlot: '10:30',
      type: 'IN_PERSON',
      status: 'CONFIRMED',
      consultationFee: createdDoctors[0].consultationFee,
      paymentStatus: 'PAID',
      paymentMethod: 'UPI',
      transactionRef: 'UPI-98218-RZP',
      symptoms: 'Mild chest heaviness during brisk walking, routine cardiac checkup',
      notes: 'Max Healthcare Saket Cardiology Clinic 3',
    },
  });

  // Seed 49 more appointments
  for (let i = 2; i <= 50; i++) {
    const doctor = createdDoctors[i % createdDoctors.length];
    const patient = createdPatients[i % createdPatients.length];
    const dept = createdDepts.find((d) => d.id === doctor.departmentId) || createdDepts[0];

    // Determine date: past (last week), today, or next week
    let dateStr = todayStr;
    let aptStatus = 'CONFIRMED';
    if (i < 15) {
      dateStr = todayStr;
      aptStatus = i % 3 === 0 ? 'CHECKED_IN' : i % 2 === 0 ? 'IN_CONSULTATION' : 'CONFIRMED';
    } else if (i < 35) {
      // upcoming 7 days
      const d = new Date();
      d.setDate(d.getDate() + (i % 7) + 1);
      dateStr = d.toISOString().split('T')[0];
      aptStatus = 'CONFIRMED';
    } else {
      // past 7 days
      const d = new Date();
      d.setDate(d.getDate() - (i % 7) - 1);
      dateStr = d.toISOString().split('T')[0];
      aptStatus = i % 5 === 0 ? 'CANCELLED' : 'COMPLETED';
    }

    const slot = timeSlots[i % timeSlots.length];

    try {
      await prisma.appointment.create({
        data: {
          organizationId: org1.id,
          branchId: doctor.branchId,
          appointmentNumber: `APT-2026-${String(i).padStart(4, '0')}`,
          patientId: patient.id,
          doctorId: doctor.id,
          departmentId: dept.id,
          appointmentDate: dateStr,
          timeSlot: slot,
          type: i % 4 === 0 ? 'VIDEO_CONSULTATION' : 'IN_PERSON',
          status: aptStatus,
          consultationFee: doctor.consultationFee,
          paymentStatus: i % 4 === 0 ? 'PENDING' : 'PAID',
          paymentMethod: 'UPI',
          transactionRef: `TXN-${100000 + i}`,
          symptoms: i % 2 === 0 ? 'Routine follow up consultation' : 'Persistent symptoms requiring evaluation',
        },
      });
    } catch (e) {
      // Slot collision avoidance in synthetic loop
    }
  }

  // 13. Create Invoices for completed appointments
  const inv1 = await prisma.invoice.create({
    data: {
      organizationId: org1.id,
      branchId: branchSaket.id,
      invoiceNumber: 'INV-2026-0001',
      patientId: p1.id,
      appointmentId: apt1.id,
      subtotal: 1500,
      taxAmount: 0,
      discountAmount: 0,
      totalAmount: 1500,
      paidAmount: 1500,
      balanceAmount: 0,
      paymentStatus: 'PAID',
      paymentMethod: 'UPI',
      notes: 'Outpatient Cardiology Consultation - Max Saket',
      items: {
        create: [
          {
            itemType: 'CONSULTATION',
            description: 'Specialist Cardiology Consultation - Dr. Balbir Singh',
            quantity: 1,
            unitPrice: 1500,
            taxRate: 0,
            taxAmount: 0,
            totalAmount: 1500,
          },
        ],
      },
      payments: {
        create: {
          paymentNumber: 'PAY-2026-0001',
          amount: 1500,
          paymentMethod: 'UPI',
          transactionReference: 'UPI-RAZORPAY-89123012',
          razorpayPaymentId: 'pay_MhZ98x12abc',
          razorpayOrderId: 'order_MhZ98x12order',
          status: 'SUCCESS',
        },
      },
    },
  });

  // 14. EMR and Prescription for Rahul Mehra
  const medRecord1 = await prisma.medicalRecord.create({
    data: {
      organizationId: org1.id,
      patientId: p1.id,
      doctorId: createdDoctors[0].id,
      chiefComplaint: 'Chest tightness on exertion, mild shortness of breath climbing 2 flights of stairs.',
      symptoms: 'Dyspnea on exertion Grade 2, occasional palpitations.',
      clinicalObservations: 'S1, S2 audible, no murmurs. Bilateral vesicular breath sounds without rhonchi.',
      vitalSigns: JSON.stringify({
        bloodPressure: '128/82 mmHg',
        pulseRate: '74 bpm',
        temperature: '98.4 F',
        spo2: '99% on room air',
        weight: '76 kg',
        height: '178 cm',
        bmi: '24.0 (Normal)',
      }),
      diagnosis: 'Essential Hypertension (Controlled) with Atypical Angina under investigation. ICD-10: I10, I20.9',
      treatmentPlan: 'Lifestyle modifications, salt restriction <5g/day, perform 12-lead ECG and Lipid Profile. Follow up with TMT if symptoms persist.',
      followUpDate: '2026-11-15',
      status: 'FINALIZED',
    },
  });

  // Prescription for Med Record 1
  await prisma.prescription.create({
    data: {
      medicalRecordId: medRecord1.id,
      patientId: p1.id,
      doctorId: createdDoctors[0].id,
      prescriptionNumber: 'RX-2026-0001',
      instructions: 'Take medications after breakfast. Maintain home BP diary twice weekly.',
      dietAdvice: 'Low sodium, heart-healthy Mediterranean diet with 30 mins brisk walking daily.',
      items: {
        create: [
          {
            medicineName: 'Telma 40 (Telmisartan 40mg)',
            dosage: '1 Tablet',
            frequency: '1-0-0 (Once daily morning)',
            timing: 'AFTER_FOOD',
            duration: '30 days',
            instructions: 'Take regularly at 8:00 AM',
            quantity: 30,
          },
          {
            medicineName: 'Rozavel 10 (Rosuvastatin 10mg)',
            dosage: '1 Tablet',
            frequency: '0-0-1 (Once daily night)',
            timing: 'AFTER_FOOD',
            duration: '30 days',
            instructions: 'Take after dinner',
            quantity: 30,
          },
          {
            medicineName: 'Ecosprin 75 (Aspirin 75mg)',
            dosage: '1 Tablet',
            frequency: '0-1-0 (Once daily afternoon)',
            timing: 'AFTER_FOOD',
            duration: '30 days',
            instructions: 'Do not take on empty stomach',
            quantity: 30,
          },
        ],
      },
    },
  });

  // Lab Order for Rahul Mehra
  await prisma.labOrder.create({
    data: {
      organizationId: org1.id,
      patientId: p1.id,
      doctorId: createdDoctors[0].id,
      medicalRecordId: medRecord1.id,
      testId: createdLabTests[3].id, // Lipid Profile
      orderNumber: 'LAB-2026-0001',
      priority: 'ROUTINE',
      status: 'PUBLISHED',
      sampleBarcode: 'BAR-LIPID-8812',
      collectedAt: new Date(),
      resultValue: 'Total Cholesterol: 184 mg/dL, HDL: 46 mg/dL, LDL: 98 mg/dL, Triglycerides: 140 mg/dL',
      resultUnit: 'mg/dL',
      isAbnormal: false,
      pathologistNotes: 'Lipid parameters are within optimal cardioprotective targets.',
      approvedBy: 'Dr. Sunita Rao, MD (Pathology)',
      approvedAt: new Date(),
      totalAmount: 850,
      paymentStatus: 'PAID',
    },
  });

  // 15. Emergency Triage Records (Red, Yellow, Green)
  await prisma.emergencyTriage.create({
    data: {
      organizationId: org1.id,
      patientName: 'Rohan Deshmukh',
      age: 54,
      gender: 'MALE',
      contactPhone: '+91-98110-33219',
      triageLevel: 'RED_IMMEDIATE',
      symptoms: 'Acute substernal crushing chest pain radiating to left jaw, diaphoresis, dyspnea. STEMI alert.',
      vitalSigns: JSON.stringify({ bp: '90/60 mmHg', hr: '110 bpm', spo2: '93%', ecg: 'ST Elevation V1-V4' }),
      attendingDoctor: 'Dr. Tamorish Kole (Emergency Medicine)',
      assignedBed: 'ER-BAY-B01',
      status: 'ADMITTED',
    },
  });

  await prisma.emergencyTriage.create({
    data: {
      organizationId: org1.id,
      patientName: 'Kavita Chawla',
      age: 32,
      gender: 'FEMALE',
      contactPhone: '+91-98711-44120',
      triageLevel: 'YELLOW_URGENT',
      symptoms: 'Right lower quadrant abdominal pain for 12 hours, nausea, low grade fever. Suspected acute appendicitis.',
      vitalSigns: JSON.stringify({ bp: '118/76 mmHg', hr: '88 bpm', temp: '100.2 F', spo2: '98%' }),
      attendingDoctor: 'Dr. Arun Kumar (General Surgery)',
      assignedBed: 'ER-BAY-B03',
      status: 'ACTIVE',
    },
  });

  await prisma.emergencyTriage.create({
    data: {
      organizationId: org1.id,
      patientName: 'Master Yash Singhal',
      age: 8,
      gender: 'MALE',
      contactPhone: '+91-98102-55122',
      triageLevel: 'GREEN_NON_URGENT',
      symptoms: 'Superficial forearm abrasion following fall while cycling, tetanus prophylaxis check.',
      vitalSigns: JSON.stringify({ bp: '102/68 mmHg', hr: '82 bpm', temp: '98.6 F', spo2: '99%' }),
      attendingDoctor: 'Dr. Ritika Mehra',
      assignedBed: 'ER-BAY-B06',
      status: 'ACTIVE',
    },
  });

  // 16. Inpatient Admission
  await prisma.admission.create({
    data: {
      organizationId: org1.id,
      patientId: createdPatients[5].id,
      doctorId: createdDoctors[1].id,
      bedId: createdBeds[0].id,
      admissionNumber: 'ADM-2026-0001',
      admissionDate: new Date(),
      reasonForAdmission: 'Post-operative robotic partial nephrectomy monitoring.',
      admissionType: 'ELECTIVE',
      triageCategory: 'YELLOW',
      status: 'ADMITTED',
      totalCost: 145000,
    },
  });

  // 17. HR Employees
  const employeeRoles = [
    { code: 'EMP-2026-0001', fn: 'Anita', ln: 'D’Souza', desig: 'Head Ward Nurse', dept: 'Inpatient Nursing' },
    { code: 'EMP-2026-0002', fn: 'Pooja', ln: 'Sharma', desig: 'Front Desk Reception Officer', dept: 'Patient Experience' },
    { code: 'EMP-2026-0003', fn: 'Suresh', ln: 'Menon', desig: 'Chief Pharmacist', dept: 'Pharmacy Services' },
    { code: 'EMP-2026-0004', fn: 'Dr. Sunita', ln: 'Rao', desig: 'Consultant Pathologist', dept: 'Laboratory Medicine' },
    { code: 'EMP-2026-0005', fn: 'Gaurav', ln: 'Aggarwal', desig: 'Senior Billing Officer', dept: 'Finance & Accounts' },
    { code: 'EMP-2026-0006', fn: 'Meenakshi', ln: 'Sundaram', desig: 'Head - Human Capital', dept: 'Human Resources' },
    { code: 'EMP-2026-0007', fn: 'Rajesh', ln: 'Kumar', desig: 'ICU Senior Staff Nurse', dept: 'Critical Care' },
    { code: 'EMP-2026-0008', fn: 'Preeti', ln: 'Verma', desig: 'Medical Records Executive', dept: 'Health Informatics' },
  ];

  for (const emp of employeeRoles) {
    await prisma.employee.create({
      data: {
        organizationId: org1.id,
        branchId: branchSaket.id,
        employeeCode: emp.code,
        firstName: emp.fn,
        lastName: emp.ln,
        designation: emp.desig,
        department: emp.dept,
        employmentType: 'FULL_TIME',
        joiningDate: '2023-04-01',
        salary: emp.desig.includes('Doctor') || emp.desig.includes('Head') ? 120000 : 55000,
        phone: '+91-98110-12345',
        email: `${emp.fn.toLowerCase()}.${emp.ln.toLowerCase().replace(/[^a-z]/g, '')}@maxhealthcare.in`,
        status: 'ACTIVE',
      },
    });
  }

  // 18. Sample Notifications
  await prisma.notification.create({
    data: {
      userId: patientUser.id,
      organizationId: org1.id,
      title: 'Appointment Confirmed — Dr. Balbir Singh',
      message: `Your appointment APT-2026-0001 is confirmed for ${todayStr} at 10:30 AM at Max Hospital Saket.`,
      type: 'APPOINTMENT',
      isRead: false,
    },
  });

  await prisma.notification.create({
    data: {
      userId: hospitalAdminUser.id,
      organizationId: org1.id,
      title: 'Daily Operational Briefing Ready',
      message: 'Saket & Smart branches are operating at 82% bed occupancy. 48 scheduled OPD consultations today.',
      type: 'INFO',
      isRead: false,
    },
  });

  console.log('[✔] Seeding completed successfully!');
  console.log('----------------------------------------------------');
  console.log('MediCore HMS Demo Credentials:');
  console.log('  Super Admin:       superadmin@medicore.io       / Password@123');
  console.log('  Hospital Admin:    admin@maxhealthcare.in       / Password@123');
  console.log('  Doctor (Cardio):   dr.balbir@maxhealthcare.in   / Password@123');
  console.log('  Doctor (Verma):    dr.verma@maxhealthcare.in    / Password@123');
  console.log('  Nurse:             nurse.anita@maxhealthcare.in / Password@123');
  console.log('  Receptionist:      reception@maxhealthcare.in   / Password@123');
  console.log('  Patient (Rahul):   patient.rahul@gmail.com      / Password@123');
  console.log('  Pharmacist:        pharmacy@maxhealthcare.in    / Password@123');
  console.log('  Laboratory:        lab@maxhealthcare.in         / Password@123');
  console.log('  Billing Officer:   billing@maxhealthcare.in     / Password@123');
  console.log('  HR Manager:        hr@maxhealthcare.in          / Password@123');
  console.log('----------------------------------------------------');
}

main()
  .catch((e) => {
    console.error('[-] Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

