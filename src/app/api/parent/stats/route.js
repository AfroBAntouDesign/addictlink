import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import DemandeAnalyse from '@/models/DemandeAnalyse';
import Ordonnance from '@/models/Ordonnance';

export async function GET() {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'parent') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const enfants = await User.find({ parent: session.user.id, role: 'patient' })
      .select('_id')
      .lean();
    const enfantIds = enfants.map((e) => e._id);

    const [analysesPubliees, ordonnances] = await Promise.all([
      DemandeAnalyse.countDocuments({ patient: { $in: enfantIds }, visiblePatient: true }),
      Ordonnance.countDocuments({ patient: { $in: enfantIds } }),
    ]);

    return NextResponse.json({
      stats: {
        enfants: enfantIds.length,
        analysesPubliees,
        ordonnances,
      },
    });
  } catch (error) {
    console.error('GET parent/stats error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
