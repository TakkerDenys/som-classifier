export interface InputData {
    value1: number;
    value2: number;
}

export interface CalculationResult {
    result: number;
    steps?: string[];
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface ErrorState {
    message: string;
    code?: string;
}