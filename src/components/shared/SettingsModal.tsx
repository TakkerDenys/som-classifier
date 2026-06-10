'use client';

import {useEffect, useState} from 'react';
import {Modal} from '@/components/ui/Modal';
import {Button} from '@/components/ui/Button';
import type {AppConfig} from '@/lib/types';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

type Status = 'idle' | 'loading' | 'saving' | 'saved' | 'error';

export function SettingsModal({isOpen, onClose}: SettingsModalProps) {
    const [version, setVersion] = useState('');
    const [primaryColor, setPrimaryColor] = useState('#2563eb');
    const [language, setLanguage] = useState('uk');
    const [status, setStatus] = useState<Status>('idle');
    const [message, setMessage] = useState('');

    // Підвантажуємо актуальний конфіг із зовнішнього файлу при відкритті.
    useEffect(() => {
        if (!isOpen) return;
        setStatus('loading');
        fetch('/api/config')
            .then((res) => (res.ok ? res.json() : Promise.reject()))
            .then((cfg: AppConfig) => {
                setVersion(cfg.version);
                setPrimaryColor(cfg.ui.primaryColor);
                setLanguage(cfg.ui.language);
                setStatus('idle');
            })
            .catch(() => {
                setStatus('error');
                setMessage('Не вдалося завантажити налаштування');
            });
    }, [isOpen]);

    // Зберігаємо редаговані поля назад у файл (сервер також залогує дію).
    const handleSave = async () => {
        try {
            setStatus('saving');
            const res = await fetch('/api/config', {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ui: {primaryColor, language}}),
            });
            if (!res.ok) throw new Error();
            setStatus('saved');
            setMessage('Налаштування збережено у app.config.json');
        } catch {
            setStatus('error');
            setMessage('Не вдалося зберегти налаштування');
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Налаштування">
            <div className="space-y-5">
                {/* Версія застосунку (лише читання, з конфіг-файлу) */}
                <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Версія застосунку</span>
                    <span className="font-mono text-gray-900">{version || '—'}</span>
                </div>

                {/* Колір інтерфейсу */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Основний колір інтерфейсу
                    </label>
                    <div className="flex items-center gap-3">
                        <input
                            type="color"
                            value={primaryColor}
                            onChange={(e) => setPrimaryColor(e.target.value)}
                            className="h-9 w-14 rounded border border-gray-300 cursor-pointer"
                        />
                        <span className="font-mono text-sm text-gray-700">{primaryColor}</span>
                    </div>
                </div>

                {/* Мова інтерфейсу */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Мова інтерфейсу
                    </label>
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="uk">Українська</option>
                        <option value="en">English</option>
                    </select>
                </div>

                {/* Повідомлення статусу */}
                {message && (
                    <p className={`text-sm ${status === 'error' ? 'text-red-600' : 'text-green-700'}`}>
                        {message}
                    </p>
                )}

                <div className="flex justify-end gap-3 pt-2">
                    <Button variant="secondary" onClick={onClose}>
                        Закрити
                    </Button>
                    <Button onClick={handleSave} disabled={status === 'loading' || status === 'saving'}>
                        {status === 'saving' ? 'Збереження...' : 'Зберегти'}
                    </Button>
                </div>

                <p className="text-xs text-gray-400">
                    Налаштування зберігаються у зовнішньому файлі app.config.json і читаються при запуску.
                </p>
            </div>
        </Modal>
    );
}
