import type { PanelDefinition } from '../types/labTypes';

/* ===================================================================== */
/* ⏱️ BLEEDING TIME — "5 MINUTES AND 3 SECONDS" -> "5 min 3 sec" */

const BLEEDING_TIME_PATTERN =
    /^(\d+)\s*min\w*(?:\s+(?:and\s+)?(\d+)\s*sec\w*)?(?!\s+and\b)(?:\s+.*)?$/i;

/** Returns `null` for "5 MINUTES AND 3" so a wrapped "SECONDS" on the next line is joined. */
export const parseBleedingTime = (rest: string): string | null => {
    const match = BLEEDING_TIME_PATTERN.exec(rest.trim());
    if (!match) return null;
    const [, minutes, seconds] = match;
    return seconds === undefined ? `${minutes} min` : `${minutes} min ${seconds} sec`;
};

/* ===================================================================== */
/* 🦠 SEROLOGY, TUMOR MARKERS & COAGULATION PANEL */

const qualitative = (pattern: RegExp) => ({ pattern, qualitative: true });

export const SEROLOGY_PANEL: PanelDefinition = {
    id: 'serology',
    title: 'Serology & Coagulation',
    textHeading: null,
    fields: {
        sarsCov2: qualitative(/^(sars-?cov-?2|covid-?19)(antigen|ag)?$/),
        fluA: qualitative(/^influenzaa(antigen|ag)?$/),
        fluB: qualitative(/^influenzab(antigen|ag)?$/),
        dengueNs1: qualitative(/^dengue(ns1|ns1antigen|ns1ag)$/),
        dengueIgm: qualitative(/^dengue(igm|igmantibody|igmab)$/),
        dengueIgg: qualitative(/^dengue(igg|iggantibody|iggab)$/),
        antiHavIgm: qualitative(/^(igmantibodytohepatitisaantigen|anti-?havigm|havigm)$/),
        hbsag: qualitative(/^(hepatitisbsurfaceantigen,?(qualitative)?|hbsag)$/),
        antiHbs: qualitative(/^(antibodytohepatitisbsurfaceantigen|anti-?hbs)$/),
        antiHbcTotal: qualitative(/^(antibodytohepatitisbcoreantigen|anti-?hbc(total)?)$/),
        antiHbcIgm: qualitative(/^(igmantibodytohepatitisbcoreantigen|anti-?hbcigm)$/),
        hbeag: qualitative(/^(hepatitisbeantigen|hbeag)$/),
        antiHbe: qualitative(/^(antibodytohepatitisbeantigen|anti-?hbe)$/),
        antiHcv: qualitative(/^(antibodytohepatitiscvirus|anti-?hcv)$/),
        hcv: qualitative(/^(hepatitisc(qualitative)?|hcv)$/),
        cea: /^(carcinoembryonicantigen|cea)$/,
        ca153: /^ca15-?3(breast)?$/,
        psa: /^(psa|psatotal|totalpsa)(prostate)?$/,
        bloodType: {
            pattern: /^(bloodtype|bloodtyping|bloodgroup|abo)$/,
            qualitative: true,
            freeText: 'raw',
        },
        pt: /^(ptpatient|pt|prothrombintime)$/,
        ptActivity: /^(ptpercentactivity|pt%activity|%activity)$/,
        inr: /^(ptinr|inr)$/,
        aptt: /^(apttpatient|aptt|ptt)$/,
        fibrinogen: /^(fibpatient|fib|fibrinogen)$/,
        bleedingTime: {
            pattern: /^(bleedingtime|bt)$/,
            qualitative: true,
            parseValue: parseBleedingTime,
        },
    },
    output: [
        { kind: 'lab', key: 'sarsCov2', label: 'SARS-CoV-2' },
        { kind: 'lab', key: 'fluA', label: 'Influenza A' },
        { kind: 'lab', key: 'fluB', label: 'Influenza B' },
        { kind: 'lab', key: 'dengueNs1', label: 'NS1 Ag', group: 'Dengue' },
        { kind: 'lab', key: 'dengueIgm', label: 'IgM Ab', group: 'Dengue' },
        { kind: 'lab', key: 'dengueIgg', label: 'IgG Ab', group: 'Dengue' },
        { kind: 'lab', key: 'antiHavIgm', label: 'Anti-HAV IgM' },
        { kind: 'lab', key: 'hbsag', label: 'HBsAg' },
        // A reactive Anti-HBs means immunity, so it isn't flagged
        { kind: 'lab', key: 'antiHbs', label: 'Anti-HBs', showIndicator: false },
        { kind: 'lab', key: 'antiHbcTotal', label: 'Anti-HBc Total' },
        { kind: 'lab', key: 'antiHbcIgm', label: 'Anti-HBc IgM' },
        { kind: 'lab', key: 'hbeag', label: 'HBeAg' },
        { kind: 'lab', key: 'antiHbe', label: 'Anti-HBe' },
        { kind: 'lab', key: 'antiHcv', label: 'Anti-HCV' },
        { kind: 'lab', key: 'hcv', label: 'HCV' },
        { kind: 'lab', key: 'cea', label: 'CEA' },
        { kind: 'lab', key: 'ca153', label: 'CA15-3' },
        { kind: 'lab', key: 'psa', label: 'PSA' },
        { kind: 'lab', key: 'bloodType', label: 'Blood typing' },
        { kind: 'lab', key: 'pt', label: 'PT' },
        { kind: 'lab', key: 'ptActivity', label: '%Act' },
        { kind: 'lab', key: 'inr', label: 'INR' },
        { kind: 'lab', key: 'aptt', label: 'APTT' },
        { kind: 'lab', key: 'fibrinogen', label: 'Fibrinogen' },
        { kind: 'lab', key: 'bleedingTime', label: 'Bleeding time' },
    ],
};
