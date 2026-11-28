// 📦 LIBRARIES IMPORT
import { useEffect, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import {
    Activity,
    Beaker,
    Bone,
    Calculator,
    Check,
    CircleDot,
    Copy,
    Droplet,
    Droplets,
    FlaskConical,
    Layers,
    Percent,
    Shield,
    Sun,
    TestTube,
    Wind,
    Bug,
    Candy,
    HeartPulse,
    Microscope,
    Palette,
    ShieldCheck,
    TestTubes,
    Timer,
    Stethoscope,
    Thermometer,
    Zap,
    type LucideIcon,
} from 'lucide-react';

// 🧩 COMPONENTS
import CF_ResultRow from './CF_ResultRow';

// 🧾 TYPES
import type { FormattedResult, PanelResult } from './types/labTypes';
import { toPlainText } from './utils/labFormatter';

/* ===================================================================== */
/*🧩 CF_RESULTS PANEL - One results table per lab panel, and a Copy button for all*/

interface Props {
    panels: PanelResult[] | null;
    className?: string;
}

/** Icons for lab values. Calculated values always use the Calculator icon. */
const ICONS: Partial<Record<string, LucideIcon>> = {
    // CBC
    wbc: Shield,
    hgb: Droplet,
    mcv: CircleDot,
    mch: Layers,
    mchc: Droplets,
    hct: Activity,
    plt: Layers,
    neutPct: Percent,
    lymphPct: Percent,
    // Kidney
    crea: TestTube,
    bun: TestTube,
    bua: TestTube,
    // Electrolytes
    na: Zap,
    k: Zap,
    cl: Zap,
    co2: Wind,
    mg: Zap,
    ip: Zap,
    // Calcium
    ica: Bone,
    tca: Bone,
    // Liver
    alt: FlaskConical,
    ast: FlaskConical,
    alp: FlaskConical,
    ggt: FlaskConical,
    tb: Sun,
    db: Sun,
    ib: Sun,
    // Proteins
    tp: Layers,
    alb: Layers,
    glob: Layers,
    agRatio: Percent,
    // Pancreas and others
    amylase: Beaker,
    lipase: Beaker,
    nh3: Wind,
    // Glucose and lipids
    rbs: Candy,
    fbs: Candy,
    ketones: Candy,
    hba1c: Candy,
    totalChol: HeartPulse,
    tag: HeartPulse,
    hdl: HeartPulse,
    ldl: HeartPulse,
    vldl: HeartPulse,
    // Thyroid, iron, inflammation, cardiac
    tsh: Activity,
    ft4: Activity,
    ft3: Activity,
    ferritin: Droplet,
    iron: Droplet,
    tibc: Droplet,
    uibc: Droplet,
    retic: CircleDot,
    bnp: HeartPulse,
    tropI: HeartPulse,
    totalCk: HeartPulse,
    // Serology and markers
    sarsCov2: Bug,
    fluA: Bug,
    fluB: Bug,
    dengueNs1: Bug,
    dengueIgm: Bug,
    dengueIgg: Bug,
    antiHavIgm: ShieldCheck,
    hbsag: ShieldCheck,
    antiHbs: ShieldCheck,
    antiHbcTotal: ShieldCheck,
    antiHbcIgm: ShieldCheck,
    hbeag: ShieldCheck,
    antiHbe: ShieldCheck,
    antiHcv: ShieldCheck,
    hcv: ShieldCheck,
    bloodType: Droplets,
    // Coagulation
    pt: Timer,
    ptActivity: Timer,
    inr: Timer,
    aptt: Timer,
    fibrinogen: Timer,
    bleedingTime: Timer,
    // Urinalysis
    color: Palette,
    transparency: Palette,
    ph: TestTubes,
    sg: TestTubes,
    uaProtein: TestTubes,
    uaGlucose: TestTubes,
    leukocytes: TestTubes,
    uaBlood: TestTubes,
    uaRbc: Microscope,
    uaWbc: Microscope,
    bacteria: Microscope,
    sec: Microscope,
    // Stool exam
    stoolColor: Palette,
    consistency: Palette,
    seRbc: Microscope,
    seWbc: Microscope,
    seBacteria: Microscope,
    yeast: Microscope,
    // Blood gas
    abgPh: TestTubes,
    hco3: Wind,
    pco2: Wind,
    tco2: Wind,
    po2: Wind,
    so2: Wind,
    fio2: Wind,
    be: Wind,
    temp: Thermometer,
    lactate: Beaker,
    abgIca: Bone,
    abgNa: Zap,
    abgK: Zap,
};

/** Icons for calculated values that aren't plain numbers. */
const CALCULATED_ICONS: Partial<Record<string, LucideIcon>> = {
    abgInterpretation: Stethoscope,
};

const getIcon = (result: FormattedResult): LucideIcon =>
    result.calculated
        ? (CALCULATED_ICONS[result.key] ?? Calculator)
        : (ICONS[result.key] ?? FlaskConical);

const COPIED_DURATION_MS = 2000;

const EMPTY_STATE_CLASS =
    'rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500';

const CF_ResultsPanel: React.FC<Props> = ({ panels, className }) => {
    const [copied, setCopied] = useState(false);
    const hasResults = !!panels?.length;

    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(false), COPIED_DURATION_MS);
        return () => clearTimeout(timer);
    }, [copied]);

    const handleCopy = async () => {
        if (!panels?.length) return;
        try {
            await navigator.clipboard.writeText(toPlainText(panels));
            setCopied(true);
        } catch {
            setCopied(false);
        }
    };

    return (
        <section className={twMerge('flex flex-col gap-4', className)}>
            <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-800">Results</h2>
                <button
                    type="button"
                    onClick={handleCopy}
                    disabled={!hasResults}
                    className="flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    {copied ? <Check size={16} className="text-green-hue" /> : <Copy size={16} />}
                    {copied ? 'Copied!' : 'Copy Results'}
                </button>
            </div>

            {panels === null ? (
                <p className={EMPTY_STATE_CLASS}>
                    Paste lab results above and press Calculate Data.
                </p>
            ) : panels.length === 0 ? (
                <p className={EMPTY_STATE_CLASS}>
                    No recognized lab results found in the pasted text.
                </p>
            ) : (
                panels.map((panel) => (
                    <div key={panel.id} className="flex flex-col gap-2">
                        <h3 className="text-xs font-semibold tracking-wide text-blue-700 uppercase">
                            {panel.title}
                        </h3>
                        <div className="overflow-hidden rounded-xl border border-slate-200 transition-opacity duration-300 starting:opacity-0">
                            <table className="w-full text-sm">
                                <thead className="bg-slate-50 text-xs text-slate-500">
                                    <tr>
                                        <th
                                            scope="col"
                                            className="px-3 py-2 text-left font-medium sm:px-4"
                                        >
                                            Test
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-3 py-2 text-right font-medium sm:px-4"
                                        >
                                            Result
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {panel.results.map((result) => (
                                        <CF_ResultRow
                                            key={result.key}
                                            icon={getIcon(result)}
                                            label={
                                                result.group
                                                    ? `${result.group} ${result.label}`
                                                    : result.label
                                            }
                                            value={result.value}
                                            indicator={result.indicator}
                                            status={result.status}
                                            wide={result.wide}
                                        />
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ))
            )}
        </section>
    );
};

export default CF_ResultsPanel;
