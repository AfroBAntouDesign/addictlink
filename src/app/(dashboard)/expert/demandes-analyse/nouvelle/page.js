'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FaSpinner, FaArrowLeft, FaPlus, FaTrash } from 'react-icons/fa';

export default function NouvelleDemandeAnalysePage() {
  const router = useRouter();
  const [patients, setPatients] = useState([]);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [patient, setPatient] = useState('');
  const [lignes, setLignes] = useState([{ type: '', description: '' }]);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/experts')
      .then((r) => r.json())
      .then(() => fetch('/api/expert/patients'))
      .then((r) => r.json())
      .then((d) => {
        setPatients(Array.isArray(d?.patients) ? d.patients : Array.isArray(d) ? d : []);
        setLoadingPatients(false);
      })
      .catch(() => setLoadingPatients(false));
  }, []);

  const addLigne = () => setLignes((l) => [...l, { type: '', description: '' }]);
  const removeLigne = (i) => setLignes((l) => l.filter((_, idx) => idx !== i));
  const updateLigne = (i, field, value) => setLignes((l) =>
    l.map((row, idx) => idx === i ? { ...row, [field]: value } : row)
  );

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!patient) return setError('Sélectionnez un patient.');
    const clean = lignes.filter((l) => l.type.trim());
    if (clean.length === 0) return setError('Ajoutez au moins une analyse.');

    setBusy(true);
    const r = await fetch('/api/expert/demandes-analyse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patient, lignes: clean, notes }),
    });
    const d = await r.json();
    setBusy(false);
    if (d.error) return setError(d.error);
    router.push(`/expert/demandes-analyse/${d.demande._id}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <Link href="/expert/demandes-analyse" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 mb-4">
        <FaArrowLeft /> Retour
      </Link>

      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Nouvelle demande d&apos;analyses</h1>

        <form onSubmit={submit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">Patient</label>
            {loadingPatients ? (
              <p className="text-sm text-slate-500"><FaSpinner className="animate-spin inline mr-1" /> Chargement…</p>
            ) : (
              <select
                value={patient}
                onChange={(e) => setPatient(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">— Sélectionner —</option>
                {patients.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.nom} {p.prenom} — {p.email}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-slate-700">Analyses demandées</label>
              <button
                type="button"
                onClick={addLigne}
                className="text-sm text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
              >
                <FaPlus /> Ajouter
              </button>
            </div>
            <div className="space-y-2">
              {lignes.map((l, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type (ex: Bilan sanguin)"
                    value={l.type}
                    onChange={(e) => updateLigne(i, 'type', e.target.value)}
                    className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Description (optionnel)"
                    value={l.description}
                    onChange={(e) => updateLigne(i, 'description', e.target.value)}
                    className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {lignes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLigne(i)}
                      className="px-3 text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      aria-label="Supprimer"
                    >
                      <FaTrash />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-2">Notes (optionnel)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {error && <p className="text-sm text-rose-600 mb-3">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            {busy ? 'Envoi…' : 'Créer la demande'}
          </button>
        </form>
      </div>
    </div>
  );
}
