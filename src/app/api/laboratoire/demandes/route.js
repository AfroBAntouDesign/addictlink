import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import DemandeAnalyse from '@/models/DemandeAnalyse';

export async function GET() {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'laboratoire') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const populate = [
      { path: 'patient', select: 'nom prenom email telephone' },
      { path: 'expert',  select: 'nom prenom email' },
    ];

    const [disponibles, mesDemandes] = await Promise.all([
      DemandeAnalyse.find({ statut: 'emise', laboratoire: null })
        .populate(populate).sort({ createdAt: -1 }).lean(),
      DemandeAnalyse.find({ laboratoire: session.user.id })
        .populate(populate).sort({ createdAt: -1 }).lean(),
    ]);

    return NextResponse.json({ disponibles, mesDemandes });
  } catch (error) {
    console.error('GET laboratoire/demandes error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
