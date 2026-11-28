// 📦 LIBRARIES IMPORT
import { useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { FlaskConical } from 'lucide-react';

// 🧩 COMPONENTS
import CF_InputBox from './CF_InputBox';
import CF_ResultsPanel from './CF_ResultsPanel';

// 🧾 TYPES
import type { FormattedResult } from './types/cbcTypes';
import { formatResults, parseCBC } from './utils/cbcParser';

/* ===================================================================== */
/*🧩 CBC FORMATTER - Paste raw CBC results, get a standardized summary*/

interface Props {
    className?: string;
}

const CBCFormatter: React.FC<Props> = ({ className }) => {
    const [rawText, setRawText] = useState('');
    const [results, setResults] = useState<FormattedResult[] | null>(null);
    // Bumped on every calculation so the results panel rebuilds fresh each click
    const [calculationId, setCalculationId] = useState(0);

    /** Rebuilds the results from whatever is in the text area right now. */
    const handleCalculate = () => {
        setResults(rawText.trim() === '' ? null : formatResults(parseCBC(rawText)));
        setCalculationId((id) => id + 1);
    };

    const handleClear = () => {
        setRawText('');
        setResults(null);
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

            <CF_InputBox
                value={rawText}
                onChange={setRawText}
                onCalculate={handleCalculate}
                onClear={handleClear}
            />
            <CF_ResultsPanel key={calculationId} results={results} />
        </main>
    );
};

export default CBCFormatter;
