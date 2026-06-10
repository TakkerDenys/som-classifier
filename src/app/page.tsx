'use client';

import {useState} from 'react';
import {Header} from '@/components/shared/Header';
import {Button} from '@/components/ui/Button';
import {InputForm} from "@/components/forms/InputForm";
import {ResultDisplay} from "@/components/shared/ResultDisplay";
import {HelpModal} from "@/components/shared/HelpModal";
import {SettingsModal} from "@/components/shared/SettingsModal";

export default function Home() {
    const [isHelpOpen, setIsHelpOpen] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    return (
        <div className="min-h-screen flex flex-col">
            <Header
                title="Класифікатор на мережі Кохонена (SOM)"
                subtitle="Навчання, класифікація та візуалізація"
                actions={
                    <>
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setIsSettingsOpen(true)}
                        >
                            Налаштування
                        </Button>
                        <Button
                            variant="primary"
                            size="sm"
                            onClick={() => setIsHelpOpen(true)}
                        >
                            Довідка
                        </Button>
                    </>
                }
            />

            <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Параметри та дані
                        </h2>
                        <InputForm/>
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Результати навчання
                        </h2>
                        <ResultDisplay/>
                    </div>
                </div>
            </main>

            <HelpModal
                isOpen={isHelpOpen}
                onClose={() => setIsHelpOpen(false)}
            />
            <SettingsModal
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
            />
        </div>
    );
}