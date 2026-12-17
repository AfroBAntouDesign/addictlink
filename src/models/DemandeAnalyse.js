import mongoose from 'mongoose';

const STATUTS = [
  'emise',
  'assignee',
  'resultat_soumis',
  'publiee',
  'annulee',
];

const LigneAnalyseSchema = new mongoose.Schema(
  {
    type:        { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const ResultatSchema = new mongoose.Schema(
  {
    fichierUrl:   { type: String, default: '' },
    noteLabo:     { type: String, default: '' },
    dateResultat: { type: Date, default: null },
  },
  { _id: false }
);

const DemandeAnalyseSchema = new mongoose.Schema(
  {
    consultation: { type: mongoose.Schema.Types.ObjectId, ref: 'Consultation', default: null, index: true },
    patient:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    expert:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    laboratoire:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },

    lignes:       { type: [LigneAnalyseSchema], default: [] },
    statut:       { type: String, enum: STATUTS, default: 'emise', index: true },

    resultat:     { type: ResultatSchema, default: () => ({}) },

    noteExpert:      { type: String, default: '', maxlength: 2000 },
    visiblePatient:  { type: Boolean, default: false },
    datePublication: { type: Date, default: null },

    notes:        { type: String, default: '', maxlength: 1000 },
  },
  { timestamps: true }
);

const DemandeAnalyse =
  mongoose.models.DemandeAnalyse ||
  mongoose.model('DemandeAnalyse', DemandeAnalyseSchema);

export default DemandeAnalyse;
export { STATUTS as DEMANDE_ANALYSE_STATUTS };
