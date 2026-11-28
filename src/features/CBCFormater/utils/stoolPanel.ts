import type { PanelDefinition } from '../types/labTypes';

/* ===================================================================== */
/* 💩 STOOL EXAM PANEL
 * Cell counts are written per high-power field as a number or range, e.g. "8-10".
 * RBC, WBC, Bacteria and Color share names with other panels; the parser uses the
 * surrounding lines to tell them apart.
 */

/** "8-10" or "8" (spaces around the dash removed), or a word such as "Few". */
export const parseCellCount = (rest: string): string | null => {
    const text = rest.trim();
    if (/^\d+(\s*[-–]\s*\d+)?$/.test(text)) return text.replace(/\s*[-–]\s*/, '-');
    if (/^[a-z][a-z\s]*$/i.test(text)) {
        return text.toLowerCase().replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
    }
    return null;
};

export const STOOL_PANEL: PanelDefinition = {
    id: 'stool',
    title: 'Stool Exam',
    textHeading: 'SE',
    headerPattern: /^(stoolexam(ination)?|routinestoolexam(ination)?|fecalysis|faecalysis|se)$/,
    fields: {
        stoolColor: { pattern: /^(stoolcolou?r|colou?r)$/, qualitative: true, freeText: 'title' },
        consistency: { pattern: /^consistency$/, qualitative: true, freeText: 'title' },
        seRbc: { pattern: /^(redbloodcells?|rbc)$/, qualitative: true, parseValue: parseCellCount },
        seWbc: {
            pattern: /^(whitebloodcells?|wbc|puscells?)$/,
            qualitative: true,
            parseValue: parseCellCount,
        },
        seBacteria: { pattern: /^(bacteria|bac)$/, qualitative: true, freeText: 'title' },
        yeast: { pattern: /^(yeast|yeastcells?)$/, qualitative: true, freeText: 'title' },
    },
    output: [
        { kind: 'lab', key: 'stoolColor', label: 'Color', labelInText: false },
        { kind: 'lab', key: 'consistency', label: 'Consistency', labelInText: false },
        { kind: 'lab', key: 'seRbc', label: 'RBC' },
        { kind: 'lab', key: 'seWbc', label: 'WBC' },
        { kind: 'lab', key: 'seBacteria', label: 'Bac' },
        { kind: 'lab', key: 'yeast', label: 'Yeast' },
    ],
    textRows: [
        ['stoolColor', 'consistency'],
        ['seRbc', 'seWbc'],
        ['seBacteria', 'yeast'],
    ],
};
