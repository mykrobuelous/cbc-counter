import type { ParsedLabs, PanelDefinition } from '../types/labTypes';
import { numberOf } from './labParser';

/* ===================================================================== */
/* 🧮 CALCULATIONS */

/** Transferrin saturation: Iron / TIBC × 100, to 1 decimal. */
export const calculateTSAT = (labs: ParsedLabs): string | null => {
    const iron = numberOf(labs, 'iron');
    const tibc = numberOf(labs, 'tibc');
    if (iron === undefined || !tibc) return null;

    const tsat = (iron / tibc) * 100;
    return Number.isFinite(tsat) ? tsat.toFixed(1) : null;
};

/* ===================================================================== */
/* 🧪 SPECIAL CHEMISTRY PANEL — glucose, lipids, thyroid, iron, inflammation, cardiac */

export const SPECIAL_CHEMISTRY_PANEL: PanelDefinition = {
    id: 'specialChemistry',
    title: 'Special Chemistry',
    textHeading: null,
    fields: {
        // "r?" also accepts the name when its first letter was cut off when copying
        rbs: /^(r?andombloodsugar|r?andombloodglucose|rbs)$/,
        fbs: /^(glucose,?fbs|fbs|fastingbloodsugar|fastingbloodglucose|fastingglucose)$/,
        ketones: /^(bloodketones|serumketones|betahydroxybutyrate|bhb)$/,
        hba1c: /^(ha?emoglobina1c|hba1c|a1c|glycatedha?emoglobin|glycosylatedha?emoglobin)$/,
        totalChol: /^(totalcholesterol|cholesterol|totchol)$/,
        tag: /^(triglycerides?|tag|trig)$/,
        hdl: /^(hdlcholesterol|hdl-?c?)$/,
        ldl: /^(ldlcholesterol|ldl-?c?)$/,
        vldl: /^(vldlcholesterol|vldl-?c?)$/,
        tsh: /^(tsh(thyroidstimulatinghormone)?|thyroidstimulatinghormone)$/,
        ft4: /^(ft4(freethyroxine)?|freet4|freethyroxine)$/,
        ft3: /^(ft3(freetriiodothyronine)?|freet3|freetriiodothyronine)$/,
        ferritin: /^ferritin/,
        iron: /^(iron|serumiron|fe)$/,
        tibc: /^(tibc|totalironbindingcapacity)$/,
        uibc: /^(uibc|unsaturatedironbindingcapacity)$/,
        retic: /^(reticulocytecount|reticulocytes?|retic)$/,
        crpHs: /^(crphs|hscrp|hs-crp|crp-hs)(quantitative)?$/,
        esr: /^(erythrocytesedimentationrate|esr)$/,
        procal: /^(procalcitonin|procal)$/,
        c3: /^(complementc3|c3)$/,
        c4: /^(complementc4|c4)$/,
        ldh: /^(ldh|lactatedehydrogenase)$/,
        totalCk: /^(ck-?total|totalck|cpk|ck)$/,
        bnp: /^bnp$/,
        tropI: /^(troponini|trop-?i|ctni)(quantitative)?$/,
    },
    output: [
        { kind: 'lab', key: 'rbs', label: 'RBS' },
        { kind: 'lab', key: 'fbs', label: 'FBS' },
        { kind: 'lab', key: 'ketones', label: 'Serum ketones' },
        { kind: 'lab', key: 'hba1c', label: 'HbA1c' },
        { kind: 'lab', key: 'totalChol', label: 'Tot Chol' },
        { kind: 'lab', key: 'tag', label: 'TAG' },
        { kind: 'lab', key: 'hdl', label: 'HDL' },
        { kind: 'lab', key: 'ldl', label: 'LDL' },
        { kind: 'lab', key: 'vldl', label: 'VLDL' },
        { kind: 'lab', key: 'tsh', label: 'TSH' },
        { kind: 'lab', key: 'ft4', label: 'FT4' },
        { kind: 'lab', key: 'ft3', label: 'FT3' },
        { kind: 'lab', key: 'ferritin', label: 'Ferritin' },
        { kind: 'lab', key: 'iron', label: 'Iron' },
        { kind: 'lab', key: 'tibc', label: 'TIBC' },
        { kind: 'calc', key: 'tsat', label: 'TSAT', calculate: calculateTSAT },
        { kind: 'lab', key: 'uibc', label: 'UIBC' },
        { kind: 'lab', key: 'retic', label: 'Retic' },
        { kind: 'lab', key: 'crpHs', label: 'CRP HS' },
        { kind: 'lab', key: 'esr', label: 'ESR' },
        { kind: 'lab', key: 'procal', label: 'Procal' },
        { kind: 'lab', key: 'c3', label: 'C3' },
        { kind: 'lab', key: 'c4', label: 'C4' },
        { kind: 'lab', key: 'ldh', label: 'LDH' },
        { kind: 'lab', key: 'totalCk', label: 'Tot CK' },
        { kind: 'lab', key: 'bnp', label: 'BNP' },
        { kind: 'lab', key: 'tropI', label: 'Trop I' },
    ],
};
