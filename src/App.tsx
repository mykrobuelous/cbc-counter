// 📦 LIBRARIES IMPORT
import { twMerge } from 'tailwind-merge';

// 🧩 FEATURES
import CBCFormatter from '@/features/CBCFormater/CBCFormatter';

/* ===================================================================== */
/*🧩 APP - Main App Window*/

interface Props {
    className?: string;
}

const App: React.FC<Props> = ({ className }) => {
    return (
        <div className={twMerge('bg-background min-h-screen', className)}>
            <CBCFormatter />
        </div>
    );
};

export default App;
