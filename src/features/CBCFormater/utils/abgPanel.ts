import type { CalcContext, LabResult, ParsedLabs, PanelDefinition } from '../types/labTypes';
import { numberOf } from './labParser';

/* ===================================================================== */
/* ⚙️ SETTINGS
 * Read from a "Settings" block after the results, e.g.
 *   Settings (illustrative):
 *   Acute | Weight 62 kg
 *   HCO3 target 24 | Vd 0.6
 *   Pbar 760 | RQ 0.8 | PH2O 47
 * Anything not given uses the defaults below. Weight falls back to the patient's weight.
 */

export interface AbgSettings {
    acute: boolean;
    weightKg: number | null;
    hco3Target: number;
    /** Bicarbonate volume of distribution, as a fraction of body weight. */
    vd: number;
    /** Barometric pressure, mmHg. */
    pbar: number;
    /** Respiratory quotient. */
    rq: number;
    /** Water vapor pressure, mmHg. */
    ph2o: number;
}

export const DEFAULT_ABG_SETTINGS: Omit<AbgSettings, 'weightKg'> = {
    acute: true,
    hco3Target: 24,
    vd: 0.6,
    pbar: 760,
    rq: 0.8,
    ph2o: 47,
};

const settingNumber = (block: string, pattern: RegExp): number | undefined => {
    const match = pattern.exec(block);
    const value = match ? Number(match[1]) : NaN;
    return Number.isFinite(value) ? value : undefined;
};

export const getAbgSettings = ({ text, patient }: CalcContext): AbgSettings => {
    const lines = text.split(/\r?\n|\r/);
    const start = lines.findIndex((line) => /^\s*settings\b/i.test(line));
    const block = start === -1 ? '' : lines.slice(start + 1).join('\n');
    const NUM = String.raw`(-?\d+(?:\.\d+)?)`;
    const read = (name: string) =>
        settingNumber(block, new RegExp(String.raw`\b${name}\s*${NUM}`, 'i'));

    return {
        acute: /\bchronic\b/i.test(block) ? false : DEFAULT_ABG_SETTINGS.acute,
        weightKg: read('weight') ?? patient.weightKg,
        hco3Target: read(String.raw`hco3\s*target`) ?? DEFAULT_ABG_SETTINGS.hco3Target,
        vd: read('vd') ?? DEFAULT_ABG_SETTINGS.vd,
        pbar: read('pbar') ?? DEFAULT_ABG_SETTINGS.pbar,
        rq: read('rq') ?? DEFAULT_ABG_SETTINGS.rq,
        ph2o: read('ph2o') ?? DEFAULT_ABG_SETTINGS.ph2o,
    };
};

/* ===================================================================== */
/* 🧮 CALCULATIONS */

/** FiO2 as a fraction: "21" (%) -> 0.21, "0.21" -> 0.21. */
const fio2Fraction = (labs: ParsedLabs): number | undefined => {
    const fio2 = numberOf(labs, 'fio2');
    if (fio2 === undefined || fio2 <= 0) return undefined;
    return fio2 > 1 ? fio2 / 100 : fio2;
};

const finite = (value: number, decimals: number): string | null =>
    Number.isFinite(value) ? value.toFixed(decimals) : null;

/** P/F ratio: PaO2 / FiO2. */
export const calculatePF = (labs: ParsedLabs): string | null => {
    const po2 = numberOf(labs, 'po2');
    const fio2 = fio2Fraction(labs);
    if (po2 === undefined || fio2 === undefined) return null;
    return finite(po2 / fio2, 0);
};

/** A-a gradient: PAO2 − PaO2, where PAO2 = FiO2 × (Pbar − PH2O) − PaCO2 / RQ. */
export const calculateAaGradient = (labs: ParsedLabs, context: CalcContext): string | null => {
    const po2 = numberOf(labs, 'po2');
    const pco2 = numberOf(labs, 'pco2');
    const fio2 = fio2Fraction(labs);
    if (po2 === undefined || pco2 === undefined || fio2 === undefined) return null;

    const { pbar, ph2o, rq } = getAbgSettings(context);
    if (!rq) return null;
    return finite(fio2 * (pbar - ph2o) - pco2 / rq - po2, 1);
};

/** HCO3 deficit (mEq): Vd × weight × (target HCO3 − HCO3). Only when HCO3 is below target. */
export const calculateHco3Deficit = (labs: ParsedLabs, context: CalcContext): string | null => {
    const hco3 = numberOf(labs, 'hco3');
    const { weightKg, vd, hco3Target } = getAbgSettings(context);
    if (hco3 === undefined || weightKg === null || hco3 >= hco3Target) return null;
    return finite(vd * weightKg * (hco3Target - hco3), 0);
};

