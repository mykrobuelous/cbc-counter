// 📦 LIBRARIES IMPORT
import { twMerge } from 'tailwind-merge';
import { Calculator, Eraser } from 'lucide-react';

/* ===================================================================== */
/*🧩 CF_INPUT BOX - Textarea for raw lab results, with Calculate Data and Clear*/

interface Props {
    value: string;
    onChange: (value: string) => void;
    onCalculate: () => void;
    onClear: () => void;
    className?: string;
}

const CF_InputBox: React.FC<Props> = ({ value, onChange, onCalculate, onClear, className }) => {
    return (
        <section className={twMerge('flex flex-col gap-3', className)}>
            <label htmlFor="cbc-input" className="text-sm font-medium text-slate-700">
                Raw lab results
            </label>
            <textarea
                id="cbc-input"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={
                    'Paste CBC results here, e.g.\nWhite Blood Cell 11.03 4.8 - 10.8 10^3/uL'
                }
                spellCheck={false}
                className="text-primary-text min-h-40 w-full resize-y rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm leading-relaxed placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 focus:outline-none sm:min-h-72 sm:p-4"
            />
            <div className="flex gap-2">
                <button
                    type="button"
                    onClick={onCalculate}
                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 active:scale-95"
                >
                    <Calculator size={16} />
                    Calculate Data
                </button>
                <button
                    type="button"
                    onClick={onClear}
                    className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50"
                >
                    <Eraser size={16} />
                    Clear
                </button>
            </div>
        </section>
    );
};

export default CF_InputBox;
