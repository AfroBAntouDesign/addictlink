import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import DemandeAnalyse from '@/models/DemandeAnalyse';

export async function GET(req, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'parent') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const { id } = await params;

    // verify this child belongs to this parent
    const enfant = await User.findOne({ _id: id, parent: session.user.id, role: 'patient' }).lean();
    if (!enfant) return NextResponse.json({ error: 'Enfant introuvable' }, { status: 404 });

    const analyses = await DemandeAnalyse.find({ patient: id, visiblePatient: true })
      .populate({ path: 'expert', select: 'nom prenom email' })
      .populate({ path: 'laboratoire', select: 'nom prenom email' })
      .sort({ datePublication: -1 })
      .lean();

    return NextResponse.json({ analyses });
  } catch (error) {
    console.error('GET parent/enfants/[id]/analyses error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
