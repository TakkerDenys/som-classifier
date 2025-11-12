import {create} from 'zustand';
import type {InputData, CalculationResult, LoadingState} from '@/lib/types';

interface LabStore {
    inputData: InputData | null;
    result: CalculationResult | null;
    loadingState: LoadingState;
    error: string | null;

    setInputData: (data: InputData) => void;
    setResult: (result: CalculationResult) => void;
    setLoadingState: (state: LoadingState) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

const initialState = {
    inputData: null,
    result: null,
    loadingState: 'idle' as LoadingState,
    error: null,
};

export const useLabStore = create<LabStore>((set) => ({
    ...initialState,

    setInputData: (data) => set({inputData: data}),

    setResult: (result) => set({
        result,
        loadingState: 'success',
        error: null
    }),

    setLoadingState: (state) => set({loadingState: state}),

    setError: (error) => set({
        error,
        loadingState: 'error'
    }),

    reset: () => set(initialState),
}));