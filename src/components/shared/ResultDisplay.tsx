'use client';

import {Card} from '@/components/ui/Card';
import {useLabStore} from '@/store/lab.store';

export function ResultDisplay() {
    const result = useLabStore((state) => state.result);
    const error = useLabStore((state) => state.error);
    const loadingState = useLabStore((state) => state.loadingState);

    if (loadingState === 'idle') {
        return null;
    }

    return (
        <Card title="Результати">
            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-800 font-medium">Помилка:</p>
                    <p className="text-red-600">{error}</p>
                </div>
            )}

            {result && (
                <div className="space-y-4">
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm text-green-800 font-medium mb-1">
                            Результат:
                        </p>
                        <p className="text-2xl font-bold text-green-900">
                            {result.result}
                        </p>
                    </div>

                    {result.steps && result.steps.length > 0 && (
                        <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-2">
                            </h4>
                            <ol className="space-y-2">
                                {result.steps.map((step, index) => (
                                    <li
                                        key={index}
                                        className="text-sm text-gray-600 pl-4 border-l-2 border-gray-300"
                                    >
                                        {step}
                                    </li>
                                ))}
                            </ol>
                        </div>
                    )}
                </div>
            )}

            {loadingState === 'loading' && (
                <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Обчислюємо...</p>
                </div>
            )}
        </Card>
    );
}