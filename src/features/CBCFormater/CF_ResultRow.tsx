// 📦 LIBRARIES IMPORT
import { twMerge } from 'tailwind-merge';
import type { LucideIcon } from 'lucide-react';

// 🧾 TYPES
import type { RangeStatus } from './types/labTypes';

/* ===================================================================== */
/*🧩 CF_RESULT ROW - One lab value as a table row: icon and test name, then the value*/

interface Props {
    icon: LucideIcon;
    label: string;
    value: string;
    indicator?: string;
    status?: RangeStatus;
    /** Spans both columns with the text under the label, for long text such as an interpretation. */
    wide?: boolean;
    className?: string;
}

const VALUE_COLORS: Record<RangeStatus, string> = {
    high: 'text-red-hue',
    low: 'text-blue-hue',
    normal: 'text-primary-text',
    unknown: 'text-primary-text',
};

const ROW_TINTS: Record<RangeStatus, string> = {
    high: 'bg-red-50/60',
    low: 'bg-blue-50/60',
    normal: '',
    unknown: '',
};

const CF_ResultRow: React.FC<Props> = ({
    icon: Icon,
    label,
    value,
    indicator = '',
    status = 'unknown',
    wide = false,
    className,
}) => {
    // Only color the value when an indicator is shown, so the row matches the copied text
    const flagged = indicator !== '';
    const valueColor = flagged ? VALUE_COLORS[status] : VALUE_COLORS.normal;

    const name = (
        <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600">
                <Icon size={16} strokeWidth={1.75} />
            </span>
            <span className="text-slate-700">{label}</span>
        </div>
    );

    if (wide) {
        return (
            <tr className={className}>
                <td colSpan={2} className="px-3 py-2.5 sm:px-4">
                    {name}
                    <p className="mt-1.5 pl-9.5 leading-snug text-slate-700">{value + indicator}</p>
                </td>
            </tr>
        );
    }

    return (
        <tr className={twMerge(flagged && ROW_TINTS[status], className)}>
            <td className="px-3 py-2 sm:px-4">{name}</td>
            <td
                className={twMerge(
                    'px-3 py-2 text-right font-semibold whitespace-nowrap tabular-nums sm:px-4',
                    valueColor
                )}
            >
                {value + indicator}
            </td>
        </tr>
    );
};

export default CF_ResultRow;
