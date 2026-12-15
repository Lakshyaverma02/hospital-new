import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const { message, sessionId = 'guest-session' } = await req.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const query = message.toLowerCase().trim();

    // Fetch live hospital data for context
    const doctors = await prisma.doctor.findMany({
      take: 10,
      include: { department: true, branch: true },
    });

    const departments = await prisma.department.findMany({
      take: 10,
    });

    const branches = await prisma.hospitalBranch.findMany();

    // Check emergency indicators
    const emergencyWords = ['chest pain', 'heart attack', 'unconscious', 'breathing', 'stroke', 'bleeding heavily', 'accident', 'poison'];
    const isEmergency = emergencyWords.some((w) => query.includes(w));

    let reply = '';

    if (isEmergency) {
      reply = `🚨 **CRITICAL MEDICAL EMERGENCY PROTOCOL**
If you or someone near you is experiencing severe symptoms (such as acute chest pain, difficulty breathing, or stroke symptoms):
1. **Immediately call MediCore Emergency Trauma Helpline: 1066** or **+91-11-2651-5050**.
2. Our ACLS ambulance with cardiac life support can be dispatched immediately.
3. Nearest Emergency Bay: **Max Super Speciality Hospital Saket (Press Enclave Marg)** or **Max Smart Hospital**.

*Disclaimer: This AI assistant cannot diagnose acute medical emergencies. Please seek immediate in-person emergency care.*`;
    } else if (query.includes('doctor') || query.includes('specialist') || query.includes('cardiologist') || query.includes('surgeon')) {
      const matchedDocs = doctors.filter((d) =>
        query.includes(d.fullName.toLowerCase()) ||
        query.includes(d.specialization.toLowerCase()) ||
        query.includes(d.department.name.toLowerCase())
      );

      const docsToList = matchedDocs.length > 0 ? matchedDocs : doctors.slice(0, 4);

      reply = `Here are our recommended senior specialists at MediCore Max Healthcare:

${docsToList
  .map(
    (d) =>
      `• **${d.fullName}** — ${d.specialization} (${d.qualification})\n  📍 *${d.branch.name}* | Consultation Fee: ₹${d.consultationFee}\n  ⭐ ${d.rating} Rating (${d.totalReviews} reviews)`
  )
  .join('\n\n')}

You can book an appointment directly by visiting [/book-appointment](/book-appointment) or exploring [/doctors](/doctors).`;
    } else if (query.includes('appointment') || query.includes('book') || query.includes('timing') || query.includes('slot')) {
      reply = `### How to Book an Appointment at MediCore Max Healthcare:
1. **Choose Hospital & Department**: Select your preferred hospital branch (Saket, Smart Saket, Patparganj, Mohali) and specialty.
2. **Select Doctor & Slot**: Browse top consultants and pick your preferred date and time slot (09:00 AM - 05:00 PM).
3. **Confirm Details**: Enter patient details or your UHID number.
4. **Payment Options**: Pay online via UPI/Razorpay or choose 'Pay at Hospital'.
5. **Instant Confirmation**: Receive your appointment slip with barcode immediately!

👉 [Click here to Book an Online Appointment](/book-appointment)`;
    } else if (query.includes('department') || query.includes('specialt') || query.includes('services')) {
      reply = `### Centers of Excellence at MediCore Max Healthcare:
${departments.map((d) => `• **${d.name}** — ${d.description?.slice(0, 90)}...`).join('\n')}

Visit [/specialties](/specialties) to view detailed clinical teams and advanced diagnostic equipment.`;
    } else if (query.includes('hospital') || query.includes('location') || query.includes('branch') || query.includes('where')) {
      reply = `### MediCore Max Healthcare Branch Network:
${branches.map((b) => `• **${b.name}**\n  📍 ${b.address}\n  📞 Helpline: ${b.phone} | Emergency: ${b.emergencyPhone}`).join('\n\n')}`;
    } else {
      reply = `Hello! I am **MediCore AI**, your hospital navigation assistant. I can assist you with:
- 🩺 Finding specialist doctors by condition or department
- 📅 Guiding you through online appointment booking
- 🏥 Hospital branches, addresses, and 24/7 emergency helplines
- 💊 Understanding pharmacy and lab diagnostic procedures

How may I assist your healthcare journey today?

*(Note: For immediate medical emergencies, please dial our 24/7 hotline **1066**.)*`;
    }

    // Save message to database
    await prisma.aIChatMessage.create({
      data: {
        sessionId,
        role: 'user',
        content: message,
      },
    });

    await prisma.aIChatMessage.create({
      data: {
        sessionId,
        role: 'assistant',
        content: reply,
      },
    });

    return NextResponse.json({ reply });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

