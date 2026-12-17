import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import DemandeAnalyse from '@/models/DemandeAnalyse';

export async function GET(req, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'laboratoire') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const { id } = await params;
    const demande = await DemandeAnalyse.findById(id)
      .populate({ path: 'patient', select: 'nom prenom email telephone' })
      .populate({ path: 'expert',  select: 'nom prenom email' })
      .lean();

    if (!demande) return NextResponse.json({ error: 'Introuvable' }, { status: 404 });

    const isOwner = String(demande.laboratoire) === String(session.user.id);
    const isAvailable = demande.statut === 'emise' && !demande.laboratoire;
    if (!isOwner && !isAvailable) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    return NextResponse.json({ demande });
  } catch (error) {
    console.error('GET laboratoire/demandes/[id] error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'laboratoire') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const { id } = await params;
    const body = await req.json();
    if (body.action !== 'accepter') {
      return NextResponse.json({ error: 'Action invalide' }, { status: 400 });
    }

    const demande = await DemandeAnalyse.findOneAndUpdate(
      { _id: id, statut: 'emise', laboratoire: null },
      { $set: { laboratoire: session.user.id, statut: 'assignee' } },
      { new: true }
    );

    if (!demande) {
      return NextResponse.json(
        { error: 'Demande introuvable ou déjà prise en charge' },
        { status: 409 }
      );
    }

    return NextResponse.json({ demande });
  } catch (error) {
    console.error('PATCH laboratoire/demandes/[id] error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
