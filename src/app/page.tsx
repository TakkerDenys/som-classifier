'use client';

import {Header} from '@/components/shared/Header';
import {Button} from '@/components/ui/Button';

export default function Home() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header
                title="Лабораторна робота №X"
                subtitle="Назва лабораторної роботи"
                actions={
                    <>
                        <Button variant="secondary" size="sm">
                            Налаштування
                        </Button>
                        <Button variant="primary" size="sm">
                            Довідка
                        </Button>
                    </>
                }
            />

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Введення даних
                        </h2>
                        {/* Тут буде форма */}
                        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                            <p className="text-gray-600">
                                Тут буде форма для введення даних
                            </p>
                        </div>
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Результати
                        </h2>
                        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                            <p className="text-gray-600">
                                Тут будуть відображатись результати
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}