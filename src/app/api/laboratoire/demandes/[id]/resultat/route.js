import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import DemandeAnalyse from '@/models/DemandeAnalyse';

export async function POST(req, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'laboratoire') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const { id } = await params;
    const body = await req.json();
    const { fichierUrl = '', noteLabo = '' } = body;

    if (!fichierUrl && !noteLabo) {
      return NextResponse.json({ error: 'Fournir au moins un fichier ou une note' }, { status: 400 });
    }

    const demande = await DemandeAnalyse.findOneAndUpdate(
      { _id: id, laboratoire: session.user.id, statut: 'assignee' },
      {
        $set: {
          'resultat.fichierUrl': fichierUrl,
          'resultat.noteLabo': noteLabo,
          'resultat.dateResultat': new Date(),
          statut: 'resultat_soumis',
        },
      },
      { new: true }
    );

    if (!demande) {
      return NextResponse.json({ error: 'Demande introuvable ou statut incompatible' }, { status: 409 });
    }

    return NextResponse.json({ demande });
  } catch (error) {
    console.error('POST laboratoire/demandes/[id]/resultat error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
