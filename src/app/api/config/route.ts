import {NextResponse} from 'next/server';
import {readAppConfig, writeAppConfig} from '@/lib/server/appConfig';
import {appendLog} from '@/lib/server/logger';

export const runtime = 'nodejs';

// Повертає зовнішній конфіг (версія, кольори/мова, шляхи, дефолти мережі).
export async function GET(): Promise<Response> {
    try {
        const config = await readAppConfig();
        return NextResponse.json(config);
    } catch {
        await appendLog('ERROR', 'Не вдалося прочитати app.config.json');
        return NextResponse.json(
            {error: 'Не вдалося прочитати конфігурацію застосунку'},
            {status: 500},
        );
    }
}

// Зберігає редаговані поля (колір/мова) назад у файл.
export async function PUT(request: Request): Promise<Response> {
    try {
        const body = (await request.json()) as {ui?: {primaryColor?: string; language?: string}};
        const updated = await writeAppConfig({ui: body.ui});
        await appendLog(
            'INFO',
            `Оновлено налаштування: колір=${updated.ui.primaryColor}, мова=${updated.ui.language}`,
        );
        return NextResponse.json(updated);
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Невідома помилка';
        await appendLog('ERROR', `Не вдалося зберегти налаштування: ${message}`);
        return NextResponse.json({error: 'Не вдалося зберегти налаштування'}, {status: 400});
    }
}
