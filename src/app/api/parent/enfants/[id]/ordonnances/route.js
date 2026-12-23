import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Ordonnance from '@/models/Ordonnance';

export async function GET(req, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'parent') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const { id } = await params;
    const enfant = await User.findOne({ _id: id, parent: session.user.id, role: 'patient' }).lean();
    if (!enfant) return NextResponse.json({ error: 'Enfant introuvable' }, { status: 404 });

    const ordonnances = await Ordonnance.find({ patient: id })
      .populate({ path: 'expert', select: 'nom prenom email' })
      .populate({ path: 'pharmacie', select: 'nom prenom email' })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ ordonnances });
  } catch (error) {
    console.error('GET parent/enfants/[id]/ordonnances error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
