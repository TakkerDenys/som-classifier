import type {SomResult} from './types';

// Маркер формату файлу збереженої моделі (щоб відрізняти від інших JSON).
const MODEL_FORMAT = 'som-model';

interface ModelFile {
    format: string;
    appVersion: string;
    savedAt: string;
    result: SomResult;
}

// Серіалізує навчену модель у JSON для збереження у файл.
export function serializeModel(result: SomResult, appVersion = '2.0.0'): string {
    const model: ModelFile = {
        format: MODEL_FORMAT,
        appVersion,
        savedAt: new Date().toISOString(),
        result,
    };
    return JSON.stringify(model, null, 2);
}

// Розбирає та валідує файл моделі; повертає результат навчання для відновлення.
// Кидає зрозумілі україномовні помилки, якщо файл некоректний.
export function parseModel(text: string): SomResult {
    let data: unknown;
    try {
        data = JSON.parse(text);
    } catch {
        throw new Error('Файл не є коректним JSON');
    }

    const model = data as Partial<ModelFile>;
    if (typeof data !== 'object' || data === null || model.format !== MODEL_FORMAT || !model.result) {
        throw new Error('Файл не є збереженою моделлю SOM');
    }

    // Перевіряємо всі поля, потрібні для відновлення та візуалізацій
    // (зокрема metrics і uMatrix — без них падали б крива навчання та U-matrix).
    const r = model.result as Partial<SomResult>;
    if (!Array.isArray(r.neurons) || !r.config || !r.normalization ||
        !Array.isArray(r.classes) || !Array.isArray(r.metrics) || !Array.isArray(r.uMatrix)) {
        throw new Error('Модель пошкоджена або має невідому структуру');
    }

    return model.result as SomResult;
}
