'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { FaSpinner, FaArrowLeft, FaUser, FaFlask, FaCheck, FaUpload } from 'react-icons/fa';

const STATUT_LABELS = {
  emise:           { label: 'Disponible',      cls: 'bg-blue-50 text-blue-700' },
  assignee:        { label: 'En cours',        cls: 'bg-amber-50 text-amber-700' },
  resultat_soumis: { label: 'Résultat soumis', cls: 'bg-indigo-50 text-indigo-700' },
  publiee:         { label: 'Publié',          cls: 'bg-emerald-50 text-emerald-700' },
  annulee:         { label: 'Annulée',         cls: 'bg-rose-50 text-rose-700' },
};

export default function LaboratoireDemandeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;

  const [demande, setDemande] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [fichierUrl, setFichierUrl] = useState('');
  const [noteLabo, setNoteLabo] = useState('');
  const [uploading, setUploading] = useState(false);

  const load = () => {
    setLoading(true);
    fetch(`/api/laboratoire/demandes/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setDemande(d.demande);
        setLoading(false);
      })
      .catch(() => { setError('Erreur de chargement'); setLoading(false); });
  };

  useEffect(() => { if (id) load(); }, [id]);

  const accepter = async () => {
    setBusy(true);
    const r = await fetch(`/api/laboratoire/demandes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'accepter' }),
    });
    const d = await r.json();
    setBusy(false);
    if (d.error) return setError(d.error);
    router.refresh();
    load();
  };

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    const fd = new FormData();
    fd.append('file', file);
    const r = await fetch('/api/upload', { method: 'POST', body: fd });
    const d = await r.json();
    setUploading(false);
    if (d.error) return setError(d.error);
    setFichierUrl(d.url);
  };

  const soumettre = async () => {
    if (!fichierUrl && !noteLabo) {
      return setError('Ajoutez un fichier ou une note.');
    }
    setBusy(true);
    setError('');
    const r = await fetch(`/api/laboratoire/demandes/${id}/resultat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fichierUrl, noteLabo }),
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

  const st = STATUT_LABELS[demande.statut] || { label: demande.statut, cls: 'bg-slate-50 text-slate-700' };
  const laboId = typeof demande.laboratoire === 'object' ? demande.laboratoire?._id : demande.laboratoire;
  const canAccept = demande.statut === 'emise' && !demande.laboratoire;
  const canSubmit = demande.statut === 'assignee';

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <Link href="/laboratoire/demandes" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 mb-4">
        <FaArrowLeft /> Retour aux demandes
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
            <p className="text-sm text-slate-600">
              Expert prescripteur : <span className="font-semibold">{demande.expert?.nom} {demande.expert?.prenom}</span>
            </p>
            {demande.laboratoire && (
              <p className="text-sm text-slate-600 mt-1">
                Laboratoire : <span className="font-semibold">{demande.laboratoire?.nom} {demande.laboratoire?.prenom}</span>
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
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
            <p className="text-xs uppercase tracking-wider text-amber-700 font-semibold mb-1">Notes de l&apos;expert</p>
            <p className="text-sm text-slate-700">{demande.notes}</p>
          </div>
        )}

        {canAccept && (
          <button
            onClick={accepter}
            disabled={busy}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            {busy ? 'Prise en charge…' : 'Prendre en charge cette demande'}
          </button>
        )}
      </div>

      {canSubmit && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Soumettre le résultat</h2>

          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">Fichier (PDF, image…)</label>
            <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-blue-400 rounded-lg p-4 cursor-pointer text-slate-600 hover:text-blue-600 transition">
              <FaUpload />
              <span>{uploading ? 'Téléversement…' : fichierUrl ? 'Fichier prêt ✓' : 'Choisir un fichier'}</span>
              <input type="file" accept=".pdf,image/*" onChange={upload} className="hidden" />
            </label>
            {fichierUrl && (
              <p className="text-xs text-emerald-600 mt-2 break-all">{fichierUrl}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">Note du laboratoire</label>
            <textarea
              value={noteLabo}
              onChange={(e) => setNoteLabo(e.target.value)}
              rows={4}
              placeholder="Commentaire technique sur les résultats…"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {error && <p className="text-sm text-rose-600 mb-3">{error}</p>}

          <button
            onClick={soumettre}
            disabled={busy || uploading}
            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            {busy ? 'Envoi…' : 'Soumettre le résultat à l\u2019expert'}
          </button>
        </div>
      )}

      {demande.statut === 'resultat_soumis' && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-6 text-indigo-800">
          <p className="font-semibold">Résultat soumis ✓</p>
          <p className="text-sm mt-1">En attente de publication par l&apos;expert au patient.</p>
        </div>
      )}

      {demande.statut === 'publiee' && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-emerald-800">
          <p className="font-semibold">Résultat publié au patient ✓</p>
          {demande.noteExpert && (
            <p className="text-sm mt-2"><strong>Note expert :</strong> {demande.noteExpert}</p>
          )}
        </div>
      )}
    </div>
  );
}
