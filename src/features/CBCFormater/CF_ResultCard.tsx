// 📦 LIBRARIES IMPORT
import { twMerge } from 'tailwind-merge';
import type { LucideIcon } from 'lucide-react';

// 🧾 TYPES
import type { RangeStatus } from './types/labTypes';

/* ===================================================================== */
/*🧩 CF_RESULT CARD - One lab value with its icon and label*/

interface Props {
    icon: LucideIcon;
    label: string;
    value: string;
    indicator?: string;
    status?: RangeStatus;
    /** Spans the whole grid row with smaller text, for long text such as an interpretation. */
    wide?: boolean;
    className?: string;
}

const VALUE_COLORS: Record<RangeStatus, string> = {
    high: 'text-red-hue',
    low: 'text-blue-hue',
    normal: 'text-primary-text',
    unknown: 'text-primary-text',
};

const CF_ResultCard: React.FC<Props> = ({
    icon: Icon,
    label,
    value,
    indicator = '',
    status = 'unknown',
    wide = false,
    className,
}) => {
    // Only color the value when an indicator is shown, so the card matches the copied text
    const valueColor = indicator ? VALUE_COLORS[status] : VALUE_COLORS.normal;

    return (
        <div
            className={twMerge(
                'flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/60 p-2.5 sm:gap-3 sm:p-3',
                wide && 'col-span-full',
                className
            )}
        >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-zinc-400 sm:size-11">
                <Icon size={20} strokeWidth={1.75} />
            </div>
            <div className="flex min-w-0 flex-col">
                <span
                    className={twMerge(
                        'text-base leading-tight font-semibold wrap-anywhere sm:text-xl',
                        wide && 'text-sm leading-snug font-normal sm:text-sm',
                        valueColor
                    )}
                >
                    {value + indicator}
                </span>
                <span className="text-xs text-zinc-400">{label}</span>
            </div>
        </div>
    );
};

export default CF_ResultCard;