/* ===================================================================== */
/* 📝 INTERPRETATION */

/** Reference limits from the pasted range, or the usual adult limits. */
const limits = (lab: LabResult | undefined, lower: number, upper: number) => ({
    lower: lab?.lower ?? lower,
    upper: lab?.upper ?? upper,
});

/** Within ±2 of the expected value counts as appropriate compensation. */
const TOLERANCE = 2;

const compare = (actual: number, expected: number): 'higher' | 'lower' | 'expected' =>
    actual > expected + TOLERANCE ? 'higher' : actual < expected - TOLERANCE ? 'lower' : 'expected';

/**
 * Primary disorder and compensation from pH, PaCO2 and HCO3:
 * - Metabolic acidosis: Winter's formula, expected PaCO2 = 1.5 × HCO3 + 8
 * - Metabolic alkalosis: expected PaCO2 = 40 + 0.7 × (HCO3 − 24)
 * - Respiratory acidosis: HCO3 rises 1 (acute) or 3.5 (chronic) per 10 mmHg PaCO2 above 40
 * - Respiratory alkalosis: HCO3 falls 2 (acute) or 5 (chronic) per 10 mmHg PaCO2 below 40
 */
export const describeAcidBase = (labs: ParsedLabs, acute: boolean): string | null => {
    const ph = numberOf(labs, 'abgPh');
    const pco2 = numberOf(labs, 'pco2');
    const hco3 = numberOf(labs, 'hco3');
    if (ph === undefined || pco2 === undefined || hco3 === undefined) return null;

    const phRange = limits(labs.abgPh, 7.35, 7.45);
    const pco2Range = limits(labs.pco2, 35, 45);
    const hco3Range = limits(labs.hco3, 22, 26);
    const timing = acute ? 'acute' : 'chronic';

    const lowHco3 = hco3 < hco3Range.lower;
    const highHco3 = hco3 > hco3Range.upper;
    const lowPco2 = pco2 < pco2Range.lower;
    const highPco2 = pco2 > pco2Range.upper;

    if (ph < phRange.lower) {
        if (lowHco3 && highPco2) return 'Mixed metabolic and respiratory acidosis';
        if (lowHco3) {
            const result = compare(pco2, 1.5 * hco3 + 8);
            if (result === 'higher')
                return 'Metabolic acidosis with concomitant respiratory acidosis';
            if (result === 'lower')
                return 'Metabolic acidosis with concomitant respiratory alkalosis';
            return 'Metabolic acidosis with appropriate respiratory compensation';
        }
        if (highPco2) {
            const expected = 24 + ((pco2 - 40) / 10) * (acute ? 1 : 3.5);
            const result = compare(hco3, expected);
            if (result === 'higher')
                return `Respiratory acidosis with concomitant metabolic alkalosis`;
            if (result === 'lower')
                return `Respiratory acidosis with concomitant metabolic acidosis`;
            return `${acute ? 'Acute' : 'Chronic'} respiratory acidosis with appropriate ${timing} metabolic compensation`;
        }
        return 'Acidemia';
    }

    if (ph > phRange.upper) {
        if (highHco3 && lowPco2) return 'Mixed metabolic and respiratory alkalosis';
        if (highHco3) {
            const result = compare(pco2, 40 + 0.7 * (hco3 - 24));
            if (result === 'higher')
                return 'Metabolic alkalosis with concomitant respiratory acidosis';
            if (result === 'lower')
                return 'Metabolic alkalosis with concomitant respiratory alkalosis';
            return 'Metabolic alkalosis with appropriate respiratory compensation';
        }
        if (lowPco2) {
            const expected = 24 - ((40 - pco2) / 10) * (acute ? 2 : 5);
            const result = compare(hco3, expected);
            if (result === 'higher')
                return `Respiratory alkalosis with concomitant metabolic alkalosis`;
            if (result === 'lower')
                return `Respiratory alkalosis with concomitant metabolic acidosis`;
            return `${acute ? 'Acute' : 'Chronic'} respiratory alkalosis with appropriate ${timing} metabolic compensation`;
        }
        return 'Alkalemia';
    }

    if (lowHco3 && lowPco2) return 'Mixed metabolic acidosis and respiratory alkalosis (normal pH)';
    if (highHco3 && highPco2)
        return 'Mixed metabolic alkalosis and respiratory acidosis (normal pH)';
    if (!lowHco3 && !highHco3 && !lowPco2 && !highPco2) return 'Normal acid-base status';
    return 'Normal pH with abnormal PaCO2 or HCO3';
};

