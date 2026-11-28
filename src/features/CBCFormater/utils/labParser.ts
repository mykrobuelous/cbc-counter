import type {
    FieldDefinition,
    FieldSpec,
    LabResult,
    PanelDefinition,
    ParsedLabs,
    RangeStatus,
} from '../types/labTypes';

/* ===================================================================== */
/* 🔎 NAME MATCHING */

/** Specimen tags that don't change which test it is, e.g. "Creatinine (Serum)". */
const SPECIMEN_PATTERN = /\(\s*(serum|plasma|whole\s*blood|blood)\s*\)/gi;

/**
 * Lowercase, with specimen tags, spaces and brackets removed.
 * e.g. "Neutrophils (%)" -> "neutrophils%", "Creatinine (Serum)" -> "creatinine".
 */
export const normalizeName = (name: string): string =>
    name
        .replace(SPECIMEN_PATTERN, '')
        .toLowerCase()
        .replace(/[\s()[\]]/g, '');

const toSpec = (field: FieldDefinition): FieldSpec =>
    field instanceof RegExp ? { pattern: field } : field;

/** Reads a number from the parsed labs. `undefined` if missing or not an exact number. */
export const numberOf = (labs: ParsedLabs, key: string): number | undefined =>
    labs[key]?.value ?? undefined;

/* ===================================================================== */
/* 🧪 NUMERIC RESULTS — "<name> <value> [<lower> - <upper>] [<unit>]" */

const NUM = String.raw`-?\d+(?:\.\d+)?`;
/** A result may be written with a comparator, e.g. ">100". */
const VALUE = String.raw`(?:[<>]=?\s?)?${NUM}`;

/** A reference range anywhere in a line, e.g. "4.8 - 10.8". */
const RANGE_PATTERN = new RegExp(String.raw`(?:^|\s)${NUM}\s*[-–—]\s*${NUM}(?:\s|$)`);

/** The name is matched lazily, so it ends at the first value that follows whitespace. */
const LINE_WITH_RANGE_PATTERN = new RegExp(
    String.raw`^(.+?)\s+(${VALUE})\s+(${NUM})\s*[-–—]\s*(${NUM})(?:\s+.*)?$`
);

/** Only used for lines with no reference range. */
const LINE_WITHOUT_RANGE_PATTERN = new RegExp(String.raw`^(.+?)\s+(${VALUE})(?:\s+.*)?$`);

export const getRangeStatus = (
    value: number | null,
    lower: number | null,
    upper: number | null
): RangeStatus => {
    if (value === null || lower === null || upper === null) return 'unknown';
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
    const hasComparator = /^[<>]/.test(rawValue);
    // ">100" has no exact value, so it gets no range indicator
    const value = hasComparator ? null : Number(rawValue);
    const lower = rawLower !== undefined ? Number(rawLower) : null;
    const upper = rawUpper !== undefined ? Number(rawUpper) : null;

    return {
        name: name.trim(),
        rawValue: rawValue.replace(/\s+/g, ''),
        value,
        lower,
        upper,
        status: getRangeStatus(value, lower, upper),
    };
};

/* ===================================================================== */
/* 🔤 TEXT RESULTS — "<name> NEGATIVE", "<name> 1 0.11 NONREACTIVE", "Color YELLOW" */

interface Interpretation {
    text: string;
    status: RangeStatus;
}

const INTERPRETATIONS: { pattern: RegExp; result: Interpretation }[] = [
    { pattern: /^non[-\s]?reactive$/i, result: { text: 'NR', status: 'normal' } },
    { pattern: /^reactive$/i, result: { text: 'Reactive', status: 'high' } },
    { pattern: /^neg(ative)?$/i, result: { text: 'Neg', status: 'normal' } },
    { pattern: /^pos(itive)?$/i, result: { text: 'Pos', status: 'high' } },
    { pattern: /^not\s+detected$/i, result: { text: 'Not detected', status: 'normal' } },
    { pattern: /^detected$/i, result: { text: 'Detected', status: 'high' } },
    { pattern: /^trace$/i, result: { text: 'Trace', status: 'unknown' } },
    { pattern: /^normal$/i, result: { text: 'Normal', status: 'normal' } },
    { pattern: /^[1-4]\+$/, result: { text: '', status: 'high' } },
];

/** An interpretation word anywhere in the text; the last one wins. */
const INTERPRETATION_SEARCH =
    /\b(non[-\s]?reactive|reactive|negative|positive|not\s+detected|detected)\b/gi;

const interpret = (text: string): Interpretation | null => {
    const entry = INTERPRETATIONS.find(({ pattern }) => pattern.test(text.trim()));
    if (!entry) return null;
    return { text: entry.result.text || text.trim(), status: entry.result.status };
};

const toTitleCase = (text: string): string =>
    text.toLowerCase().replace(/\b[a-z]/g, (letter) => letter.toUpperCase());

/** Reads the text after a test name as a text result, or `null` if it isn't one. */
const readTextResult = (rest: string, spec: FieldSpec): Interpretation | null => {
    if (spec.parseValue) {
        const value = spec.parseValue(rest);
        return value === null ? null : { text: value, status: 'unknown' };
    }

    // Numeric fields only accept a whole-word result such as "NEGATIVE" or "1+"
    if (!spec.qualitative) return interpret(rest);

    const words = [...rest.matchAll(INTERPRETATION_SEARCH)];
    if (words.length > 0) return interpret(words[words.length - 1][1]);

    // Free text such as a color or blood type. Anything with numbers isn't a result.
    if (!spec.freeText || /\d/.test(rest)) return null;
    return { text: spec.freeText === 'title' ? toTitleCase(rest) : rest, status: 'unknown' };
};

