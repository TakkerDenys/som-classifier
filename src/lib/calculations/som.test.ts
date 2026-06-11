import {describe, expect, it} from 'vitest';
import {classify, trainSom} from './som';
import {
    applyNormalization,
    computeNormalization,
    euclidean,
    majorityVote,
    parseCsv,
} from '../utils';
import {IRIS_DATASET} from '../data/iris';
import type {SomConfig} from '../types';

describe('хелпери', () => {
    it('euclidean: (0,0)→(3,4) = 5', () => {
        expect(euclidean([0, 0], [3, 4])).toBe(5);
    });

    it('minmax-нормалізація масштабує у [0,1]', () => {
        const samples = [{features: [0]}, {features: [5]}, {features: [10]}];
        const params = computeNormalization(samples, 'minmax');
        expect(applyNormalization([0], params)).toEqual([0]);
        expect(applyNormalization([10], params)).toEqual([1]);
        expect(applyNormalization([5], params)).toEqual([0.5]);
    });

    it('z-score: стала ознака → 0 (без ділення на нуль)', () => {
        const samples = [{features: [7]}, {features: [7]}];
        const params = computeNormalization(samples, 'zscore');
        expect(applyNormalization([7], params)).toEqual([0]);
    });

    // Регресія на BUG-001: великий набір не валить нормалізацію (раніше Math.min(...)
    // кидав RangeError на ~200k+ елементів).
    it('minmax не падає на великому наборі (200k зразків)', () => {
        const samples = Array.from({length: 200_000}, (_, i) => ({features: [i]}));
        const params = computeNormalization(samples, 'minmax');
        expect(params.a[0]).toBe(0);
        expect(params.b[0]).toBe(199_999);
    });

    it('majorityVote повертає найчастішу мітку', () => {
        expect(majorityVote(['a', 'b', 'a'])).toBe('a');
        expect(majorityVote([])).toBeUndefined();
    });

    it('parseCsv читає заголовок, ознаки та мітку', () => {
        const {samples, featureNames} = parseCsv('f1,f2,label\n1,2,A\n3,4,B');
        expect(featureNames).toEqual(['f1', 'f2']);
        expect(samples).toEqual([
            {features: [1, 2], label: 'A'},
            {features: [3, 4], label: 'B'},
        ]);
    });

    it('parseCsv кидає зрозумілу помилку на нечисловій ознаці', () => {
        expect(() => parseCsv('f1,f2,label\n1,abc,A')).toThrow(/не є числом/);
    });
});

describe('trainSom (рушій SOM)', () => {
    const config: SomConfig = {
        rows: 8,
        cols: 8,
        alpha0: 0.5,
        sigma0: 3,
        epochs: 100,
        normalization: 'minmax',
        seed: 42,
    };

    it('знижує помилку квантизації від першої до останньої епохи', () => {
        const result = trainSom(IRIS_DATASET.samples, config, IRIS_DATASET.featureNames);
        const first = result.metrics[0].quantizationError;
        const last = result.metrics[result.metrics.length - 1].quantizationError;
        expect(last).toBeLessThan(first);
    });

    it('дає притомну точність класифікації на Iris (> 0.8)', () => {
        const result = trainSom(IRIS_DATASET.samples, config, IRIS_DATASET.featureNames);
        expect(result.accuracy).toBeGreaterThan(0.8);
    });

    it('результат відтворюваний за однакового зерна', () => {
        const a = trainSom(IRIS_DATASET.samples, config);
        const b = trainSom(IRIS_DATASET.samples, config);
        expect(a.quantizationError).toBe(b.quantizationError);
    });

    it('розмічує нейрони класами набору й заповнює hit map', () => {
        const result = trainSom(IRIS_DATASET.samples, config, IRIS_DATASET.featureNames);
        expect(result.classes).toEqual(['setosa', 'versicolor', 'virginica']);
        const totalHits = result.neurons.reduce((sum, n) => sum + n.hits, 0);
        expect(totalHits).toBe(IRIS_DATASET.samples.length);
    });

    it('classify повертає мітку для відомого зразка setosa', () => {
        const result = trainSom(IRIS_DATASET.samples, config, IRIS_DATASET.featureNames);
        const label = classify(result.neurons, [5.1, 3.5, 1.4, 0.2], result.normalization);
        expect(label).toBe('setosa');
    });

    it('кидає україномовну помилку на порожньому наборі', () => {
        expect(() => trainSom([], config)).toThrow(/порожній/);
    });
});
