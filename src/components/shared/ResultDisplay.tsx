'use client';

import {Card} from '@/components/ui/Card';
import {Button} from '@/components/ui/Button';
import {useLabStore} from '@/store/lab.store';
import {serializeModel} from '@/lib/model';
import type {Neuron, TrainingMetric} from '@/lib/types';

// Палітра кольорів класів (циклічно, якщо класів більше за довжину).
const PALETTE = ['#2563eb', '#16a34a', '#dc2626', '#d97706', '#7c3aed', '#0891b2', '#db2777', '#65a30d'];

// Універсальна сітка нейронів у SVG. fill повертає колір клітинки, title — підказку.
function GridSvg(props: {
    rows: number;
    cols: number;
    fill: (index: number) => string;
    title: (index: number) => string;
}) {
    const {rows, cols, fill, title} = props;
    return (
        <svg
            viewBox={`0 0 ${cols} ${rows}`}
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto border border-gray-200 rounded bg-white"
            style={{maxHeight: 240}}
        >
            {Array.from({length: rows * cols}, (_, i) => {
                const r = Math.floor(i / cols);
                const c = i % cols;
                return (
                    <rect key={i} x={c} y={r} width={1} height={1} fill={fill(i)} stroke="#fff" strokeWidth={0.03}>
                        <title>{title(i)}</title>
                    </rect>
                );
            })}
        </svg>
    );
}

