'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaSpinner, FaPlus, FaUser, FaFlask, FaArrowRight } from 'react-icons/fa';

const STATUT_LABELS = {
  emise:           { label: 'Émise',           cls: 'bg-slate-100 text-slate-700' },
  assignee:        { label: 'En cours',        cls: 'bg-amber-50 text-amber-700' },
  resultat_soumis: { label: 'Résultat prêt',   cls: 'bg-indigo-50 text-indigo-700' },
  publiee:         { label: 'Publié',          cls: 'bg-emerald-50 text-emerald-700' },
  annulee:         { label: 'Annulée',         cls: 'bg-rose-50 text-rose-700' },
};

export default function ExpertDemandesAnalysePage() {
  const [demandes, setDemandes] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/expert/demandes-analyse')
      .then((r) => r.json())
      .then((d) => { setDemandes(d.demandes || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>;
  if (!demandes) return <div className="p-8 text-rose-600">Erreur de chargement.</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Demandes d&apos;analyses</h1>
          <p className="text-slate-600 mt-1">Suivez les analyses prescrites à vos patients</p>
        </div>
        <Link
          href="/expert/demandes-analyse/nouvelle"
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2.5 rounded-lg transition inline-flex items-center gap-2"
        >
          <FaPlus /> Nouvelle demande
        </Link>
      </div>

      {demandes.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
          Aucune demande pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {demandes.map((d) => {
            const st = STATUT_LABELS[d.statut] || { label: d.statut, cls: 'bg-slate-100 text-slate-700' };
            return (
              <Link
                key={d._id}
                href={`/expert/demandes-analyse/${d._id}`}
                className="block bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 shadow-sm hover:shadow-md transition group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <FaUser className="text-slate-400 text-sm" />
                      <p className="font-semibold text-slate-900 truncate">
                        {d.patient?.nom} {d.patient?.prenom}
                      </p>
                      <span className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded-full ${st.cls}`}>{st.label}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <FaFlask className="text-slate-400" />
                      <span>{d.lignes?.map((l) => l.type).join(' · ') || '—'}</span>
                    </div>
                    {d.laboratoire && (
                      <p className="text-xs text-slate-500 mt-2">
                        Laboratoire : {d.laboratoire.nom} {d.laboratoire.prenom}
                      </p>
                    )}
                  </div>
                  <FaArrowRight className="text-slate-400 group-hover:text-blue-600 mt-1" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
