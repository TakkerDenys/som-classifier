import type {
    DataSample,
    Neuron,
    NormalizationParams,
    SomConfig,
    SomResult,
    TrainingMetric,
} from '../types';
import {
    applyNormalization,
    computeNormalization,
    createSeededRng,
    euclidean,
    majorityVote,
} from '../utils';

// Індекс нейрона в row-major масиві сітки.
function indexAt(row: number, col: number, cols: number): number {
    return row * cols + col;
}

// Відстань на сітці між позиціями двох нейронів (для впливу сусідства).
function gridDistance(a: Neuron, b: Neuron): number {
    return Math.hypot(a.row - b.row, a.col - b.col);
}

// Функція сусідства: h = exp(-d² / (2σ²)).
function neighborhood(gridDist: number, sigma: number): number {
    return Math.exp(-(gridDist * gridDist) / (2 * sigma * sigma));
}

// BMU (Best Matching Unit) — нейрон з мінімальною відстанню до зразка.
function findBmu(neurons: Neuron[], sample: number[]): Neuron {
    let best = neurons[0];
    let bestDist = euclidean(sample, best.weights);
    for (let i = 1; i < neurons.length; i++) {
        const dist = euclidean(sample, neurons[i].weights);
        if (dist < bestDist) {
            best = neurons[i];
            bestDist = dist;
        }
    }
    return best;
}

// Ваги ініціалізуємо випадково в межах [min, max] нормалізованих даних по кожній
// ознаці — так стартові вектори лежать у тій самій області, що й зразки.
function initNeurons(
    rows: number,
    cols: number,
    normalized: number[][],
    rng: () => number,
): Neuron[] {
    const dim = normalized[0].length;
    const min = new Array<number>(dim).fill(Infinity);
    const max = new Array<number>(dim).fill(-Infinity);
    for (const vec of normalized) {
        for (let j = 0; j < dim; j++) {
            if (vec[j] < min[j]) min[j] = vec[j];
            if (vec[j] > max[j]) max[j] = vec[j];
        }
    }

    const neurons: Neuron[] = [];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const weights = new Array<number>(dim);
            for (let j = 0; j < dim; j++) {
                weights[j] = min[j] + rng() * (max[j] - min[j]);
            }
            neurons.push({row: r, col: c, weights, hits: 0});
        }
    }
    return neurons;
}

// Середня помилка квантизації: середня відстань від зразків до їхніх BMU.
function quantizationError(neurons: Neuron[], data: number[][]): number {
    let sum = 0;
    for (const x of data) {
        sum += euclidean(x, findBmu(neurons, x).weights);
    }
    return sum / data.length;
}

// U-matrix: для кожного нейрона — середня відстань ваг до сусідів (8-зв'язність).
// Високі значення позначають межі між кластерами.
function computeUMatrix(neurons: Neuron[], rows: number, cols: number): number[] {
    const result = new Array<number>(neurons.length);
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const self = neurons[indexAt(r, c, cols)];
            let sum = 0;
            let count = 0;
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    if (dr === 0 && dc === 0) continue;
                    const nr = r + dr;
                    const nc = c + dc;
                    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
                    sum += euclidean(self.weights, neurons[indexAt(nr, nc, cols)].weights);
                    count++;
                }
            }
            result[indexAt(r, c, cols)] = count === 0 ? 0 : sum / count;
        }
    }
    return result;
}

// Перевірка конфігурації та даних. Кидає зрозумілі україномовні помилки,
// щоб некоректний ввід не валив застосунок, а показував повідомлення.
function validate(samples: DataSample[], config: SomConfig): void {
    if (samples.length === 0) {
        throw new Error('Набір даних порожній — немає зразків для навчання');
    }
    if (!Number.isInteger(config.rows) || !Number.isInteger(config.cols) ||
        config.rows < 1 || config.cols < 1) {
        throw new Error('Розмір сітки має бути цілими додатними числами');
    }
    if (!Number.isInteger(config.epochs) || config.epochs < 1) {
        throw new Error('Кількість епох має бути цілим числом не менше 1');
    }
    if (!(config.alpha0 > 0)) {
        throw new Error('Швидкість навчання α₀ має бути додатною');
    }
    if (!(config.sigma0 > 0)) {
        throw new Error('Радіус сусідства σ₀ має бути додатним');
    }
    const dim = samples[0].features.length;
    if (dim === 0) {
        throw new Error('Зразки не містять жодної ознаки');
    }
    if (samples.some((s) => s.features.length !== dim)) {
        throw new Error('Усі зразки повинні мати однакову кількість ознак');
    }
    if (samples.some((s) => s.features.some((v) => Number.isNaN(v)))) {
        throw new Error('Серед ознак є некоректні (нечислові) значення');
    }
}

