'use client';

import { useEffect, useState } from 'react';
import { FaSpinner, FaFlask, FaUserMd, FaExternalLinkAlt, FaCalendarAlt } from 'react-icons/fa';

export default function PatientAnalysesPage() {
  const [analyses, setAnalyses] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/patient/analyses')
      .then((r) => r.json())
      .then((d) => { setAnalyses(d.analyses || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>;
  if (!analyses) return <div className="p-8 text-rose-600">Erreur de chargement.</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Mes analyses</h1>
        <p className="text-slate-600 mt-1">
          Résultats publiés par votre spécialiste
        </p>
      </div>

      {analyses.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
          Aucune analyse publiée pour le moment.
        </div>
      ) : (
        <div className="space-y-4 max-w-3xl">
          {analyses.map((a) => (
            <div key={a._id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-2">
                  <FaFlask className="text-blue-600" />
                  <p className="font-semibold text-slate-900">
                    {a.lignes?.map((l) => l.type).join(' · ') || 'Analyses'}
                  </p>
                </div>
                {a.datePublication && (
                  <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                    <FaCalendarAlt /> {new Date(a.datePublication).toLocaleDateString('fr-FR')}
                  </span>
                )}
              </div>

              {a.expert && (
                <p className="text-sm text-slate-600 mb-2 inline-flex items-center gap-2">
                  <FaUserMd className="text-slate-400" />
                  Publié par Dr {a.expert.nom} {a.expert.prenom}
                </p>
              )}

              {a.noteExpert && (
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mt-3">
                  <p className="text-xs uppercase tracking-wider text-blue-700 font-semibold mb-1">
                    Note de votre spécialiste
                  </p>
                  <p className="text-sm text-slate-800 whitespace-pre-line">{a.noteExpert}</p>
                </div>
              )}

              {a.resultat?.fichierUrl && (
                <a
                  href={a.resultat.fichierUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition text-sm"
                >
                  <FaExternalLinkAlt /> Voir le résultat
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
