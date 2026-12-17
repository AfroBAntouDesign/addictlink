import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import DemandeAnalyse from '@/models/DemandeAnalyse';

export async function GET(req, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'expert') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const { id } = await params;
    const demande = await DemandeAnalyse.findOne({ _id: id, expert: session.user.id })
      .populate({ path: 'patient', select: 'nom prenom email' })
      .populate({ path: 'laboratoire', select: 'nom prenom email' })
      .lean();

    if (!demande) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });
    return NextResponse.json({ demande });
  } catch (error) {
    console.error('GET expert/demandes-analyse/[id] error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
