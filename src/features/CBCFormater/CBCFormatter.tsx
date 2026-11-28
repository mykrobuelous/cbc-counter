// 📦 LIBRARIES IMPORT
import { useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { FlaskConical } from 'lucide-react';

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
                'mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-10',
                className
            )}
        >
            <header className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-lg bg-zinc-800 text-zinc-300 sm:size-10">
                    <FlaskConical size={20} />
                </div>
                <h1 className="text-primary-text text-xl font-semibold sm:text-2xl">
                    CBC Formatter
                </h1>
            </header>

            <div className="flex flex-col gap-4">
                <CF_PatientInfo value={patient} onChange={setPatient} />
                <CF_InputBox
                    value={rawText}
                    onChange={setRawText}
                    onCalculate={handleCalculate}
                    onClear={handleClear}
                />
            </div>
            <CF_ResultsPanel key={calculationId} panels={panels} />
        </main>
    );
};

export default CBCFormatter;