/* ===================================================================== */
/* 📄 LINE RECOGNITION */

interface Candidate {
    panelId: string;
    field: string;
    result: LabResult;
}

interface CompiledField {
    panelId: string;
    field: string;
    spec: FieldSpec;
}

const findFields = (fields: CompiledField[], name: string): CompiledField[] => {
    const normalized = normalizeName(name);
    // One match per panel at most
    const matches = fields.filter(({ spec }) => spec.pattern.test(normalized));
    return matches.filter((m, i) => matches.findIndex((o) => o.panelId === m.panelId) === i);
};

/** Every panel field the line could be. Empty if the line isn't a recognized result. */
const recognize = (line: string, fields: CompiledField[]): Candidate[] => {
    // 1. Numeric result
    const numeric = parseLine(line);
    if (numeric) {
        const matches = findFields(fields, numeric.name).filter(({ spec }) => !spec.qualitative);
        if (matches.length > 0) {
            return matches.map(({ panelId, field }) => ({ panelId, field, result: numeric }));
        }
    }

    // 2. Text result: try the longest test name first, e.g. "Blood Type" before "Blood"
    const words = line.trim().split(/\s+/);
    for (let split = words.length - 1; split >= 1; split--) {
        const name = words.slice(0, split).join(' ');
        const rest = words.slice(split).join(' ');

        const candidates = findFields(fields, name).flatMap(({ panelId, field, spec }) => {
            const text = readTextResult(rest, spec);
            if (!text) return [];
            const result: LabResult = {
                name,
                rawValue: text.text,
                value: null,
                lower: null,
                upper: null,
                status: text.status,
            };
            return [{ panelId, field, result }];
        });
        if (candidates.length > 0) return candidates;
    }

    return [];
};

/* ===================================================================== */
/* 📚 TEXT PARSING */

/** How many unrecognized lines before a result may be the start of a wrapped test name. */
const MAX_WRAPPED_LINES = 2;

interface RecognizedLine {
    candidates: Candidate[];
    /** Set for a header line such as "Urinalysis", which marks the panel that follows. */
    headerPanelId?: string;
}

/**
 * Picks the panel for a line that more than one panel could own (e.g. "Red Blood Cell"
 * is in both the CBC and the urinalysis), using the nearest line before it that only one
 * panel owns, or else the nearest one after it.
 */
const resolvePanel = (lines: RecognizedLine[], index: number, options: string[]): string => {
    const owner = (line: RecognizedLine): string | null =>
        line.headerPanelId ?? (line.candidates.length === 1 ? line.candidates[0].panelId : null);

    for (let i = index - 1; i >= 0; i--) {
        const panelId = owner(lines[i]);
        if (panelId && options.includes(panelId)) return panelId;
    }
    for (let i = index + 1; i < lines.length; i++) {
        const panelId = owner(lines[i]);
        if (panelId && options.includes(panelId)) return panelId;
    }
    return options[0];
};

/**
 * Pulls every recognized result out of raw lab text, grouped by panel id.
 * Unrecognized lines are ignored.
 *
 * Handles test names that wrap over up to three lines, e.g.
 *   "HEPATITIS B SURFACE ANTIGEN," / "(QUALITATIVE)" / "NONREACTIVE"
 */
export const parsePanels = (
    text: string,
    panels: PanelDefinition[]
): Record<string, ParsedLabs> => {
    const fields: CompiledField[] = panels.flatMap((panel) =>
        Object.entries(panel.fields).map(([field, definition]) => ({
            panelId: panel.id,
            field,
            spec: toSpec(definition),
        }))
    );

    const lines: RecognizedLine[] = [];
    let pending: string[] = [];

    for (const rawLine of text.split(/\r?\n|\r/)) {
        const line = rawLine.trim();
        if (line === '') {
            pending = [];
            continue;
        }

        // Prefer joining with earlier unrecognized lines, longest first
        let candidates: Candidate[] = [];
        for (let take = pending.length; take >= 0 && candidates.length === 0; take--) {
            candidates = recognize(
                [...pending.slice(pending.length - take), line].join(' '),
                fields
            );
        }

        if (candidates.length > 0) {
            lines.push({ candidates });
            pending = [];
            continue;
        }

        const header = panels.find((panel) => panel.headerPattern?.test(normalizeName(line)));
        if (header) {
            lines.push({ candidates: [], headerPanelId: header.id });
            pending = [];
            continue;
        }

        pending = [...pending, line].slice(-MAX_WRAPPED_LINES);
    }

    const parsed: Record<string, ParsedLabs> = Object.fromEntries(panels.map((p) => [p.id, {}]));

    lines.forEach((line, index) => {
        // A panel that already has this field is probably not the one this line belongs to,
        // e.g. a second "Color" line starts the urinalysis after a stool exam. If every
        // panel already has it, the line is a repeat and the first occurrence is kept.
        const open = line.candidates.filter((c) => !parsed[c.panelId][c.field]);
        if (open.length === 0) return;

        const panelId =
            open.length === 1
                ? open[0].panelId
                : resolvePanel(
                      lines,
                      index,
                      open.map((c) => c.panelId)
                  );
        const candidate = open.find((c) => c.panelId === panelId)!;
        parsed[panelId][candidate.field] = candidate.result;
    });

    return parsed;
};
