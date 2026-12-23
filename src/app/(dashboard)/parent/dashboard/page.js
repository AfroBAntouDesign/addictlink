'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaSpinner, FaUsers, FaFlask, FaPrescriptionBottleAlt, FaChevronRight } from 'react-icons/fa';

export default function ParentDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/parent/stats')
      .then((r) => r.json())
      .then((d) => { setStats(d.stats); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>;
  if (!stats) return <div className="p-8 text-rose-600">Erreur de chargement.</div>;

  const kpis = [
    { label: 'Enfants suivis',       value: stats.enfants,           icon: FaUsers,               color: 'from-blue-500 to-blue-600' },
    { label: 'Analyses publiées',    value: stats.analysesPubliees,  icon: FaFlask,               color: 'from-indigo-500 to-indigo-600' },
    { label: 'Ordonnances',          value: stats.ordonnances,       icon: FaPrescriptionBottleAlt, color: 'from-emerald-500 to-emerald-600' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Tableau de bord parent</h1>
        <p className="text-slate-600 mt-1">Suivez le parcours de vos enfants</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className={`rounded-xl p-5 bg-gradient-to-br ${k.color} text-white shadow-sm`}>
              <Icon className="text-2xl opacity-90 mb-3" />
              <p className="text-3xl font-bold">{k.value}</p>
              <p className="text-sm font-medium mt-1">{k.label}</p>
            </div>
          );
        })}
      </div>

      <Link
        href="/parent/enfants"
        className="group bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 shadow-sm hover:shadow-md transition flex items-center justify-between max-w-xl"
      >
        <div>
          <p className="font-semibold text-slate-900">Voir mes enfants</p>
          <p className="text-sm text-slate-600 mt-1">Évolution, analyses, ordonnances</p>
        </div>
        <FaChevronRight className="text-slate-400 group-hover:translate-x-1 group-hover:text-blue-600 transition" />
      </Link>
    </div>
  );
}
