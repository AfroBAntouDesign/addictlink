'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaSpinner, FaUser, FaArrowRight } from 'react-icons/fa';

export default function ParentEnfantsPage() {
  const [enfants, setEnfants] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/parent/enfants')
      .then((r) => r.json())
      .then((d) => { setEnfants(d.enfants || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>;
  if (!enfants) return <div className="p-8 text-rose-600">Erreur de chargement.</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Mes enfants</h1>
        <p className="text-slate-600 mt-1">Cliquez sur un enfant pour voir son dossier</p>
      </div>

      {enfants.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
          Aucun enfant lié à votre compte. Contactez le super administrateur pour lier un enfant.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {enfants.map((e) => (
            <Link
              key={e._id}
              href={`/parent/enfants/${e._id}`}
              className="group bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-5 shadow-sm hover:shadow-md transition flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                  <FaUser className="text-blue-600" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{e.nom} {e.prenom}</p>
                  <p className="text-sm text-slate-600">{e.email}</p>
                </div>
              </div>
              <FaArrowRight className="text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
