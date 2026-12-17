'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { FaSpinner, FaArrowLeft, FaFlask, FaCheck, FaExternalLinkAlt, FaPaperPlane } from 'react-icons/fa';

const STATUT_LABELS = {
  emise:           { label: 'Émise',          cls: 'bg-slate-100 text-slate-700' },
  assignee:        { label: 'En cours',       cls: 'bg-amber-50 text-amber-700' },
  resultat_soumis: { label: 'Résultat prêt',  cls: 'bg-indigo-50 text-indigo-700' },
  publiee:         { label: 'Publié',         cls: 'bg-emerald-50 text-emerald-700' },
  annulee:         { label: 'Annulée',        cls: 'bg-rose-50 text-rose-700' },
};

export default function ExpertDemandeAnalyseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;

  const [demande, setDemande] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [noteExpert, setNoteExpert] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    fetch(`/api/expert/demandes-analyse/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else {
          setDemande(d.demande);
          setNoteExpert(d.demande.noteExpert || '');
        }
        setLoading(false);
      })
      .catch(() => { setError('Erreur'); setLoading(false); });
  };

  useEffect(() => { if (id) load(); }, [id]);

  const publier = async () => {
    setBusy(true);
    setError('');
    const r = await fetch(`/api/expert/demandes-analyse/${id}/publier`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ noteExpert }),
    });
    const d = await r.json();
    setBusy(false);
    if (d.error) return setError(d.error);
    router.refresh();
    load();
  };

  if (loading) return <div className="p-8 text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>;
  if (error && !demande) return <div className="p-8 text-rose-600">{error}</div>;
  if (!demande) return null;

  const st = STATUT_LABELS[demande.statut] || { label: demande.statut, cls: 'bg-slate-100 text-slate-700' };
  const canPublish = demande.statut === 'resultat_soumis';

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <Link href="/expert/demandes-analyse" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 mb-4">
        <FaArrowLeft /> Retour
      </Link>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <FaFlask className="text-blue-600" /> Demande d&apos;analyses
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Patient : <span className="font-semibold">{demande.patient?.nom} {demande.patient?.prenom}</span>
            </p>
            {demande.laboratoire && (
              <p className="text-sm text-slate-600">
                Laboratoire : <span className="font-semibold">{demande.laboratoire.nom} {demande.laboratoire.prenom}</span>
              </p>
            )}
          </div>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${st.cls}`}>{st.label}</span>
        </div>

        <div className="mb-4">
          <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-2">Analyses demandées</p>
          <ul className="space-y-2">
            {demande.lignes?.map((l, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <FaCheck className="text-emerald-500 mt-1 shrink-0" />
                <div>
                  <p className="font-medium text-slate-900">{l.type}</p>
                  {l.description && <p className="text-slate-600">{l.description}</p>}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {demande.notes && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-xs uppercase tracking-wider text-amber-700 font-semibold mb-1">Vos notes</p>
            <p className="text-sm text-slate-700">{demande.notes}</p>
          </div>
        )}
      </div>

      {demande.resultat && (demande.resultat.fichierUrl || demande.resultat.noteLabo) && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Résultat du laboratoire</h2>
          {demande.resultat.noteLabo && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-4">
              <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-1">Note du laboratoire</p>
              <p className="text-sm text-slate-700">{demande.resultat.noteLabo}</p>
            </div>
          )}
          {demande.resultat.fichierUrl && (
            <a
              href={demande.resultat.fichierUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              <FaExternalLinkAlt /> Ouvrir le fichier de résultat
            </a>
          )}
          {demande.resultat.dateResultat && (
            <p className="text-xs text-slate-500 mt-3">
              Déposé le {new Date(demande.resultat.dateResultat).toLocaleString('fr-FR')}
            </p>
          )}
        </div>
      )}

      {canPublish && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Publier au patient</h2>
          <label className="block text-sm font-medium text-slate-700 mb-2">Note de synthèse pour le patient</label>
          <textarea
            value={noteExpert}
            onChange={(e) => setNoteExpert(e.target.value)}
            rows={4}
            placeholder="Expliquez les résultats au patient…"
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mb-4"
          />
          {error && <p className="text-sm text-rose-600 mb-3">{error}</p>}
          <button
            onClick={publier}
            disabled={busy}
            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold px-6 py-3 rounded-lg transition inline-flex items-center gap-2"
          >
            <FaPaperPlane /> {busy ? 'Publication…' : 'Publier au patient'}
          </button>
        </div>
      )}

      {demande.statut === 'publiee' && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-emerald-800">
          <p className="font-semibold">Résultat publié au patient ✓</p>
          {demande.noteExpert && (
            <p className="text-sm mt-2"><strong>Note publiée :</strong> {demande.noteExpert}</p>
          )}
        </div>
      )}
    </div>
  );
}
