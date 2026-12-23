'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  FaSpinner, FaArrowLeft, FaFlask, FaPrescriptionBottleAlt,
  FaUserMd, FaCalendarAlt, FaExternalLinkAlt,
} from 'react-icons/fa';

export default function ParentEnfantDetailPage() {
  const params = useParams();
  const id = params?.id;

  const [tab, setTab] = useState('analyses');
  const [data, setData] = useState({ analyses: null, ordonnances: null, consultations: null });
  const [loading, setLoading] = useState({ analyses: true, ordonnances: true, consultations: true });

  useEffect(() => {
    if (!id) return;
    ['analyses', 'ordonnances', 'consultations'].forEach((k) => {
      fetch(`/api/parent/enfants/${id}/${k}`)
        .then((r) => r.json())
        .then((d) => {
          setData((prev) => ({ ...prev, [k]: d[k] || [] }));
          setLoading((prev) => ({ ...prev, [k]: false }));
        })
        .catch(() => setLoading((prev) => ({ ...prev, [k]: false })));
    });
  }, [id]);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <Link href="/parent/enfants" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 mb-4">
        <FaArrowLeft /> Retour
      </Link>

      <div className="flex gap-2 mb-6">
        {[
          { k: 'analyses',      label: 'Analyses',      icon: FaFlask },
          { k: 'ordonnances',   label: 'Ordonnances',   icon: FaPrescriptionBottleAlt },
          { k: 'consultations', label: 'Consultations', icon: FaCalendarAlt },
        ].map(({ k, label, icon: Icon }) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition inline-flex items-center gap-2 ${
              tab === k ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Icon /> {label}
          </button>
        ))}
      </div>

      {/* Analyses */}
      {tab === 'analyses' && (
        loading.analyses ? <div className="text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div> :
        (data.analyses?.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
            Aucune analyse publiée pour le moment.
          </div>
        ) : (
          <div className="space-y-4 max-w-3xl">
            {data.analyses.map((a) => (
              <div key={a._id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-2">
                    <FaFlask className="text-blue-600" />
                    <p className="font-semibold text-slate-900">
                      {a.lignes?.map((l) => l.type).join(' · ') || 'Analyses'}
                    </p>
                  </div>
                  {a.datePublication && (
                    <span className="text-xs text-slate-500">{new Date(a.datePublication).toLocaleDateString('fr-FR')}</span>
                  )}
                </div>
                {a.expert && (
                  <p className="text-sm text-slate-600 mb-2 inline-flex items-center gap-2">
                    <FaUserMd className="text-slate-400" />
                    Dr {a.expert.nom} {a.expert.prenom}
                  </p>
                )}
                {a.noteExpert && (
                  <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mt-3">
                    <p className="text-xs uppercase tracking-wider text-blue-700 font-semibold mb-1">Note du spécialiste</p>
                    <p className="text-sm text-slate-800 whitespace-pre-line">{a.noteExpert}</p>
                  </div>
                )}
                {a.resultat?.fichierUrl && (
                  <a href={a.resultat.fichierUrl} target="_blank" rel="noopener noreferrer"
                     className="mt-4 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition text-sm">
                    <FaExternalLinkAlt /> Voir le résultat
                  </a>
                )}
              </div>
            ))}
          </div>
        ))
      )}

      {/* Ordonnances */}
      {tab === 'ordonnances' && (
        loading.ordonnances ? <div className="text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div> :
        (data.ordonnances?.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
            Aucune ordonnance.
          </div>
        ) : (
          <div className="space-y-4 max-w-3xl">
            {data.ordonnances.map((o) => (
              <div key={o._id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-2">
                    <FaPrescriptionBottleAlt className="text-emerald-600" />
                    <p className="font-semibold text-slate-900">Ordonnance</p>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">{o.statut}</span>
                  </div>
                  <span className="text-xs text-slate-500">{new Date(o.createdAt).toLocaleDateString('fr-FR')}</span>
                </div>
                {o.expert && (
                  <p className="text-sm text-slate-600 mb-3 inline-flex items-center gap-2">
                    <FaUserMd className="text-slate-400" />
                    Dr {o.expert.nom} {o.expert.prenom}
                  </p>
                )}
                {o.lignes?.length > 0 && (
                  <ul className="space-y-1 text-sm">
                    {o.lignes.map((l, i) => (
                      <li key={i} className="text-slate-700">
                        <strong>{l.medicament}</strong> — {l.dosage}, {l.duree}
                        {l.instructions && <span className="text-slate-500"> · {l.instructions}</span>}
                      </li>
                    ))}
                  </ul>
                )}
                {o.notes && <p className="text-sm text-slate-600 mt-3">{o.notes}</p>}
              </div>
            ))}
          </div>
        ))
      )}

      {/* Consultations */}
      {tab === 'consultations' && (
        loading.consultations ? <div className="text-slate-500"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div> :
        (data.consultations?.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500">
            Aucune consultation.
          </div>
        ) : (
          <div className="space-y-3 max-w-3xl">
            {data.consultations.map((c) => (
              <div key={c._id} className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {c.motif || c.type || 'Consultation'}
                    </p>
                    {c.expert && (
                      <p className="text-sm text-slate-600 mt-1 inline-flex items-center gap-2">
                        <FaUserMd className="text-slate-400" />
                        Dr {c.expert.nom} {c.expert.prenom}
                      </p>
                    )}
                    {c.statut && (
                      <span className="inline-block mt-2 text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {c.statut}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-500">
                    {new Date(c.date || c.createdAt).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                {c.notes && <p className="text-sm text-slate-600 mt-2">{c.notes}</p>}
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
}
