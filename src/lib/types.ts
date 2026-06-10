// Тип методу нормалізації вхідних ознак.
// SOM працює на відстанях, тому нормалізація обов'язкова (не опційна).
export type NormalizationMethod = 'minmax' | 'zscore';

// Один зразок даних: вектор числових ознак + (опційно) мітка класу.
// Мітка потрібна для перетворення SOM у класифікатор (голосування більшості).
export interface DataSample {
    features: number[];
    label?: string;
}

// Набір даних разом з метаінформацією (для UI та звітів).
export interface Dataset {
    name: string;           // людська назва (напр. "Iris" або ім'я CSV-файлу)
    featureNames: string[]; // підписи колонок ознак
    samples: DataSample[];
}

// Параметри навчання мережі Кохонена ("параметри мережі" у вимогах лабораторної).
export interface SomConfig {
    rows: number;                    // висота сітки нейронів
    cols: number;                    // ширина сітки нейронів
    alpha0: number;                  // початкова швидкість навчання α₀
    sigma0: number;                  // початковий радіус сусідства σ₀
    epochs: number;                  // кількість епох
    normalization: NormalizationMethod;
    seed?: number;                   // зерно ГВЧ для відтворюваності результату
}

// Один нейрон сітки.
export interface Neuron {
    row: number;
    col: number;
    weights: number[]; // ваговий вектор тієї ж розмірності, що й ознаки
    label?: string;    // мітка після розмітки голосуванням більшості
    hits: number;      // скільки навчальних зразків мають цей нейрон за BMU (hit map)
}

// Параметри нормалізації, збережені після навчання,
// щоб нові зразки нормалізувати точно так само, як навчальні.
export interface NormalizationParams {
    method: NormalizationMethod;
    // Для minmax: a=min, b=max по кожній ознаці.
    // Для zscore: a=mean, b=std по кожній ознаці.
    a: number[];
    b: number[];
}

// Точка кривої навчання: помилка квантизації на конкретній епосі.
export interface TrainingMetric {
    epoch: number;
    quantizationError: number;
}

// Повний результат навчання SOM (повертається рушієм і серіалізується в JSON).
export interface SomResult {
    config: SomConfig;                  // якими параметрами навчали
    neurons: Neuron[];                  // сітка нейронів (row-major)
    uMatrix: number[];                  // U-matrix (по нейрону, row-major) — межі кластерів
    metrics: TrainingMetric[];          // крива навчання (QE по епохах)
    quantizationError: number;          // фінальний QE
    accuracy?: number;                  // точність класифікації на розміченому наборі (0..1)
    featureNames: string[];             // підписи ознак
    classes: string[];                  // унікальні мітки класів
    normalization: NormalizationParams; // параметри нормалізації для класифікації нових зразків
}

// Стан асинхронної операції навчання (використовується у store та UI).
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

// Структура зовнішнього конфіг-файлу app.config.json (вимога лабораторної:
// версія, шляхи, колір/мова UI та параметри мережі винесені у файл).
export interface AppConfig {
    version: string;
    ui: {
        primaryColor: string;
        language: string;
    };
    paths: {
        logFile: string;
        defaultExportName: string;
    };
    defaults: {
        rows: number;
        cols: number;
        alpha0: number;
        sigma0: number;
        epochs: number;
        normalization: NormalizationMethod;
    };
}