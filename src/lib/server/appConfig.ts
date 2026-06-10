import {promises as fs} from 'fs';
import path from 'path';
import type {AppConfig} from '../types';

// Серверний модуль (Node fs): читання та запис зовнішнього конфіг-файлу.
// Не імпортувати з клієнтських компонентів.
const CONFIG_PATH = path.join(process.cwd(), 'app.config.json');

export async function readAppConfig(): Promise<AppConfig> {
    const raw = await fs.readFile(CONFIG_PATH, 'utf-8');
    return JSON.parse(raw) as AppConfig;
}

// Оновлює лише редаговані поля (колір/мова) і зберігає файл назад.
export async function writeAppConfig(
    updates: {ui?: Partial<AppConfig['ui']>},
): Promise<AppConfig> {
    const current = await readAppConfig();
    const merged: AppConfig = {
        ...current,
        ui: {...current.ui, ...updates.ui},
    };
    await fs.writeFile(CONFIG_PATH, JSON.stringify(merged, null, 4) + '\n', 'utf-8');
    return merged;
}