/** P/F ≥ 300 adequate; 200–299 mild, 100–199 moderate, < 100 severe impairment. */
export const describeOxygenation = (labs: ParsedLabs): string | null => {
    const po2 = numberOf(labs, 'po2');
    const fio2 = fio2Fraction(labs);
    if (po2 === undefined || fio2 === undefined) return null;

    const pf = Math.round(po2 / fio2);
    const level =
        pf >= 300
            ? 'adequate oxygenation'
            : pf >= 200
              ? 'mildly impaired oxygenation'
              : pf >= 100
                ? 'moderately impaired oxygenation'
                : 'severely impaired oxygenation';
    const percent = Number((fio2 * 100).toFixed(1));
    return `${level} at FiO2 ${percent}% (P/F ratio ${pf})`;
};

/** e.g. "Metabolic acidosis with appropriate respiratory compensation, adequate oxygenation at FiO2 21% (P/F ratio 381)." */
export const calculateInterpretation = (labs: ParsedLabs, context: CalcContext): string | null => {
    const acidBase = describeAcidBase(labs, getAbgSettings(context).acute);
    const oxygenation = describeOxygenation(labs);

    if (acidBase && oxygenation) return `${acidBase}, ${oxygenation}.`;
    if (acidBase) return `${acidBase}.`;
    if (oxygenation) return `${oxygenation[0].toUpperCase()}${oxygenation.slice(1)}.`;
    return null;
};

/* ===================================================================== */
/* 🫁 ABG PANEL */

/** "ABG i-STAT" with electrolytes, "ABG with Lactate" with lactate only, else "ABG". */
export const abgHeading = (labs: ParsedLabs): string => {
    if (labs.abgIca || labs.abgNa || labs.abgK) return 'ABG i-STAT';
    if (labs.lactate) return 'ABG with Lactate';
    return 'ABG';
};

export const ABG_PANEL: PanelDefinition = {
    id: 'abg',
    title: 'ABG',
    textHeading: 'ABG',
    heading: abgHeading,
    headerPattern: /^(arterial|venous|abg|vbg|arterialbloodgas|venousbloodgas|bloodgas)$/,
    // pH, HCO3, Na, K and iCa share names with other panels; the parser uses the
    // surrounding lines (or the "Arterial" heading) to tell them apart.
    fields: {
        abgPh: /^ph$/,
        hco3: /^(hco3-?|bicarbonate|actualbicarbonate)$/,
        pco2: /^(pco2|paco2)$/,
        tco2: /^(tco2|totalco2)$/,
        po2: /^(po2|pao2)$/,
        so2: /^(so2|sao2|o2sat)$/,
        fio2: /^fio2$/,
        be: /^(be|baseexcess|beb|beecf)$/,
        temp: /^(temperature|temp)$/,
        lactate: /^(lactate|lacticacid|lac)$/,
        abgIca: /^(ionizedcalcium|ionisedcalcium|ica)$/,
        abgNa: /^(sodium|na\+?)$/,
        abgK: /^(potassium|k\+?)$/,
    },
    output: [
        { kind: 'lab', key: 'abgPh', label: 'pH' },
        { kind: 'lab', key: 'hco3', label: 'HCO3' },
        { kind: 'lab', key: 'pco2', label: 'pCO2' },
        { kind: 'lab', key: 'tco2', label: 'TCO2' },
        { kind: 'lab', key: 'po2', label: 'pO2' },
        { kind: 'lab', key: 'so2', label: 'SO2' },
        { kind: 'lab', key: 'fio2', label: 'FiO2', suffix: '%' },
        { kind: 'lab', key: 'be', label: 'BE' },
        { kind: 'lab', key: 'temp', label: 'Temp' },
        { kind: 'calc', key: 'pf', label: 'P/F', calculate: calculatePF },
        {
            kind: 'calc',
            key: 'abgInterpretation',
            label: 'Interpretation',
            labelInText: false,
            wide: true,
            calculate: calculateInterpretation,
        },
        { kind: 'calc', key: 'aaGradient', label: 'A-a gradient', calculate: calculateAaGradient },
        {
            kind: 'calc',
            key: 'hco3Deficit',
            label: 'HCO3 deficit (est.)',
            calculate: calculateHco3Deficit,
        },
        { kind: 'lab', key: 'abgIca', label: 'iCa' },
        { kind: 'lab', key: 'abgNa', label: 'Na' },
        { kind: 'lab', key: 'abgK', label: 'K' },
        { kind: 'lab', key: 'lactate', label: 'Lactate' },
    ],
};
