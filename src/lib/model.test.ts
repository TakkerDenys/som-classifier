import {describe, expect, it} from 'vitest';
import {parseModel, serializeModel} from './model';
import {trainSom} from './calculations/som';
import {IRIS_DATASET} from './data/iris';
import type {SomConfig} from './types';

const config: SomConfig = {
    rows: 6, cols: 6, alpha0: 0.5, sigma0: 2, epochs: 30, normalization: 'minmax', seed: 1,
};
const result = trainSom(IRIS_DATASET.samples, config, IRIS_DATASET.featureNames);

describe('модель: збереження та завантаження', () => {
    it('round-trip зберігає ключові поля моделі', () => {
        const restored = parseModel(serializeModel(result));
        expect(restored.neurons.length).toBe(result.neurons.length);
        expect(restored.quantizationError).toBe(result.quantizationError);
        expect(restored.classes).toEqual(result.classes);
        expect(restored.config).toEqual(result.config);
    });

    it('некоректний JSON → зрозуміла помилка', () => {
        expect(() => parseModel('не json')).toThrow(/JSON/);
    });

    it('JSON без формату моделі → зрозуміла помилка', () => {
        expect(() => parseModel('{"foo":1}')).toThrow(/модел/i);
    });

    it('пошкоджена модель (без neurons) → зрозуміла помилка', () => {
        const broken = JSON.stringify({format: 'som-model', result: {config: {}}});
        expect(() => parseModel(broken)).toThrow(/пошкоджена|структуру/i);
    });

    // Регресія на BUG-003: неповна модель (без metrics/uMatrix) має відхилятися,
    // інакше падали б візуалізації.
    it('модель без metrics/uMatrix → зрозуміла помилка', () => {
        const partial = JSON.stringify({
            format: 'som-model',
            result: {neurons: [], config, normalization: {}, classes: []},
        });
        expect(() => parseModel(partial)).toThrow(/пошкоджена|структуру/i);
    });
});
