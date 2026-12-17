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

    const laboId = session.user.id;
    const [disponibles, assignees, soumises, publiees] = await Promise.all([
      DemandeAnalyse.countDocuments({ statut: 'emise', laboratoire: null }),
      DemandeAnalyse.countDocuments({ laboratoire: laboId, statut: 'assignee' }),
      DemandeAnalyse.countDocuments({ laboratoire: laboId, statut: 'resultat_soumis' }),
      DemandeAnalyse.countDocuments({ laboratoire: laboId, statut: 'publiee' }),
    ]);

    return NextResponse.json({ stats: { disponibles, assignees, soumises, publiees } });
  } catch (error) {
    console.error('GET laboratoire/stats error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
