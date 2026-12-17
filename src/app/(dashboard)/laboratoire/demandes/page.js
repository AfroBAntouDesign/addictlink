'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaSpinner, FaUser, FaFlask, FaArrowRight } from 'react-icons/fa';

const STATUT_LABELS = {
  emise:            { label: 'Disponible',       cls: 'bg-blue-50 text-blue-700' },
  assignee:         { label: 'En cours',         cls: 'bg-amber-50 text-amber-700' },
  resultat_soumis:  { label: 'Résultat soumis',  cls: 'bg-indigo-50 text-indigo-700' },
  publiee:          { label: 'Publié',           cls: 'bg-emerald-50 text-emerald-700' },
  annulee:          { label: 'Annulée',          cls: 'bg-rose-50 text-rose-700' },
};

function Card({ demande }) {
  const st = STATUT_LABELS[demande.statut] || { label: demande.statut, cls: 'bg-slate-50 text-slate-700' };
  return (
    <Link
      href={`/laboratoire/demandes/${demande._id}`}
      className="block bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 shadow-sm hover:shadow-md transition group"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <FaUser className="text-slate-400 text-sm" />
            <p className="font-semibold text-slate-900 truncate">
              {demande.patient?.nom} {demande.patient?.prenom}
            </p>
            <span className={`ml-2 text-xs font-semibold px-2 py-0.5 rounded-full ${st.cls}`}>{st.label}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <FaFlask className="text-slate-400" />
            <span>{demande.lignes?.map((l) => l.type).join(' · ') || '—'}</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Expert : {demande.expert?.nom} {demande.expert?.prenom}
          </p>
        </div>
        <FaArrowRight className="text-slate-400 group-hover:text-blue-600 mt-1" />
      </div>
    </Link>
  );
}

export default function LaboratoireDemandesPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('disponibles');

  const load = () => {
    setLoading(true);
    fetch('/api/laboratoire/demandes')
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(load, []);

  if (loading) return <div className="p-8 text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>;
  if (!data) return <div className="p-8 text-rose-600">Erreur de chargement.</div>;

  const list = tab === 'disponibles' ? data.disponibles : data.mesDemandes;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Demandes d&apos;analyses</h1>
        <p className="text-slate-600 mt-1">Prenez en charge les demandes et soumettez vos résultats</p>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab('disponibles')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            tab === 'disponibles' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          Disponibles ({data.disponibles.length})
        </button>
        <button
          onClick={() => setTab('mes')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            tab === 'mes' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          Mes demandes ({data.mesDemandes.length})
        </button>
      </div>

      {list.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
          Aucune demande pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.map((d) => <Card key={d._id} demande={d} />)}
        </div>
      )}
    </div>
  );
}
