import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function GET() {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'parent') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const enfants = await User.find({ parent: session.user.id, role: 'patient' })
      .select('nom prenom email telephone')
      .lean();

    return NextResponse.json({ enfants });
  } catch (error) {
    console.error('GET parent/enfants error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
