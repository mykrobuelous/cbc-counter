import type {
    CalcContext,
    FormattedResult,
    PanelDefinition,
    PanelResult,
    PatientInfo,
    PatientValues,
    RangeStatus,
} from '../types/labTypes';
import { CBC_PANEL } from './cbcPanel';
import { CHEMISTRY_PANEL } from './chemistryPanel';
import { parsePanels } from './labParser';
import { SEROLOGY_PANEL } from './serologyPanel';
import { STOOL_PANEL } from './stoolPanel';
import { ABG_PANEL } from './abgPanel';
import { SPECIAL_CHEMISTRY_PANEL } from './specialChemistryPanel';
import { URINALYSIS_PANEL } from './urinalysisPanel';

/* ===================================================================== */
/* 📋 OUTPUT FORMATTING */

/** Panels in the order they appear in the output. */
export const PANELS: PanelDefinition[] = [
    CBC_PANEL,
    CHEMISTRY_PANEL,
    SPECIAL_CHEMISTRY_PANEL,
    SEROLOGY_PANEL,
    URINALYSIS_PANEL,
    STOOL_PANEL,
    ABG_PANEL,
];

const INDICATORS: Record<RangeStatus, string> = { high: '^', low: '*', normal: '', unknown: '' };

const toPositiveNumber = (value: string): number | null => {
    const number = Number(value);
    return value.trim() !== '' && Number.isFinite(number) && number > 0 ? number : null;
};

export const toPatientValues = (patient: PatientInfo): PatientValues => ({
    age: toPositiveNumber(patient.age),
    weightKg: toPositiveNumber(patient.weightKg),
    heightCm: toPositiveNumber(patient.heightCm),
    sex: patient.sex === '' ? null : patient.sex,
});

/** Builds every panel's output in order. Fields that are missing or can't be calculated are left out. */
export const formatLabs = (text: string, patient: PatientInfo): PanelResult[] => {
    const values = toPatientValues(patient);
    const parsed = parsePanels(text, PANELS);
    // For calculations that use results from another panel, e.g. Serum Osm uses RBS
    const allLabs = Object.assign({}, ...Object.values(parsed));
    const context: CalcContext = { patient: values, allLabs, text };

    return PANELS.map((panel): PanelResult => {
        const labs = parsed[panel.id];

        const results = panel.output.flatMap((field): FormattedResult[] => {
            const base = {
                key: field.key,
                label: field.label,
                group: field.group,
                labelInText: field.labelInText ?? true,
                wide: field.wide ?? false,
            };

            if (field.kind === 'calc') {
                const value = field.calculate(labs, context);
                return value === null
                    ? []
                    : [{ ...base, value, status: 'unknown', indicator: '', calculated: true }];
            }

            const lab = labs[field.key];
            if (!lab) return [];

            return [
                {
                    ...base,
                    value: lab.rawValue + (field.suffix ?? ''),
                    status: lab.status,
                    indicator: field.showIndicator === false ? '' : INDICATORS[lab.status],
                    calculated: false,
                },
            ];
        });

        const heading = panel.heading?.(labs);
        return {
            id: panel.id,
            title: heading ?? panel.title,
            textHeading: heading ?? panel.textHeading,
            textRows: panel.textRows,
            results,
        };
    }).filter((panel) => panel.results.length > 0);
};

/* ===================================================================== */
/* 📄 PLAIN TEXT */

const valueText = (r: FormattedResult): string => `${r.value}${r.indicator}`;

/**
 * "Label: value" lines (just the value when `labelInText` is off), with a sub-heading
 * line before each group (e.g. "Dengue").
 */
const toLines = (results: FormattedResult[]): string[] =>
    results.flatMap((r, i) => {
        const line = r.labelInText ? `${r.label}: ${valueText(r)}` : valueText(r);
        const startsGroup = r.group && r.group !== results[i - 1]?.group;
        return startsGroup ? [r.group!, line] : [line];
    });

/** Rows of "Label value" items joined by spaces. Empty rows are left out. */
const toRows = (results: FormattedResult[], rows: string[][]): string[] =>
    rows
        .map((row) =>
            row
                .map((key) => results.find((r) => r.key === key))
                .filter((r) => r !== undefined)
                .map((r) => (r.labelInText ? `${r.label} ${valueText(r)}` : valueText(r)))
                .join(' ')
        )
        .filter((row) => row !== '');

/** The plain-text block that gets copied. Panels are separated by a blank line. */
export const toPlainText = (panels: PanelResult[]): string =>
    panels
        .map((panel) =>
            [
                ...(panel.textHeading ? [panel.textHeading] : []),
                ...(panel.textRows
                    ? toRows(panel.results, panel.textRows)
                    : toLines(panel.results)),
            ].join('\n')
        )
        .join('\n\n');
