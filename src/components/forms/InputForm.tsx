'use client';

import {useEffect, useState} from 'react';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {Input} from '@/components/ui/Input';
import {useLabStore} from '@/store/lab.store';
import {parseCsv} from '@/lib/utils';
import {parseModel} from '@/lib/model';
import {IRIS_DATASET} from '@/lib/data/iris';
import type {Dataset, NormalizationMethod, SomConfig, SomResult} from '@/lib/types';

type DatasetSource = 'iris' | 'csv';

// Значення полів тримаємо рядками: користувач може ввести будь-що,
// валідація перетворює їх на числа й повідомляє про помилки.
interface FormValues {
    rows: string;
    cols: string;
    alpha0: string;
    sigma0: string;
    epochs: string;
    normalization: NormalizationMethod;
}

const initialValues: FormValues = {
    rows: '8',
    cols: '8',
    alpha0: '0.5',
    sigma0: '3',
    epochs: '100',
    normalization: 'minmax',
};

export function InputForm() {
    const [values, setValues] = useState<FormValues>(initialValues);
    const [source, setSource] = useState<DatasetSource>('iris');
    const [csvDataset, setCsvDataset] = useState<Dataset | null>(null);
    const [csvError, setCsvError] = useState('');
    const [errors, setErrors] = useState<Partial<Record<keyof FormValues | 'dataset', string>>>({});
    const [modelError, setModelError] = useState('');

    const setConfig = useLabStore((state) => state.setConfig);
    const setDataset = useLabStore((state) => state.setDataset);
    const setResult = useLabStore((state) => state.setResult);
    const setStoreError = useLabStore((state) => state.setError);
    const setLoadingState = useLabStore((state) => state.setLoadingState);
    const loadingState = useLabStore((state) => state.loadingState);
    const isLoading = loadingState === 'loading';

    // Підтягуємо стартові значення з зовнішнього конфіга (читається на сервері).
    useEffect(() => {
        fetch('/api/config')
            .then((res) => (res.ok ? res.json() : null))
            .then((cfg) => {
                if (!cfg?.defaults) return;
                const d = cfg.defaults;
                setValues({
                    rows: String(d.rows),
                    cols: String(d.cols),
                    alpha0: String(d.alpha0),
                    sigma0: String(d.sigma0),
                    epochs: String(d.epochs),
                    normalization: d.normalization,
                });
            })
            .catch(() => {
                // Якщо конфіг недоступний — лишаємо вшиті значення за замовчуванням.
            });
    }, []);

    const update = (field: keyof FormValues, value: string) =>
        setValues((prev) => ({...prev, [field]: value}));

    // Читаємо завантажений CSV-файл і парсимо його у набір даних.
    const handleCsvUpload = async (file: File) => {
        try {
            const text = await file.text();
            const {samples, featureNames} = parseCsv(text);
            setCsvDataset({name: file.name, featureNames, samples});
            setCsvError('');
        } catch (err) {
            setCsvDataset(null);
            setCsvError(err instanceof Error ? err.message : 'Не вдалося прочитати файл');
        }
    };

    // Валідація параметрів мережі: цілі/додатні числа у розумних межах.
    const validate = (): {config: SomConfig; dataset: Dataset} | null => {
        const next: Partial<Record<keyof FormValues | 'dataset', string>> = {};

        const intInRange = (raw: string, min: number, max: number): number | null => {
            const n = Number(raw);
            if (raw.trim() === '' || !Number.isInteger(n) || n < min || n > max) return null;
            return n;
        };
        const floatInRange = (raw: string, min: number, max: number): number | null => {
            const n = Number(raw);
            if (raw.trim() === '' || Number.isNaN(n) || n <= min || n > max) return null;
            return n;
        };

        const rows = intInRange(values.rows, 1, 50);
        if (rows === null) next.rows = 'Ціле число від 1 до 50';
        const cols = intInRange(values.cols, 1, 50);
        if (cols === null) next.cols = 'Ціле число від 1 до 50';
        const epochs = intInRange(values.epochs, 1, 5000);
        if (epochs === null) next.epochs = 'Ціле число від 1 до 5000';
        const alpha0 = floatInRange(values.alpha0, 0, 1);
        if (alpha0 === null) next.alpha0 = 'Число у діапазоні (0; 1]';
        const sigma0 = floatInRange(values.sigma0, 0, 100);
        if (sigma0 === null) next.sigma0 = 'Число у діапазоні (0; 100]';

        const dataset = source === 'iris' ? IRIS_DATASET : csvDataset;
        if (!dataset) next.dataset = 'Завантажте коректний CSV-файл із даними';

        setErrors(next);
        if (Object.keys(next).length > 0 || !dataset) return null;

        return {
            config: {
                rows: rows!,
                cols: cols!,
                alpha0: alpha0!,
                sigma0: sigma0!,
                epochs: epochs!,
                normalization: values.normalization,
                seed: 42,
            },
            dataset,
        };
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const validated = validate();
        if (!validated) return;

        const {config, dataset} = validated;
        setConfig(config);
        setDataset(dataset);

        try {
            // Навчання виконує сервер (/api/train): там само ведеться реальний .log.
            setLoadingState('loading');
            const res = await fetch('/api/train', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({config, dataset}),
            });
            const data = (await res.json()) as {result?: SomResult; error?: string};
            if (!res.ok || !data.result) {
                throw new Error(data.error ?? 'Не вдалося навчити мережу на сервері');
            }
            setResult(data.result);
        } catch (err) {
            setStoreError(err instanceof Error ? err.message : 'Невідома помилка під час навчання');
        }
    };

    // Завантаження раніше збереженої моделі з файлу та відновлення результату.
    const handleLoadModel = async (file: File) => {
        try {
            const text = await file.text();
            const result = parseModel(text);
            setModelError('');
            setResult(result);
        } catch (err) {
            setModelError(err instanceof Error ? err.message : 'Не вдалося завантажити модель');
        }
    };

    const handleReset = () => {
        setValues(initialValues);
        setSource('iris');
        setCsvDataset(null);
        setCsvError('');
        setModelError('');
        setErrors({});
        useLabStore.getState().reset();
    };

    return (
        <Card title="Параметри мережі Кохонена">
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Вибір набору даних */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Набір даних
                    </label>
                    <select
                        value={source}
                        onChange={(e) => setSource(e.target.value as DatasetSource)}
                        disabled={isLoading}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                        <option value="iris">Iris (вбудований, 150 зразків, 3 класи)</option>
                        <option value="csv">Завантажити CSV</option>
                    </select>
                </div>

                {/* Завантаження CSV (лише для джерела "csv") */}
                {source === 'csv' && (
                    <div>
                        <input
                            type="file"
                            accept=".csv,text/csv"
                            disabled={isLoading}
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) void handleCsvUpload(file);
                            }}
                            className="block w-full text-sm text-gray-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-600 file:text-white hover:file:bg-blue-700"
                        />
                        {csvError && <p className="mt-1 text-sm text-red-600">{csvError}</p>}
                        {csvDataset && (
                            <p className="mt-1 text-sm text-green-700">
                                Завантажено «{csvDataset.name}»: {csvDataset.samples.length} зразків,{' '}
                                {csvDataset.featureNames.length} ознак
                            </p>
                        )}
                        <p className="mt-1 text-xs text-gray-500">
                            Формат: числові колонки ознак + остання колонка — мітка класу
                        </p>
                    </div>
                )}
                {errors.dataset && <p className="text-sm text-red-600">{errors.dataset}</p>}

                {/* Розмір сітки */}
                <div className="grid grid-cols-2 gap-3">
                    <Input
                        label="Рядків сітки"
                        type="number"
                        value={values.rows}
                        onChange={(e) => update('rows', e.target.value)}
                        error={errors.rows}
                        disabled={isLoading}
                    />
                    <Input
                        label="Стовпців сітки"
                        type="number"
                        value={values.cols}
                        onChange={(e) => update('cols', e.target.value)}
                        error={errors.cols}
                        disabled={isLoading}
                    />
                </div>

                {/* Параметри навчання */}
                <div className="grid grid-cols-2 gap-3">
                    <Input
                        label="Швидкість α₀"
                        type="number"
                        step="0.01"
                        value={values.alpha0}
                        onChange={(e) => update('alpha0', e.target.value)}
                        error={errors.alpha0}
                        helperText="0 < α₀ ≤ 1"
                        disabled={isLoading}
                    />
                    <Input
                        label="Радіус σ₀"
                        type="number"
                        step="0.1"
                        value={values.sigma0}
                        onChange={(e) => update('sigma0', e.target.value)}
                        error={errors.sigma0}
                        helperText="0 < σ₀ ≤ 100"
                        disabled={isLoading}
                    />
                </div>

                <Input
                    label="Кількість епох"
                    type="number"
                    value={values.epochs}
                    onChange={(e) => update('epochs', e.target.value)}
                    error={errors.epochs}
                    disabled={isLoading}
                />

                {/* Метод нормалізації */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Нормалізація
                    </label>
                    <select
                        value={values.normalization}
                        onChange={(e) => update('normalization', e.target.value)}
                        disabled={isLoading}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                        <option value="minmax">Min-Max (у діапазон [0; 1])</option>
                        <option value="zscore">Z-score (середнє 0, відхилення 1)</option>
                    </select>
                </div>

                <div className="flex gap-3 pt-2">
                    <Button type="submit" disabled={isLoading} className="flex-1">
                        {isLoading ? 'Навчання...' : 'Навчати мережу'}
                    </Button>
                    <Button type="button" variant="secondary" onClick={handleReset} disabled={isLoading}>
                        Скинути
                    </Button>
                </div>

                {/* Завантаження раніше збереженої моделі (альтернатива навчанню) */}
                <div className="pt-2 border-t border-gray-200">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        📂 Завантажити збережену модель
                    </label>
                    <input
                        type="file"
                        accept=".json,application/json"
                        disabled={isLoading}
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) void handleLoadModel(file);
                        }}
                        className="block w-full text-sm text-gray-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-gray-200 hover:file:bg-gray-300"
                    />
                    {modelError && <p className="mt-1 text-sm text-red-600">{modelError}</p>}
                    <p className="mt-1 text-xs text-gray-500">
                        Відновлює результат навчання без повторного навчання
                    </p>
                </div>
            </form>
        </Card>
    );
}
