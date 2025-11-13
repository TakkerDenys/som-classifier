import type {InputData, CalculationResult} from '../types';

// Сортування масиву (потрібно для медіани)
function sortNumbers(numbers: number[]): number[] {
    return [...numbers].sort((a, b) => a - b);
}

// Обчислення суми
function calculateSum(numbers: number[]): number {
    return numbers.reduce((sum, num) => sum + num, 0);
}

// Обчислення середнього арифметичного
function calculateMean(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    return calculateSum(numbers) / numbers.length;
}

// Обчислення медіани
function calculateMedian(numbers: number[]): number {
    if (numbers.length === 0) return 0;

    const sorted = sortNumbers(numbers);
    const mid = Math.floor(sorted.length / 2);

    // Якщо парна кількість - середнє двох центральних
    if (sorted.length % 2 === 0) {
        return (sorted[mid - 1] + sorted[mid]) / 2;
    }

    // Якщо непарна - центральний елемент
    return sorted[mid];
}

// Обчислення дисперсії
function calculateVariance(numbers: number[], mean: number): number {
    if (numbers.length === 0) return 0;

    const squaredDiffs = numbers.map(num => Math.pow(num - mean, 2));
    return calculateSum(squaredDiffs) / numbers.length;
}

// Обчислення стандартного відхилення
function calculateStandardDeviation(variance: number): number {
    return Math.sqrt(variance);
}

// Головна функція - обчислює всі статистики
export function calculateStatistics(data: InputData): CalculationResult {
    const {numbers} = data;

    // Валідація
    if (!numbers || numbers.length === 0) {
        throw new Error('Масив чисел не може бути порожнім');
    }

    if (numbers.some(num => isNaN(num))) {
        throw new Error('Всі значення повинні бути коректними числами');
    }

    // Обчислення всіх метрик
    const sum = calculateSum(numbers);
    const mean = calculateMean(numbers);
    const median = calculateMedian(numbers);
    const variance = calculateVariance(numbers, mean);
    const standardDeviation = calculateStandardDeviation(variance);
    const min = Math.min(...numbers);
    const max = Math.max(...numbers);
    const count = numbers.length;

    // Кроки обчислень для відображення
    const steps = [
        `Кількість елементів: ${count}`,
        `Сума: ${sum.toFixed(2)}`,
        `Середнє арифметичне: ${sum.toFixed(2)} / ${count} = ${mean.toFixed(2)}`,
        `Медіана: ${median.toFixed(2)}`,
        `Дисперсія: ${variance.toFixed(4)}`,
        `Стандартне відхилення: √${variance.toFixed(4)} = ${standardDeviation.toFixed(4)}`,
        `Діапазон: від ${min} до ${max}`,
    ];

    return {
        count,
        sum,
        mean,
        median,
        variance,
        standardDeviation,
        min,
        max,
        steps,
    };
}