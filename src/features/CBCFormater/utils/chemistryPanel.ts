import type { CalcContext, ParsedLabs, PanelDefinition } from '../types/labTypes';
import { numberOf } from './labParser';

/* ===================================================================== */
/* 🧮 CALCULATIONS
 * Each returns `null` when an input is missing or the result isn't a finite number,
 * so nothing is ever shown for values that can't be calculated.
 */

const finite = (value: number, decimals: number): string | null =>
    Number.isFinite(value) ? value.toFixed(decimals) : null;

/** Cockcroft-Gault: (140 − age) × weight / (72 × Cr), × 0.85 if female. mL/min. */
export const calculateCrCl = (labs: ParsedLabs, { patient }: CalcContext): string | null => {
    const cr = numberOf(labs, 'crea');
    const { age, weightKg, sex } = patient;
    if (!cr || age === null || weightKg === null || sex === null) return null;

    const crcl = ((140 - age) * weightKg) / (72 * cr);
    return finite(sex === 'female' ? crcl * 0.85 : crcl, 0);
};

/**
 * CKD-EPI 2021 (race-free):
 * 142 × min(Cr/κ, 1)^α × max(Cr/κ, 1)^−1.200 × 0.9938^age × 1.012 if female.
 * κ = 0.7 (F) / 0.9 (M), α = −0.241 (F) / −0.302 (M). mL/min/1.73m².
 */
export const calculateEGFR = (labs: ParsedLabs, { patient }: CalcContext): string | null => {
    const cr = numberOf(labs, 'crea');
    const { age, sex } = patient;
    if (!cr || age === null || sex === null) return null;

    const female = sex === 'female';
    const kappa = female ? 0.7 : 0.9;
    const alpha = female ? -0.241 : -0.302;
    const ratio = cr / kappa;

    const egfr =
        142 *
        Math.min(ratio, 1) ** alpha *
        Math.max(ratio, 1) ** -1.2 *
        0.9938 ** age *
        (female ? 1.012 : 1);
    return finite(egfr, 0);
};

/** BUN / Creatinine. */
export const calculateBunCreaRatio = (labs: ParsedLabs): string | null => {
    const bun = numberOf(labs, 'bun');
    const cr = numberOf(labs, 'crea');
    if (bun === undefined || !cr) return null;
    return finite(bun / cr, 1);
};

/** Na − (Cl + HCO3). */
export const calculateAnionGap = (labs: ParsedLabs): string | null => {
    const na = numberOf(labs, 'na');
    const cl = numberOf(labs, 'cl');
    const co2 = numberOf(labs, 'co2');
    if (na === undefined || cl === undefined || co2 === undefined) return null;
    return finite(na - (cl + co2), 1);
};

/**
 * Serum osmolality: 2 × Na + BUN / 2.8 + Glucose / 18, with Na in mmol/L and BUN and
 * glucose in mg/dL. Glucose is the RBS (Special Chemistry panel) only; no RBS, no result.
 */
export const calculateSerumOsm = (labs: ParsedLabs, { allLabs }: CalcContext): string | null => {
    const na = numberOf(labs, 'na');
    const bun = numberOf(labs, 'bun');
    const glucose = numberOf(allLabs, 'rbs');
    if (na === undefined || bun === undefined || glucose === undefined) return null;
    return finite(2 * na + bun / 2.8 + glucose / 18, 0);
};

/** Corrected calcium: Total Ca + 0.8 × (4.0 − Albumin). mg/dL with g/dL albumin. */
export const calculateCorrectedCa = (labs: ParsedLabs): string | null => {
    const ca = numberOf(labs, 'tca');
    const alb = numberOf(labs, 'alb');
    if (ca === undefined || alb === undefined) return null;
    return finite(ca + 0.8 * (4 - alb), 2);
};

/** R factor: (ALT / ALT upper limit) ÷ (ALP / ALP upper limit), using the pasted ranges. */
export const calculateRFactor = (labs: ParsedLabs): string | null => {
    const alt = labs.alt;
    const alp = labs.alp;
    if (alt?.value == null || !alt.upper || !alp?.value || !alp.upper) return null;
    return finite(alt.value / alt.upper / (alp.value / alp.upper), 2);
};

/* ===================================================================== */
/* 🧪 CHEMISTRY PANEL */

