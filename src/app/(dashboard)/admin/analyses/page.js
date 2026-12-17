'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaSpinner, FaUser, FaFlask, FaUserMd, FaFlask as FaLab, FaExternalLinkAlt } from 'react-icons/fa';

const STATUT_LABELS = {
  emise:           { label: 'Émise',          cls: 'bg-slate-100 text-slate-700' },
  assignee:        { label: 'En cours',       cls: 'bg-amber-50 text-amber-700' },
  resultat_soumis: { label: 'Résultat prêt',  cls: 'bg-indigo-50 text-indigo-700' },
  publiee:         { label: 'Publié',         cls: 'bg-emerald-50 text-emerald-700' },
  annulee:         { label: 'Annulée',        cls: 'bg-rose-50 text-rose-700' },
};

export default function AdminAnalysesPage() {
  const [analyses, setAnalyses] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/analyses')
      .then((r) => r.json())
      .then((d) => { setAnalyses(d.analyses || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>;
  if (!analyses) return <div className="p-8 text-rose-600">Erreur de chargement.</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Analyses</h1>
        <p className="text-slate-600 mt-1">Vue d&apos;ensemble — supervision</p>
      </div>

      {analyses.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
          Aucune analyse pour le moment.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-slate-700">Patient</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-700">Expert</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-700">Laboratoire</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-700">Analyses</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-700">Statut</th>
                <th className="text-right px-4 py-3 font-semibold text-slate-700">Résultat</th>
              </tr>
            </thead>
            <tbody>
              {analyses.map((a) => {
                const st = STATUT_LABELS[a.statut] || { label: a.statut, cls: 'bg-slate-100 text-slate-700' };
                return (
                  <tr key={a._id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FaUser className="text-slate-400" />
                        <span className="font-medium text-slate-900">{a.patient?.nom} {a.patient?.prenom}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <div className="flex items-center gap-2">
                        <FaUserMd className="text-slate-400" />
                        {a.expert?.nom} {a.expert?.prenom}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {a.laboratoire ? (
                        <div className="flex items-center gap-2">
                          <FaLab className="text-slate-400" />
                          {a.laboratoire.nom} {a.laboratoire.prenom}
                        </div>
                      ) : <span className="text-slate-400">—</span>}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <span className="inline-flex items-center gap-2">
                        <FaFlask className="text-slate-400" />
                        {a.lignes?.map((l) => l.type).join(' · ') || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${st.cls}`}>{st.label}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {a.resultat?.fichierUrl ? (
                        <a
                          href={a.resultat.fichierUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          <FaExternalLinkAlt /> Ouvrir
                        </a>
                      ) : <span className="text-slate-400 text-sm">—</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