// Навчання мережі Кохонена. Повертає повний результат із метриками,
// розміткою нейронів (класифікатор) та даними для візуалізацій.
export function trainSom(
    samples: DataSample[],
    config: SomConfig,
    featureNames: string[] = [],
): SomResult {
    validate(samples, config);

    const {rows, cols, alpha0, sigma0, epochs, normalization, seed = 1} = config;

    // Нормалізація обов'язкова: SOM працює на відстанях.
    const normParams = computeNormalization(samples, normalization);
    const data = samples.map((s) => applyNormalization(s.features, normParams));

    const rng = createSeededRng(seed);
    const neurons = initNeurons(rows, cols, data, rng);

    // Стала згасання: σ спадає від σ₀ до ~1 за час навчання; ту саму λ беремо для α.
    const lambda = sigma0 > 1 ? epochs / Math.log(sigma0) : epochs;

    const order = data.map((_, i) => i);
    const metrics: TrainingMetric[] = [];

    for (let t = 0; t < epochs; t++) {
        const alpha = alpha0 * Math.exp(-t / lambda);
        const sigma = sigma0 * Math.exp(-t / lambda);

        // Перемішуємо порядок зразків кожної епохи (Fisher–Yates на сидованому ГВЧ).
        for (let i = order.length - 1; i > 0; i--) {
            const j = Math.floor(rng() * (i + 1));
            [order[i], order[j]] = [order[j], order[i]];
        }

        for (const idx of order) {
            const x = data[idx];
            const bmu = findBmu(neurons, x);
            for (const neuron of neurons) {
                const h = neighborhood(gridDistance(bmu, neuron), sigma);
                if (h < 1e-6) continue; // далекі нейрони майже не оновлюються
                const w = neuron.weights;
                for (let j = 0; j < w.length; j++) {
                    w[j] += alpha * h * (x[j] - w[j]);
                }
            }
        }

        metrics.push({epoch: t + 1, quantizationError: quantizationError(neurons, data)});
    }

    // Розмітка нейронів голосуванням більшості + підрахунок hit map.
    const votesPerNeuron = new Map<number, string[]>();
    for (const neuron of neurons) neuron.hits = 0;

    samples.forEach((sample, i) => {
        const bmu = findBmu(neurons, data[i]);
        const key = indexAt(bmu.row, bmu.col, cols);
        bmu.hits++;
        if (sample.label !== undefined) {
            const list = votesPerNeuron.get(key) ?? [];
            list.push(sample.label);
            votesPerNeuron.set(key, list);
        }
    });

    for (const neuron of neurons) {
        const key = indexAt(neuron.row, neuron.col, cols);
        neuron.label = majorityVote(votesPerNeuron.get(key) ?? []);
    }

    // Точність класифікації на розміченому наборі (мітка BMU vs справжня мітка).
    const labeled = samples.filter((s) => s.label !== undefined);
    let accuracy: number | undefined;
    if (labeled.length > 0) {
        let correct = 0;
        samples.forEach((sample, i) => {
            if (sample.label === undefined) return;
            if (findBmu(neurons, data[i]).label === sample.label) correct++;
        });
        accuracy = correct / labeled.length;
    }

    const classes = Array.from(
        new Set(samples.map((s) => s.label).filter((l): l is string => l !== undefined)),
    ).sort();

    return {
        config,
        neurons,
        uMatrix: computeUMatrix(neurons, rows, cols),
        metrics,
        quantizationError: quantizationError(neurons, data),
        accuracy,
        featureNames,
        classes,
        normalization: normParams,
    };
}

// Класифікує новий зразок: нормалізує його тими самими параметрами й повертає
// мітку BMU (undefined, якщо BMU потрапив на нерозмічений нейрон).
export function classify(
    neurons: Neuron[],
    sample: number[],
    normParams: NormalizationParams,
): string | undefined {
    const x = applyNormalization(sample, normParams);
    return findBmu(neurons, x).label;
}
