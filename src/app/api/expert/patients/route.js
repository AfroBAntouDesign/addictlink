import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Consultation from '@/models/Consultation';
import User from '@/models/User';

export async function GET() {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'expert') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const consultations = await Consultation.find({ expert: session.user.id })
      .select('patient')
      .lean();

    const patientIds = [...new Set(consultations.map((c) => c.patient.toString()))];

    const patients = await User.find({ _id: { $in: patientIds } })
      .select('nom prenom email telephone')
      .lean();

    return NextResponse.json({ patients });
  } catch (error) {
    console.error('GET expert/patients error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
