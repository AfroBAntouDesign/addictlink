import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import DemandeAnalyse from '@/models/DemandeAnalyse';

export async function POST(req, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'expert') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const { id } = await params;
    const body = await req.json();
    const { noteExpert = '' } = body;

    const demande = await DemandeAnalyse.findOneAndUpdate(
      { _id: id, expert: session.user.id, statut: 'resultat_soumis' },
      {
        $set: {
          noteExpert,
          visiblePatient: true,
          datePublication: new Date(),
          statut: 'publiee',
        },
      },
      { new: true }
    );

    if (!demande) {
      return NextResponse.json({ error: 'Demande introuvable ou statut incompatible' }, { status: 409 });
    }
    return NextResponse.json({ demande });
  } catch (error) {
    console.error('POST expert/demandes-analyse/[id]/publier error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
