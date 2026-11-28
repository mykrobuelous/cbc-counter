import type {
    CBCFieldKey,
    CBCOutputKey,
    FormattedResult,
    LabResult,
    ParsedLabs,
    RangeStatus,
} from '../types/cbcTypes';

/* ===================================================================== */
/* 🔎 FIELD MATCHING */

/**
 * Matched against a normalized name: lowercase, with spaces and parentheses removed.
 * e.g. "Neutrophils (%)" -> "neutrophils%", "White Blood Cell" -> "whitebloodcell".
 * The % suffix is required for N and L so their absolute (#) counts are never used.
 */
const FIELD_PATTERNS: Record<CBCFieldKey, RegExp> = {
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
};

const normalizeName = (name: string): string => name.toLowerCase().replace(/[\s()[\]]/g, '');

const matchField = (name: string): CBCFieldKey | null => {
    const normalized = normalizeName(name);
    const entry = Object.entries(FIELD_PATTERNS).find(([, pattern]) => pattern.test(normalized));
    return entry ? (entry[0] as CBCFieldKey) : null;
};

/* ===================================================================== */
/* 🧪 LINE PARSING */

const NUM = String.raw`-?\d+(?:\.\d+)?`;

/** A reference range anywhere in a line, e.g. "4.8 - 10.8". */
const RANGE_PATTERN = new RegExp(String.raw`(?:^|\s)${NUM}\s*[-–—]\s*${NUM}(?:\s|$)`);

/**
 * <name> <value> <lower> - <upper> [<unit>]
 * The name is matched lazily, so it ends at the first number that follows whitespace.
 */
const LINE_WITH_RANGE_PATTERN = new RegExp(
    String.raw`^(.+?)\s+(${NUM})\s+(${NUM})\s*[-–—]\s*(${NUM})(?:\s+.*)?$`
);

/** <name> <value> [<unit>] — only used for lines with no reference range. */
const LINE_WITHOUT_RANGE_PATTERN = new RegExp(String.raw`^(.+?)\s+(${NUM})(?:\s+.*)?$`);

export const getRangeStatus = (
    value: number,
    lower: number | null,
    upper: number | null
): RangeStatus => {
    if (lower === null || upper === null) return 'unknown';
    if (value > upper) return 'high';
    if (value < lower) return 'low';
    return 'normal';
};

export const parseLine = (line: string): LabResult | null => {
    const trimmed = line.trim();

    // When a line has a reference range, the result must come right before it.
    // A line like "Hemoglobin 12.0 - 16.0" has no result, so it is skipped rather
    // than mistaking the lower limit for the result.
    const match = RANGE_PATTERN.test(trimmed)
        ? LINE_WITH_RANGE_PATTERN.exec(trimmed)
        : LINE_WITHOUT_RANGE_PATTERN.exec(trimmed);
    if (!match) return null;

    const [, name, rawValue, rawLower, rawUpper] = match;
    const value = Number(rawValue);
    const lower = rawLower !== undefined ? Number(rawLower) : null;
    const upper = rawUpper !== undefined ? Number(rawUpper) : null;

    return {
        name: name.trim(),
        rawValue,
        value,
        lower,
        upper,
        status: getRangeStatus(value, lower, upper),
    };
};

/** Pulls the relevant fields out of raw lab text. Unrecognized lines are ignored. */
export const parseCBC = (text: string): ParsedLabs => {
    const labs: ParsedLabs = {};

    for (const line of text.split(/\r?\n|\r/)) {
        const result = parseLine(line);
        if (!result) continue;

        const field = matchField(result.name);
        // Keep the first occurrence if a field appears more than once
        if (field && !labs[field]) labs[field] = result;
    }

    return labs;
};

/* ===================================================================== */
/* 🧮 CALCULATIONS */

/** Mentzer Index = MCV / RBC, to 2 decimals. `null` if either value is missing or RBC is 0. */
export const calculateMentzer = (labs: ParsedLabs): string | null => {
    const mcv = labs.mcv?.value;
    const rbc = labs.rbc?.value;
    if (mcv === undefined || rbc === undefined || rbc === 0) return null;

    const index = mcv / rbc;
    return Number.isFinite(index) ? index.toFixed(2) : null;
};

/* ===================================================================== */
/* 📋 OUTPUT FORMATTING */

interface OutputField {
    key: CBCOutputKey;
    label: string;
    /** Whether "^" / "*" is shown for this field. */
    showIndicator: boolean;
}

/** Output order and labels. */
export const OUTPUT_FIELDS: OutputField[] = [
    { key: 'wbc', label: 'WBC', showIndicator: true },
    { key: 'hgb', label: 'Hgb', showIndicator: true },
    { key: 'mcv', label: 'MCV', showIndicator: true },
    { key: 'mch', label: 'MCH', showIndicator: true },
    { key: 'mchc', label: 'MCHC', showIndicator: true },
    { key: 'mentzer', label: 'Mentzer', showIndicator: false },
    { key: 'hct', label: 'Hct', showIndicator: true },
    { key: 'plt', label: 'Plt', showIndicator: true },
    { key: 'neutPct', label: 'N', showIndicator: true },
    { key: 'lymphPct', label: 'L', showIndicator: false },
];

const INDICATORS: Record<RangeStatus, string> = { high: '^', low: '*', normal: '', unknown: '' };

/** Builds the output in order. Fields not found in the pasted text are left out. */
export const formatResults = (labs: ParsedLabs): FormattedResult[] =>
    OUTPUT_FIELDS.flatMap(({ key, label, showIndicator }): FormattedResult[] => {
        if (key === 'mentzer') {
            const mentzer = calculateMentzer(labs);
            return mentzer === null
                ? []
                : [{ key, label, value: mentzer, status: 'unknown', indicator: '' }];
        }

        const lab = labs[key];
        if (!lab) return [];

        return [
            {
                key,
                label,
                value: lab.rawValue,
                status: lab.status,
                indicator: showIndicator ? INDICATORS[lab.status] : '',
            },
        ];
    });

/** The plain-text block that gets copied. */
export const toPlainText = (results: FormattedResult[]): string =>
    ['CBC', ...results.map((r) => `${r.label}: ${r.value}${r.indicator}`)].join('\n');
