'use client';

import {useState} from 'react';
import {Input} from '@/components/ui/Input';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {useLabStore} from '@/store/lab.store';
import {calculateExample} from '@/lib/calculations/example';

export function InputForm() {
    const [value1, setValue1] = useState('');
    const [value2, setValue2] = useState('');
    const [errors, setErrors] = useState({value1: '', value2: ''});

    const setResult = useLabStore((state) => state.setResult);
    const setError = useLabStore((state) => state.setError);
    const setLoadingState = useLabStore((state) => state.setLoadingState);
    const loadingState = useLabStore((state) => state.loadingState);

    const validate = (): boolean => {
        const newErrors = {value1: '', value2: ''};
        let isValid = true;

        if (!value1 || isNaN(Number(value1))) {
            newErrors.value1 = 'Введіть коректне число';
            isValid = false;
        }

        if (!value2 || isNaN(Number(value2))) {
            newErrors.value2 = 'Введіть коректне число';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!validate()) return;

        try {
            setLoadingState('loading');

            const inputData = {
                value1: Number(value1),
                value2: Number(value2),
            };

            const result = calculateExample(inputData);

            setResult(result);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Невідома помилка';
            setError(errorMessage);
        }
    };

    const handleReset = () => {
        setValue1('');
        setValue2('');
        setErrors({value1: '', value2: ''});
        useLabStore.getState().reset();
    };

    const isLoading = loadingState === 'loading';

    return (
        <Card title="Введення даних">
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Значення 1"
                    type="number"
                    value={value1}
                    onChange={(e) => setValue1(e.target.value)}
                    error={errors.value1}
                    placeholder="Введіть перше число"
                    disabled={isLoading}
                />

                <Input
                    label="Значення 2"
                    type="number"
                    value={value2}
                    onChange={(e) => setValue2(e.target.value)}
                    error={errors.value2}
                    placeholder="Введіть друге число"
                    disabled={isLoading}
                />

                <div className="flex gap-3">
                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="flex-1"
                    >
                        {isLoading ? 'Обчислення...' : 'Обчислити'}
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