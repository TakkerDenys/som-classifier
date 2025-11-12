import type {InputData, CalculationResult} from '../types';

export function calculateExample(data: InputData): CalculationResult {
    if (typeof data.value1 !== 'number' || typeof data.value2 !== 'number') {
        throw new Error('Некоректні вхідні дані');
    }

    if (isNaN(data.value1) || isNaN(data.value2)) {
        throw new Error('Значення повинні бути числами');
    }

    const result = data.value1 + data.value2;

    const steps = [
        `Крок 1: Отримано value1 = ${data.value1}`,
        `Крок 2: Отримано value2 = ${data.value2}`,
        `Крок 3: Результат = ${data.value1} + ${data.value2} = ${result}`,
    ];

    return {
        result,
        steps,
    };
}

export function validateInput(value: unknown): value is number {
    return typeof value === 'number' && !isNaN(value);
}