import type {DataSample, NormalizationMethod, NormalizationParams} from './types';

// Евклідова відстань між двома векторами однакової довжини.
export function euclidean(a: number[], b: number[]): number {
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
        const d = a[i] - b[i];
        sum += d * d;
    }
    return Math.sqrt(sum);
}

// Обчислює параметри нормалізації по кожній ознаці на навчальному наборі.
// minmax → a=мінімум, b=максимум; zscore → a=середнє, b=стандартне відхилення.
// Зберігаються, щоб нові зразки нормалізувати так само, як навчальні.
export function computeNormalization(
    samples: DataSample[],
    method: NormalizationMethod,
): NormalizationParams {
    if (samples.length === 0) {
        throw new Error('Неможливо нормалізувати порожній набір даних');
    }

    const dim = samples[0].features.length;
    const a = new Array<number>(dim);
    const b = new Array<number>(dim);

    for (let j = 0; j < dim; j++) {
        const column = samples.map((s) => s.features[j]);

        if (method === 'minmax') {
            // Цикл замість Math.min(...column): spread падає на великих наборах
            // (RangeError на ~200k+ елементів).
            let min = column[0];
            let max = column[0];
            for (const v of column) {
                if (v < min) min = v;
                if (v > max) max = v;
            }
            a[j] = min;
            b[j] = max;
        } else {
            const mean = column.reduce((acc, v) => acc + v, 0) / column.length;
            const variance =
                column.reduce((acc, v) => acc + (v - mean) ** 2, 0) / column.length;
            a[j] = mean;
            b[j] = Math.sqrt(variance);
        }
    }

    return {method, a, b};
}

// Нормалізує один вектор за збереженими параметрами.
// range===0 (стала ознака) → 0, щоб уникнути ділення на нуль.
export function applyNormalization(
    features: number[],
    params: NormalizationParams,
): number[] {
    return features.map((value, j) => {
        if (params.method === 'minmax') {
            const range = params.b[j] - params.a[j];
            return range === 0 ? 0 : (value - params.a[j]) / range;
        }
        const std = params.b[j];
        return std === 0 ? 0 : (value - params.a[j]) / std;
    });
}

// Голосування більшості: найчастіша мітка зі списку (порожній → undefined).
// Так нейрону присвоюється клас за зразками, для яких він BMU.
export function majorityVote(labels: string[]): string | undefined {
    if (labels.length === 0) return undefined;

    const counts = new Map<string, number>();
    for (const label of labels) {
        counts.set(label, (counts.get(label) ?? 0) + 1);
    }

    let best: string | undefined;
    let bestCount = -1;
    for (const [label, count] of counts) {
        if (count > bestCount) {
            best = label;
            bestCount = count;
        }
    }
    return best;
}

// Детермінований ГВЧ (mulberry32) — однакове зерно дає однакову послідовність,
// тож ініціалізація ваг і результат навчання відтворювані.
export function createSeededRng(seed: number): () => number {
    let state = seed >>> 0;
    return function next(): number {
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// Парсить CSV: числові колонки ознак + остання колонка — мітка класу.
// Перший рядок вважається заголовком, якщо колонки ознак у ньому не числові.
export function parseCsv(text: string): {samples: DataSample[]; featureNames: string[]} {
    const lines = text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0);

    if (lines.length === 0) {
        throw new Error('Файл порожній — немає жодного рядка з даними');
    }

    const splitRow = (line: string) => line.split(/[,;\t]/).map((c) => c.trim());

    const firstRow = splitRow(lines[0]);
    if (firstRow.length < 2) {
        throw new Error(
            'Кожен рядок має містити щонайменше одну ознаку та колонку мітки, розділені комою',
        );
    }

    const featureCount = firstRow.length - 1;

    const firstRowIsHeader = firstRow
        .slice(0, featureCount)
        .some((cell) => cell === '' || Number.isNaN(Number(cell)));

    const featureNames = firstRowIsHeader
        ? firstRow.slice(0, featureCount)
        : Array.from({length: featureCount}, (_, i) => `Ознака ${i + 1}`);

    const dataLines = firstRowIsHeader ? lines.slice(1) : lines;
    if (dataLines.length === 0) {
        throw new Error('У файлі є заголовок, але немає рядків з даними');
    }

    const samples: DataSample[] = [];
    dataLines.forEach((line, index) => {
        const cells = splitRow(line);
        const rowNumber = index + 1 + (firstRowIsHeader ? 1 : 0);

        if (cells.length !== featureCount + 1) {
            throw new Error(
                `Рядок ${rowNumber}: очікується ${featureCount + 1} значень, а знайдено ${cells.length}`,
            );
        }

        const features = cells.slice(0, featureCount).map((cell, j) => {
            const num = Number(cell);
            if (cell === '' || Number.isNaN(num)) {
                throw new Error(
                    `Рядок ${rowNumber}, колонка «${featureNames[j]}»: «${cell}» не є числом`,
                );
            }
            return num;
        });

        const label = cells[featureCount];
        if (label === '') {
            throw new Error(`Рядок ${rowNumber}: відсутня мітка класу в останній колонці`);
        }

        samples.push({features, label});
    });

    return {samples, featureNames};
}
