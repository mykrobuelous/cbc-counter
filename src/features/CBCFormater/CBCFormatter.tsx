// 📦 LIBRARIES IMPORT
import { useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Stethoscope } from 'lucide-react';

// 🧩 COMPONENTS
import CF_InputBox from './CF_InputBox';
import CF_PatientInfo from './CF_PatientInfo';
import CF_ResultsPanel from './CF_ResultsPanel';

// 🧾 TYPES
import type { PanelResult, PatientInfo } from './types/labTypes';
import { formatLabs } from './utils/labFormatter';

/* ===================================================================== */
/*🧩 CBC FORMATTER - Paste raw lab results, get a standardized summary*/

interface Props {
    className?: string;
}

const EMPTY_PATIENT: PatientInfo = { age: '', weightKg: '', heightCm: '', sex: '' };

const CBCFormatter: React.FC<Props> = ({ className }) => {
    const [patient, setPatient] = useState<PatientInfo>(EMPTY_PATIENT);
    const [rawText, setRawText] = useState('');
    const [panels, setPanels] = useState<PanelResult[] | null>(null);
    // Bumped on every calculation so the results panel rebuilds fresh each click
    const [calculationId, setCalculationId] = useState(0);

    /** Rebuilds the results from the text area and patient details as they are right now. */
    const handleCalculate = () => {
        setPanels(rawText.trim() === '' ? null : formatLabs(rawText, patient));
        setCalculationId((id) => id + 1);
    };

    const handleClear = () => {
        setPatient(EMPTY_PATIENT);
        setRawText('');
        setPanels(null);
        setCalculationId((id) => id + 1);
    };

    return (
        <main
            className={twMerge(
                'mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 py-6 sm:gap-6 sm:px-6 sm:py-10 lg:max-w-7xl',
                className
            )}
        >
            <header className="flex items-center gap-3 rounded-2xl bg-blue-600 p-4 text-white shadow-sm sm:gap-4 sm:p-5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15 sm:size-12">
                    <Stethoscope size={24} />
                </div>
                <div className="flex flex-col">
                    <h1 className="text-xl font-semibold sm:text-2xl">CBC Formatter</h1>
                    <p className="text-xs text-blue-100 sm:text-sm">
                        Paste lab results to get a clean, standardized summary
                    </p>
                </div>
            </header>

            {/* Stacked on mobile; inputs left and results right on desktop */}
            <div className="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_26rem]">
                <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:sticky lg:top-6">
                    <CF_PatientInfo value={patient} onChange={setPatient} />
                    <CF_InputBox
                        value={rawText}
                        onChange={setRawText}
                        onCalculate={handleCalculate}
                        onClear={handleClear}
                    />
                </div>
                <CF_ResultsPanel
                    key={calculationId}
                    panels={panels}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
                />
            </div>
        </main>
    );
};

export default CBCFormatter;
