import type { ParsedLabs, PanelDefinition } from '../types/labTypes';
import { numberOf } from './labParser';

/* ===================================================================== */
/* 🩸 CBC PANEL */

/** Mentzer Index = MCV / RBC, to 2 decimals. */
export const calculateMentzer = (labs: ParsedLabs): string | null => {
    const mcv = numberOf(labs, 'mcv');
    const rbc = numberOf(labs, 'rbc');
    if (mcv === undefined || rbc === undefined || rbc === 0) return null;

    const index = mcv / rbc;
    return Number.isFinite(index) ? index.toFixed(2) : null;
};

export const CBC_PANEL: PanelDefinition = {
    id: 'cbc',
    title: 'CBC',
    textHeading: 'CBC',
    headerPattern: /^(bloodcount|completebloodcount|cbc|hematology|haematology)$/,
    // The % suffix is required for N and L so their absolute (#) counts are never used.
    // RBC is extracted only for the Mentzer Index.
    fields: {
        wbc: /^(whitebloodcells?|whitecellcount|wbc)$/,
        rbc: /^(redbloodcells?|redcellcount|rbc)$/,
        hgb: /^(ha?emoglobin|hgb|hb)$/,
        hct: /^(ha?ematocrit|hct)$/,
        mcv: /^mcv$/,
        mch: /^mch$/,
        mchc: /^mchc$/,
        plt: /^(plateletcount|platelets?|plt)$/,
        neutPct: /^(neutrophils?|neut|neu)%$/,
        lymphPct: /^(lymphocytes?|lymph|lym)%$/,
    },
    output: [
        { kind: 'lab', key: 'wbc', label: 'WBC' },
        { kind: 'lab', key: 'hgb', label: 'Hgb' },
        { kind: 'lab', key: 'mcv', label: 'MCV' },
        { kind: 'lab', key: 'mch', label: 'MCH' },
        { kind: 'lab', key: 'mchc', label: 'MCHC' },
        { kind: 'calc', key: 'mentzer', label: 'Mentzer', calculate: calculateMentzer },
        { kind: 'lab', key: 'hct', label: 'Hct' },
        { kind: 'lab', key: 'plt', label: 'Plt' },
        { kind: 'lab', key: 'neutPct', label: 'N' },
        { kind: 'lab', key: 'lymphPct', label: 'L', showIndicator: false },
    ],
};
