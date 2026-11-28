/* ===================================================================== */
/* 🧾 CBC TYPES */

/** Every lab field the parser extracts. RBC is used only for the Mentzer Index. */
export type CBCFieldKey =
    'wbc' | 'rbc' | 'hgb' | 'hct' | 'mcv' | 'mch' | 'mchc' | 'plt' | 'neutPct' | 'lymphPct';

/** Keys that appear in the formatted output, including the calculated Mentzer Index. */
export type CBCOutputKey = Exclude<CBCFieldKey, 'rbc'> | 'mentzer';

export type RangeStatus = 'high' | 'low' | 'normal' | 'unknown';

export interface LabResult {
    /** The test name exactly as it appeared in the pasted text. */
    name: string;
    /** The result as written, so decimals such as "9.20" stay as they are. */
    rawValue: string;
    value: number;
    lower: number | null;
    upper: number | null;
    status: RangeStatus;
}

export type ParsedLabs = Partial<Record<CBCFieldKey, LabResult>>;

export interface FormattedResult {
    key: CBCOutputKey;
    label: string;
    /** The display value, e.g. "11.03". */
    value: string;
    /** The status from the reference range (kept even when no indicator is shown). */
    status: RangeStatus;
    /** "^", "*" or "" — what is actually shown and copied. */
    indicator: string;
}
