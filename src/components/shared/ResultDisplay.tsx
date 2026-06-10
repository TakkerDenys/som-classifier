'use client';

import {Card} from '@/components/ui/Card';
import {useLabStore} from '@/store/lab.store';

// Мінімальна версія: показує статус і ключові метрики навчання.
// Повні візуалізації (карта SOM, U-matrix, hit map, крива навчання) — Фаза 4.
export function ResultDisplay() {
    const result = useLabStore((state) => state.result);
    const error = useLabStore((state) => state.error);
    const loadingState = useLabStore((state) => state.loadingState);

    if (loadingState === 'idle') {
        return (
            <Card title="Результати">
                <div className="text-center py-8 text-gray-500">
                    <p>Налаштуйте параметри та натисніть «Навчати мережу»</p>
                </div>
            </Card>
        );
    }

    if (loadingState === 'loading') {
        return (
            <Card title="Результати">
                <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Навчаємо мережу Кохонена...</p>
                </div>
            </Card>
        );
    }

    if (error) {
        return (
            <Card title="Результати">
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-800 font-medium">Помилка:</p>
                    <p className="text-red-600">{error}</p>
                </div>
            </Card>
        );
    }

    if (!result) {
        return null;
    }

    const metrics = [
        {label: 'Розмір сітки', value: `${result.config.rows} × ${result.config.cols}`},
        {label: 'Помилка квантизації (QE)', value: result.quantizationError.toFixed(4)},
        {
            label: 'Точність класифікації',
            value: result.accuracy !== undefined
                ? `${(result.accuracy * 100).toFixed(1)}%`
                : '—',
        },
        {label: 'Класів у наборі', value: String(result.classes.length)},
        {label: 'Епох навчання', value: String(result.config.epochs)},
    ];

    return (
        <Card title="Результати">
            <div className="overflow-hidden border border-gray-200 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <tbody className="bg-white divide-y divide-gray-200">
                    {metrics.map((m) => (
                        <tr key={m.label} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm font-medium text-gray-900">{m.label}</td>
                            <td className="px-4 py-3 text-sm text-gray-700 text-right font-mono">
                                {m.value}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
            <p className="mt-3 text-xs text-gray-500">
                Візуалізації (карта SOM, U-matrix, hit map, крива навчання) — у наступній фазі.
            </p>
        </Card>
    );
}
