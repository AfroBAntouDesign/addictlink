import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import DemandeAnalyse from '@/models/DemandeAnalyse';

export async function GET() {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'expert') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const demandes = await DemandeAnalyse.find({ expert: session.user.id })
      .populate({ path: 'patient', select: 'nom prenom email' })
      .populate({ path: 'laboratoire', select: 'nom prenom email' })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ demandes });
  } catch (error) {
    console.error('GET expert/demandes-analyse error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'expert') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const body = await req.json();
    const { patient, consultation = null, lignes = [], notes = '' } = body;

    if (!patient) return NextResponse.json({ error: 'Patient requis' }, { status: 400 });
    if (!Array.isArray(lignes) || lignes.length === 0) {
      return NextResponse.json({ error: 'Au moins une analyse requise' }, { status: 400 });
    }
    const cleanLignes = lignes
      .map((l) => ({ type: (l.type || '').trim(), description: (l.description || '').trim() }))
      .filter((l) => l.type);
    if (cleanLignes.length === 0) {
      return NextResponse.json({ error: 'Lignes invalides' }, { status: 400 });
    }

    const demande = await DemandeAnalyse.create({
      patient, expert: session.user.id, consultation, lignes: cleanLignes, notes,
    });
    return NextResponse.json({ demande }, { status: 201 });
  } catch (error) {
    console.error('POST expert/demandes-analyse error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