export const CHEMISTRY_PANEL: PanelDefinition = {
    id: 'chemistry',
    title: 'Chemistry',
    textHeading: null,
    fields: {
        crea: /^(creatinine|creat?|scr)$/,
        bun: /^(bloodureanitrogen|ureanitrogen|bun)$/,
        bua: /^(blooduricacid|uricacid|bua)$/,
        na: /^(sodium|na\+?)$/,
        k: /^(potassium|k\+?)$/,
        cl: /^(chloride|cl-?)$/,
        co2: /^(carbondioxidecombiningpower(co2|c02)?|co2cp|co2|c02|totalco2|bicarbonate|hco3-?)$/,
        ica: /^(ionizedcalcium|ionisedcalcium|ica)$/,
        tca: /^(totalcalcium|calcium|totca|ca)$/,
        mg: /^(magnesium|mg)$/,
        ip: /^(inorganicphosph(o|a)rous|inorganicphosphorus|phosphorus|phosphorous|phosphate|ip)$/,
        alt: /^(sgpt\/alt|alt\/sgpt|sgpt|alt)$/,
        ast: /^(sgot\/ast|ast\/sgot|sgot|ast)$/,
        alp: /^(alkalinephosphatase|alkphos|alp)$/,
        ggt: /^(ggt|ggtp|gammaglutamyltransferase)$/,
        tb: /^(totalbilirubin|tbil|tb)$/,
        db: /^(directbilirubin|dbil|db)$/,
        ib: /^(indirectbilirubin|ibil|ib)$/,
        tp: /^(totalprotein|totprot|tp)$/,
        alb: /^(albumin|alb)$/,
        glob: /^(globulin|glob)$/,
        agRatio: /^(a\/gratio|agratio|albumin\/globulinratio)$/,
        amylase: /^(amylase)$/,
        lipase: /^(lipase)$/,
        nh3: /^(ammonia|nh3)$/,
    },
    output: [
        { kind: 'lab', key: 'crea', label: 'Crea' },
        { kind: 'calc', key: 'crcl', label: 'CrCl', calculate: calculateCrCl },
        { kind: 'calc', key: 'egfr', label: 'eGFR', calculate: calculateEGFR },
        { kind: 'lab', key: 'bun', label: 'BUN' },
        { kind: 'calc', key: 'bunCrea', label: 'BUN/Crea', calculate: calculateBunCreaRatio },
        { kind: 'lab', key: 'bua', label: 'BUA' },
        { kind: 'lab', key: 'na', label: 'Na' },
        { kind: 'lab', key: 'k', label: 'K' },
        { kind: 'lab', key: 'cl', label: 'Cl' },
        { kind: 'lab', key: 'co2', label: 'CO2CP' },
        { kind: 'calc', key: 'anionGap', label: 'Anion gap', calculate: calculateAnionGap },
        { kind: 'calc', key: 'serumOsm', label: 'Serum Osm', calculate: calculateSerumOsm },
        { kind: 'lab', key: 'ica', label: 'iCa' },
        { kind: 'lab', key: 'tca', label: 'Tot Ca' },
        { kind: 'calc', key: 'corrCa', label: 'Corr Ca', calculate: calculateCorrectedCa },
        { kind: 'lab', key: 'mg', label: 'Mg' },
        { kind: 'lab', key: 'ip', label: 'iP' },
        { kind: 'lab', key: 'alt', label: 'SGPT' },
        { kind: 'lab', key: 'ast', label: 'SGOT' },
        { kind: 'lab', key: 'alp', label: 'Alk Phos' },
        { kind: 'calc', key: 'rFactor', label: 'R factor', calculate: calculateRFactor },
        { kind: 'lab', key: 'ggt', label: 'GGT' },
        { kind: 'lab', key: 'tb', label: 'TB' },
        { kind: 'lab', key: 'db', label: 'DB' },
        { kind: 'lab', key: 'ib', label: 'IB' },
        { kind: 'lab', key: 'tp', label: 'Tot Prot' },
        { kind: 'lab', key: 'alb', label: 'Alb' },
        { kind: 'lab', key: 'glob', label: 'Glob' },
        { kind: 'lab', key: 'agRatio', label: 'A/G Ratio' },
        { kind: 'lab', key: 'amylase', label: 'Amylase' },
        { kind: 'lab', key: 'lipase', label: 'Lipase' },
        { kind: 'lab', key: 'nh3', label: 'NH3' },
    ],
};
