import {promises as fs} from 'fs';
import path from 'path';
import {readAppConfig} from './appConfig';

type LogLevel = 'INFO' | 'ERROR';

// Дописує рядок у реальний .log файл на сервері (вимога лабораторної).
// Шлях береться з конфіга; теку logs/ створюємо за потреби.
// Помилка логування не повинна валити основний потік — тому try/catch.
export async function appendLog(level: LogLevel, message: string): Promise<void> {
    try {
        const config = await readAppConfig();
        const logFile = path.join(process.cwd(), config.paths.logFile);
        await fs.mkdir(path.dirname(logFile), {recursive: true});
        const line = `[${new Date().toISOString()}] [${level}] ${message}\n`;
        await fs.appendFile(logFile, line, 'utf-8');
    } catch {
        // Логування — допоміжна дія; її збій ігноруємо.
    }
}
