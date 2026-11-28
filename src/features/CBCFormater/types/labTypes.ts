/* ===================================================================== */
/* 🧾 LAB TYPES */

export type RangeStatus = 'high' | 'low' | 'normal' | 'unknown';

export interface LabResult {
    /** The test name as it appeared in the pasted text. */
    name: string;
    /**
     * The result as displayed and copied: numbers exactly as written ("9.20", ">100"),
     * text results shortened ("NEGATIVE" -> "Neg").
     */
    rawValue: string;
    /** The exact number, or `null` for text results and values like ">100". */
    value: number | null;
    lower: number | null;
    upper: number | null;
    status: RangeStatus;
}

/** Extracted results, keyed by field key (e.g. "wbc", "na"). */
export type ParsedLabs = Partial<Record<string, LabResult>>;

/* ===================================================================== */
/* 🧍 PATIENT */

export type Sex = '' | 'male' | 'female';

/** Patient details entered by hand. Kept as strings so inputs can be blank. */
export interface PatientInfo {
    age: string;
    weightKg: string;
    heightCm: string;
    sex: Sex;
}

/** Patient details as numbers. A field is `null` when blank or invalid. */
export interface PatientValues {
    age: number | null;
    weightKg: number | null;
    heightCm: number | null;
    sex: 'male' | 'female' | null;
}

/* ===================================================================== */
/* 🔎 FIELDS */

export interface FieldSpec {
    /** Matched against the normalized test name. See `normalizeName`. */
    pattern: RegExp;
    /**
     * Text-only result (e.g. "Color YELLOW", "Anti-HCV 1 0.11 NONREACTIVE").
     * Numbers on the line are ignored and only the text result is kept.
     */
    qualitative?: boolean;
    /**
     * Accept any text as the result (e.g. a color or blood type) and show it as written
     * ("raw") or title-cased ("title"). Without it, a text result must be a word like
     * NEGATIVE, POSITIVE or NONREACTIVE.
     */
    freeText?: 'raw' | 'title';
    /** Custom reader for the text after the test name. Return `null` if it isn't a result. */
    parseValue?: (rest: string) => string | null;
}

/** A bare RegExp is shorthand for a numeric field. */
export type FieldDefinition = RegExp | FieldSpec;

/* ===================================================================== */
/* 📋 PANELS */

interface BaseOutputField {
    key: string;
    label: string;
    /** Sub-heading the field sits under, e.g. "Dengue". */
    group?: string;
    /** Whether the label is written before the value in the copied text. Defaults to true. */
    labelInText?: boolean;
    /** Shown across the full width, for long text such as an interpretation. */
    wide?: boolean;
}

/** A lab value read straight from the pasted text. */
export interface LabOutputField extends BaseOutputField {
    kind: 'lab';
    /** Whether "^" / "*" is shown. Defaults to true. */
    showIndicator?: boolean;
    /** Appended to the value, e.g. "%" for FiO2 "21%". */
    suffix?: string;
}

/** What a calculation can use besides this panel's results. */
export interface CalcContext {
    patient: PatientValues;
    /** Every panel's results (field keys are unique across panels). */
    allLabs: ParsedLabs;
    /** The raw pasted text, e.g. for an ABG "Settings" block. */
    text: string;
}

/** A value calculated from other results. Returns `null` when it can't be calculated. */
export interface CalculatedOutputField extends BaseOutputField {
    kind: 'calc';
    calculate: (labs: ParsedLabs, context: CalcContext) => string | null;
}

export type OutputField = LabOutputField | CalculatedOutputField;

export interface PanelDefinition {
    id: string;
    /** Heading shown above the cards. */
    title: string;
    /** First line of the copied text, or `null` for no heading line. */
    textHeading: string | null;
    /** Overrides `title` and `textHeading` based on what was pasted, e.g. "ABG with Lactate". */
    heading?: (labs: ParsedLabs) => string;
    /** A text-only line that marks the start of this panel, e.g. "Urinalysis". */
    headerPattern?: RegExp;
    fields: Record<string, FieldDefinition>;
    /** Output order and labels. */
    output: OutputField[];
    /**
     * Copied-text layout as rows of field keys, joined with spaces (e.g. "pH 6.5 SG 1.015").
     * Without it, every result is its own "Label: value" line.
     */
    textRows?: string[][];
}

export interface FormattedResult {
    key: string;
    label: string;
    group?: string;
    labelInText: boolean;
    wide: boolean;
    /** The display value, e.g. "11.03" or "Neg". */
    value: string;
    /** The status from the reference range (kept even when no indicator is shown). */
    status: RangeStatus;
    /** "^", "*" or "" — what is actually shown and copied. */
    indicator: string;
    calculated: boolean;
}

export interface PanelResult {
    id: string;
    title: string;
    textHeading: string | null;
    textRows?: string[][];
    results: FormattedResult[];
}
