'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FaSpinner, FaFlask, FaClipboardList, FaCheckCircle, FaHourglassHalf, FaChevronRight,
} from 'react-icons/fa';

export default function LaboratoireDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/laboratoire/stats')
      .then((r) => r.json())
      .then((d) => { setStats(d.stats); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>;
  if (!stats) return <div className="p-8 text-rose-600">Erreur de chargement.</div>;

  const kpis = [
    { label: 'Demandes disponibles', value: stats.disponibles, icon: FaClipboardList, color: 'from-blue-500 to-blue-600' },
    { label: 'En cours',             value: stats.assignees,   icon: FaHourglassHalf, color: 'from-amber-500 to-amber-600' },
    { label: 'Résultats soumis',     value: stats.soumises,    icon: FaFlask,         color: 'from-indigo-500 to-indigo-600' },
    { label: 'Publiés au patient',   value: stats.publiees,    icon: FaCheckCircle,   color: 'from-emerald-500 to-emerald-600' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Tableau de bord laboratoire</h1>
        <p className="text-slate-600 mt-1">Vue d&apos;ensemble de votre activité</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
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
        href="/laboratoire/demandes"
        className="group bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 shadow-sm hover:shadow-md transition flex items-center justify-between max-w-xl"
      >
        <div>
          <p className="font-semibold text-slate-900">Voir les demandes d&apos;analyses</p>
          <p className="text-sm text-slate-600 mt-1">Disponibles et assignées</p>
        </div>
        <FaChevronRight className="text-slate-400 group-hover:translate-x-1 group-hover:text-blue-600 transition" />
      </Link>
    </div>
  );
}