// Крива навчання: помилка квантизації (QE) по епохах.
function LearningCurve({metrics}: {metrics: TrainingMetric[]}) {
    const w = 320;
    const h = 150;
    const pad = 28;
    const xs = metrics.map((m) => m.epoch);
    const ys = metrics.map((m) => m.quantizationError);
    const maxX = Math.max(...xs);
    const maxY = Math.max(...ys);
    const minY = Math.min(...ys);
    const spanY = maxY - minY || 1;

    const points = metrics
        .map((m) => {
            const x = pad + (m.epoch / maxX) * (w - 2 * pad);
            const y = h - pad - ((m.quantizationError - minY) / spanY) * (h - 2 * pad);
            return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    return (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto" style={{maxHeight: 180}}>
            {/* Осі */}
            <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="#9ca3af" strokeWidth={1} />
            <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="#9ca3af" strokeWidth={1} />
            {/* Крива QE */}
            <polyline points={points} fill="none" stroke="#2563eb" strokeWidth={2} />
            {/* Підписи меж по осі Y */}
            <text x={pad - 4} y={pad + 4} textAnchor="end" fontSize={9} fill="#6b7280">
                {maxY.toFixed(3)}
            </text>
            <text x={pad - 4} y={h - pad} textAnchor="end" fontSize={9} fill="#6b7280">
                {minY.toFixed(3)}
            </text>
            <text x={w - pad} y={h - pad + 14} textAnchor="end" fontSize={9} fill="#6b7280">
                епоха {maxX}
            </text>
        </svg>
    );
}

// Невеликий заголовок над кожною візуалізацією з поясненням.
function VizBlock({title, hint, children}: {title: string; hint: string; children: React.ReactNode}) {
    return (
        <div>
            <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
            <p className="text-xs text-gray-500 mb-2">{hint}</p>
            {children}
        </div>
    );
}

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

    const {rows, cols} = result.config;
    const neurons = result.neurons;

    // Колір класу за його індексом у списку класів.
    const colorByClass = new Map<string, string>(
        result.classes.map((cls, i) => [cls, PALETTE[i % PALETTE.length]]),
    );
    const classColor = (label: string | undefined) =>
        label ? colorByClass.get(label) ?? '#9ca3af' : '#e5e7eb';

    // Допоміжні величини для розфарбування hit map та U-matrix.
    const maxHits = Math.max(1, ...neurons.map((n) => n.hits));
    const maxU = Math.max(...result.uMatrix);
    const minU = Math.min(...result.uMatrix);
    const spanU = maxU - minU || 1;

    const neuronTitle = (n: Neuron) =>
        `[${n.row},${n.col}] клас: ${n.label ?? '—'}, зразків: ${n.hits}`;

    // Експорт повного результату навчання у JSON-файл (вимога лабораторної).
    const handleExport = () => {
        const blob = new Blob([JSON.stringify(result, null, 2)], {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'som-result.json';
        a.click();
        URL.revokeObjectURL(url);
    };

    // Збереження навченої моделі у файл для подальшого завантаження без перенавчання.
    const handleSaveModel = () => {
        const blob = new Blob([serializeModel(result)], {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'som-model.json';
        a.click();
        URL.revokeObjectURL(url);
    };

    const metrics = [
        {label: 'Розмір сітки', value: `${rows} × ${cols}`},
        {label: 'Помилка квантизації (QE)', value: result.quantizationError.toFixed(4)},
        {
            label: 'Точність класифікації',
            value: result.accuracy !== undefined ? `${(result.accuracy * 100).toFixed(1)}%` : '—',
        },
        {label: 'Класів у наборі', value: String(result.classes.length)},
        {label: 'Епох навчання', value: String(result.config.epochs)},
    ];

    return (
        <Card title="Результати">
            <div className="space-y-6">
                {/* Метрики + експорт */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-semibold text-gray-800">Метрики</h4>
                        <div className="flex gap-2">
                            <Button size="sm" variant="secondary" onClick={handleSaveModel}>
                                💾 Зберегти модель
                            </Button>
                            <Button size="sm" variant="secondary" onClick={handleExport}>
                                Експорт JSON
                            </Button>
                        </div>
                    </div>
                    <div className="overflow-hidden border border-gray-200 rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <tbody className="bg-white divide-y divide-gray-200">
                            {metrics.map((m) => (
                                <tr key={m.label}>
                                    <td className="px-4 py-2 text-sm font-medium text-gray-900">{m.label}</td>
                                    <td className="px-4 py-2 text-sm text-gray-700 text-right font-mono">{m.value}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Легенда класів */}
                <div className="flex flex-wrap gap-3">
                    {result.classes.map((cls) => (
                        <span key={cls} className="inline-flex items-center gap-1.5 text-sm text-gray-700">
                            <span
                                className="inline-block w-3 h-3 rounded-sm"
                                style={{backgroundColor: colorByClass.get(cls)}}
                            />
                            {cls}
                        </span>
                    ))}
                </div>

                {/* Карта SOM */}
                <VizBlock title="Карта SOM" hint="Кожна клітинка — нейрон, колір — його клас (сірий — без зразків)">
                    <GridSvg
                        rows={rows}
                        cols={cols}
                        fill={(i) => classColor(neurons[i].label)}
                        title={(i) => neuronTitle(neurons[i])}
                    />
                </VizBlock>

                {/* U-matrix */}
                <VizBlock title="U-matrix" hint="Відстань між сусідніми нейронами: темніше = межа між кластерами">
                    <GridSvg
                        rows={rows}
                        cols={cols}
                        fill={(i) => {
                            const norm = (result.uMatrix[i] - minU) / spanU;
                            const g = Math.round(255 * (1 - norm));
                            return `rgb(${g},${g},${g})`;
                        }}
                        title={(i) => `[${neurons[i].row},${neurons[i].col}] U=${result.uMatrix[i].toFixed(3)}`}
                    />
                </VizBlock>

                {/* Hit map */}
                <VizBlock title="Hit map" hint="Скільки навчальних зразків припало на кожен нейрон">
                    <GridSvg
                        rows={rows}
                        cols={cols}
                        fill={(i) => {
                            const hits = neurons[i].hits;
                            if (hits === 0) return '#f9fafb';
                            return `rgba(37,99,235,${(0.2 + 0.8 * (hits / maxHits)).toFixed(3)})`;
                        }}
                        title={(i) => neuronTitle(neurons[i])}
                    />
                </VizBlock>

                {/* Крива навчання */}
                <VizBlock title="Крива навчання" hint="Помилка квантизації (QE) спадає з епохами">
                    <LearningCurve metrics={result.metrics} />
                </VizBlock>
            </div>
        </Card>
    );
}
