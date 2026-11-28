// 📦 LIBRARIES IMPORT
import { twMerge } from 'tailwind-merge';
import { ChevronDown } from 'lucide-react';

// 🧾 TYPES
import type { PatientInfo, Sex } from './types/labTypes';

/* ===================================================================== */
/*🧩 CF_PATIENT INFO - Age, weight, height and sex inputs*/

interface Props {
    value: PatientInfo;
    onChange: (value: PatientInfo) => void;
    className?: string;
}

const FIELD_CLASS =
    'text-primary-text h-10 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100 focus:outline-none';

const LABEL_CLASS = 'text-xs font-medium text-slate-600';

type NumberField = Exclude<keyof PatientInfo, 'sex'>;

const NUMBER_FIELDS: { key: NumberField; label: string; placeholder: string }[] = [
    { key: 'age', label: 'Age', placeholder: 'years' },
    { key: 'weightKg', label: 'Weight (kg)', placeholder: 'kg' },
    { key: 'heightCm', label: 'Height (cm)', placeholder: 'cm' },
];

const CF_PatientInfo: React.FC<Props> = ({ value, onChange, className }) => {
    const update = <K extends keyof PatientInfo>(key: K, fieldValue: PatientInfo[K]) =>
        onChange({ ...value, [key]: fieldValue });

    return (
        <section className={twMerge('grid grid-cols-2 gap-3 sm:grid-cols-4', className)}>
            {NUMBER_FIELDS.map(({ key, label, placeholder }) => (
                <div key={key} className="flex flex-col gap-1.5">
                    <label htmlFor={`patient-${key}`} className={LABEL_CLASS}>
                        {label}
                    </label>
                    <input
                        id={`patient-${key}`}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        value={value[key]}
                        onChange={(e) => update(key, e.target.value)}
                        placeholder={placeholder}
                        className={FIELD_CLASS}
                    />
                </div>
            ))}

            <div className="flex flex-col gap-1.5">
                <label htmlFor="patient-sex" className={LABEL_CLASS}>
                    Sex
                </label>
                <div className="relative">
                    <select
                        id="patient-sex"
                        value={value.sex}
                        onChange={(e) => update('sex', e.target.value as Sex)}
                        className={twMerge(
                            FIELD_CLASS,
                            'appearance-none pr-9',
                            value.sex === '' && 'text-slate-400'
                        )}
                    >
                        <option value="" className="bg-white text-slate-400">
                            Select
                        </option>
                        <option value="male" className="text-primary-text bg-white">
                            Male
                        </option>
                        <option value="female" className="text-primary-text bg-white">
                            Female
                        </option>
                    </select>
                    <ChevronDown
                        size={16}
                        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-slate-400"
                    />
                </div>
            </div>
        </section>
    );
};

export default CF_PatientInfo;
