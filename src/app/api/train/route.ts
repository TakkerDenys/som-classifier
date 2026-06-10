import {NextResponse} from 'next/server';
import {trainSom} from '@/lib/calculations/som';
import {appendLog} from '@/lib/server/logger';
import type {Dataset, SomConfig} from '@/lib/types';

// Навчання виконується на сервері (Node runtime), щоб поряд вести реальний .log.
export const runtime = 'nodejs';

export async function POST(request: Request): Promise<Response> {
    try {
        const body = (await request.json()) as {config?: SomConfig; dataset?: Dataset};
        const {config, dataset} = body;

        if (!config || !dataset || !Array.isArray(dataset.samples)) {
            await appendLog('ERROR', 'Навчання: некоректний запит (відсутні параметри або дані)');
            return NextResponse.json(
                {error: 'Некоректний запит: відсутні параметри мережі або набір даних'},
                {status: 400},
            );
        }

        await appendLog(
            'INFO',
            `Старт навчання: набір="${dataset.name}", зразків=${dataset.samples.length}, ` +
                `сітка=${config.rows}x${config.cols}, α₀=${config.alpha0}, σ₀=${config.sigma0}, ` +
                `епох=${config.epochs}, нормалізація=${config.normalization}`,
        );

        const result = trainSom(dataset.samples, config, dataset.featureNames);

        await appendLog(
            'INFO',
            `Навчання завершено: QE=${result.quantizationError.toFixed(4)}, ` +
                `точність=${result.accuracy !== undefined ? (result.accuracy * 100).toFixed(1) + '%' : 'н/д'}`,
        );

        return NextResponse.json({result});
    } catch (err) {
        // Некоректні дані не валять застосунок: логуємо й повертаємо зрозуміле повідомлення.
        const message = err instanceof Error ? err.message : 'Невідома помилка під час навчання';
        await appendLog('ERROR', `Помилка навчання: ${message}`);
        return NextResponse.json({error: message}, {status: 400});
    }
}
