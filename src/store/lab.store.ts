import {create} from 'zustand';
import type {Dataset, LoadingState, SomConfig, SomResult} from '@/lib/types';

// Стартові параметри мережі (дублюють defaults з app.config.json).
// У Фазі 3 будуть підвантажуватись із зовнішнього конфіга через /api/config.
export const DEFAULT_CONFIG: SomConfig = {
    rows: 8,
    cols: 8,
    alpha0: 0.5,
    sigma0: 3,
    epochs: 100,
    normalization: 'minmax',
    seed: 42,
};

interface LabStore {
    config: SomConfig;
    dataset: Dataset | null;
    result: SomResult | null;
    loadingState: LoadingState;
    error: string | null;

    setConfig: (config: SomConfig) => void;
    setDataset: (dataset: Dataset) => void;
    setResult: (result: SomResult) => void;
    setLoadingState: (state: LoadingState) => void;
    setError: (error: string | null) => void;
    reset: () => void;
}

const initialState = {
    config: DEFAULT_CONFIG,
    dataset: null,
    result: null,
    loadingState: 'idle' as LoadingState,
    error: null,
};

export const useLabStore = create<LabStore>((set) => ({
    ...initialState,

    setConfig: (config) => set({config}),

    setDataset: (dataset) => set({dataset}),

    setResult: (result) => set({
        result,
        loadingState: 'success',
        error: null,
    }),

    setLoadingState: (state) => set({loadingState: state}),

    setError: (error) => set({
        error,
        loadingState: 'error',
    }),

    // reset зберігає поточний config (зручніше для повторних експериментів).
    reset: () => set((state) => ({...initialState, config: state.config})),
}));
