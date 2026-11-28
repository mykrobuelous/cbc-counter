// 📦 LIBRARIES IMPORT
import { useEffect, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import {
    Activity,
    Calculator,
    Check,
    CircleDot,
    Copy,
    Droplet,
    Droplets,
    Layers,
    Percent,
    Shield,
    type LucideIcon,
} from 'lucide-react';

// 🧩 COMPONENTS
import CF_ResultCard from './CF_ResultCard';

// 🧾 TYPES
import type { CBCOutputKey, FormattedResult } from './types/cbcTypes';
import { toPlainText } from './utils/cbcParser';

/* ===================================================================== */
/*🧩 CF_RESULTS PANEL - Result cards grid and Copy button*/

interface Props {
    results: FormattedResult[] | null;
    className?: string;
}

const ICONS: Record<CBCOutputKey, LucideIcon> = {
    wbc: Shield,
    hgb: Droplet,
    mcv: CircleDot,
    mch: Layers,
    mchc: Droplets,
    mentzer: Calculator,
    hct: Activity,
    plt: Layers,
    neutPct: Percent,
    lymphPct: Percent,
};

const COPIED_DURATION_MS = 2000;

const CF_ResultsPanel: React.FC<Props> = ({ results, className }) => {
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(false), COPIED_DURATION_MS);
        return () => clearTimeout(timer);
    }, [copied]);

    const handleCopy = async () => {
        if (!results?.length) return;
        try {
            await navigator.clipboard.writeText(toPlainText(results));
            setCopied(true);
        } catch {
            setCopied(false);
        }
    };

    return (
        <section className={twMerge('flex flex-col gap-3', className)}>
            <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm text-zinc-400">CBC</h2>
                <button
                    type="button"
                    onClick={handleCopy}
                    disabled={!results?.length}
                    className="flex items-center gap-2 rounded-lg border border-zinc-800 px-3 py-1.5 text-sm text-zinc-300 transition-colors hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-40"
                >
                    {copied ? <Check size={16} className="text-green-hue" /> : <Copy size={16} />}
                    {copied ? 'Copied!' : 'Copy Results'}
                </button>
            </div>

            {results && results.length === 0 ? (
                <p className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-sm text-zinc-500">
                    No recognized CBC results found in the pasted text.
                </p>
            ) : results ? (
                <div className="grid grid-cols-2 gap-2 transition-opacity duration-300 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5 starting:opacity-0">
                    {results.map((result) => (
                        <CF_ResultCard
                            key={result.key}
                            icon={ICONS[result.key]}
                            label={result.label}
                            value={result.value}
                            indicator={result.indicator}
                            status={result.status}
                        />
                    ))}
                </div>
            ) : (
                <p className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-sm text-zinc-500">
                    Paste lab results above and press Calculate Data.
                </p>
            )}
        </section>
    );
};

export default CF_ResultsPanel;
