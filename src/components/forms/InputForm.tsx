'use client';

import {useState} from 'react';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {useLabStore} from '@/store/lab.store';
import {calculateStatistics} from '@/lib/calculations/statistics';

export function InputForm() {
    const [inputValue, setInputValue] = useState('');
    const [error, setError] = useState('');

    const setResult = useLabStore((state) => state.setResult);
    const setStoreError = useLabStore((state) => state.setError);
    const setLoadingState = useLabStore((state) => state.setLoadingState);
    const loadingState = useLabStore((state) => state.loadingState);

    // Парсинг рядка в масив чисел
    const parseNumbers = (text: string): number[] => {
        // Розділяємо по комах, пробілах, або новим рядкам
        const parts = text
            .split(/[\s,]+/)
            .map(part => part.trim())
            .filter(part => part.length > 0);

        return parts.map(part => Number(part));
    };

    // Валідація введення
    const validate = (): number[] | null => {
        if (!inputValue.trim()) {
            setError('Введіть числа');
            return null;
        }

        const numbers = parseNumbers(inputValue);

        if (numbers.length === 0) {
            setError('Не знайдено жодного числа');
            return null;
        }

        if (numbers.some(num => isNaN(num))) {
            setError('Всі значення повинні бути числами');
            return null;
        }

        setError('');
        return numbers;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const numbers = validate();
        if (!numbers) return;

        try {
            setLoadingState('loading');

            const result = calculateStatistics({numbers});

            setResult(result);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Невідома помилка';
            setStoreError(errorMessage);
        }
    };

    const handleReset = () => {
        setInputValue('');
        setError('');
        useLabStore.getState().reset();
    };

    const isLoading = loadingState === 'loading';

    return (
        <Card title="Введення даних">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="w-full">
                    <label
                        htmlFor="numbers-input"
                        className="block text-sm font-medium text-gray-700 mb-1"
                    >
                        Масив чисел
                    </label>
                    <textarea
                        id="numbers-input"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="Введіть числа через кому або пробіл&#10;Наприклад: 1, 2, 3, 4, 5&#10;або кожне число з нового рядка"
                        disabled={isLoading}
                        rows={6}
                        className={`
                              w-full px-3 py-2 border rounded-lg
                              focus:outline-none focus:ring-2 focus:ring-blue-500
                              disabled:bg-gray-100 disabled:cursor-not-allowed
                              resize-vertical
                              ${error ? 'border-red-500' : 'border-gray-300'}
                          `}
                    />
                    {error && (
                        <p className="mt-1 text-sm text-red-600">{error}</p>
                    )}
                    <p className="mt-1 text-sm text-gray-500">
                        Підтримується розділення: кома, пробіл, новий рядок
                    </p>
                </div>

                <div className="flex gap-3">
                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="flex-1"
                    >
                        {isLoading ? 'Обчислення...' : 'Розрахувати'}
                    </Button>

                    <Button
                        type="button"
                        variant="secondary"
                        onClick={handleReset}
                        disabled={isLoading}
                    >
                        Скинути
                    </Button>
                </div>
            </form>
        </Card>
    );
}