'use client';

import {Card} from '@/components/ui/Card';
import {useLabStore} from '@/store/lab.store';

export function ResultDisplay() {
    const result = useLabStore((state) => state.result);
    const error = useLabStore((state) => state.error);
    const loadingState = useLabStore((state) => state.loadingState);

    if (loadingState === 'idle') {
        return (
            <Card title="Результати">
                <div className="text-center py-8 text-gray-500">
                    <p>Введіть числа та натисніть «Розрахувати»</p>
                </div>
            </Card>
        );
    }

    if (loadingState === 'loading') {
        return (
            <Card title="Результати">
                <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Обчислюємо статистику...</p>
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

    // Статистичні дані для відображення
    const stats = [
        {label: 'Кількість елементів', value: result.count, decimals: 0},
        {label: 'Сума', value: result.sum, decimals: 2},
        {label: 'Середнє арифметичне', value: result.mean, decimals: 4},
        {label: 'Медіана', value: result.median, decimals: 4},
        {label: 'Дисперсія', value: result.variance, decimals: 4},
        {label: 'Стандартне відхилення', value: result.standardDeviation, decimals: 4},
        {label: 'Мінімум', value: result.min, decimals: 2},
        {label: 'Максимум', value: result.max, decimals: 2},
    ];

    return (
        <Card title="Результати">
            <div className="space-y-6">
                {/* Таблиця зі статистиками */}
                <div className="overflow-hidden border border-gray-200 rounded-lg">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Показник
                            </th>
                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Значення
                            </th>
                        </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                        {stats.map((stat, index) => (
                            <tr key={index} className="hover:bg-gray-50">
                                <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                    {stat.label}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-700 text-right font-mono">
                                    {stat.value.toFixed(stat.decimals)}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                {/* Кроки обчислень (якщо є) */}
                {result.steps && result.steps.length > 0 && (
                    <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-3">
                            Деталі обчислень
                        </h4>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <ol className="space-y-2">
                                {result.steps.map((step, index) => (
                                    <li
                                        key={index}
                                        className="text-sm text-blue-900"
                                    >
                                        {step}
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </div>
                )}
            </div>
        </Card>
    );
}