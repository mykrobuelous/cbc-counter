import type { PanelDefinition } from '../types/labTypes';

/* ===================================================================== */
/* 🧫 URINALYSIS PANEL
 * RBC and WBC share names with the CBC. The parser assigns them to whichever panel
 * the surrounding lines belong to.
 */

export const URINALYSIS_PANEL: PanelDefinition = {
    id: 'urinalysis',
    title: 'Urinalysis',
    textHeading: 'UA',
    headerPattern: /^(urinalysis|routineurinalysis|urineanalysis|ua)$/,
    fields: {
        color: { pattern: /^colou?r$/, qualitative: true, freeText: 'title' },
        transparency: {
            pattern: /^(transparency|clarity|appearance)$/,
            qualitative: true,
            freeText: 'title',
        },
        ph: /^ph$/,
        sg: /^(specificgravity|sg|spgr)$/,
        uaProtein: /^(protein|prot)$/,
        uaGlucose: /^(glucose|sugar|gluc)$/,
        leukocytes: /^(leukocytes?|leucocytes?|leukocyteesterase|leuk)$/,
        uaBlood: /^(blood|occultblood)$/,
        uaRbc: /^(redbloodcells?|rbc)$/,
        uaWbc: /^(whitebloodcells?|wbc|puscells?)$/,
        bacteria: /^(bacteria|bac)$/,
        sec: /^(squamousepithelialcells?|epithelialcells?|sec)$/,
    },
    output: [
        { kind: 'lab', key: 'color', label: 'Color', labelInText: false },
        { kind: 'lab', key: 'transparency', label: 'Transparency', labelInText: false },
        { kind: 'lab', key: 'ph', label: 'pH' },
        { kind: 'lab', key: 'sg', label: 'SG' },
        { kind: 'lab', key: 'uaProtein', label: 'Prot' },
        { kind: 'lab', key: 'uaGlucose', label: 'Gluc' },
        { kind: 'lab', key: 'leukocytes', label: 'Leuk' },
        { kind: 'lab', key: 'uaBlood', label: 'Blood' },
        { kind: 'lab', key: 'uaRbc', label: 'RBC' },
        { kind: 'lab', key: 'uaWbc', label: 'WBC' },
        { kind: 'lab', key: 'bacteria', label: 'Bac' },
        { kind: 'lab', key: 'sec', label: 'SEC' },
    ],
    textRows: [
        ['color', 'transparency'],
        ['ph', 'sg'],
        ['uaProtein', 'uaGlucose', 'leukocytes', 'uaBlood'],
        ['uaRbc', 'uaWbc', 'bacteria', 'sec'],
    ],
};
