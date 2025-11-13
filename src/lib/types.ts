export interface InputData {
    numbers: number[];
}

export interface CalculationResult {
    // Кількість елементів
    count: number;
    // Середнє арифметичне
    mean: number;
    // Медіана
    median: number;
    // Дисперсія
    variance: number;
    // Стандартне відхилення
    standardDeviation: number;
    // Мінімальне значення
    min: number;
    // Максимальне значення
    max: number;
    // Сума всіх елементів
    sum: number;
    // Кроки обчислень
    steps?: string[];
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface ErrorState {
    message: string;
    code?: string;
}