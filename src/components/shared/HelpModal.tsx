import {Modal} from '@/components/ui/Modal';

interface HelpModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function HelpModal({isOpen, onClose}: HelpModalProps) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Довідка">
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                <section>
                    <h3 className="font-semibold text-lg mb-2">Про застосунок</h3>
                    <p className="text-sm">
                        Програма навчає <strong>мережу Кохонена (SOM)</strong> на наборі даних і
                        використовує її як класифікатор: кожен нейрон отримує клас за більшістю
                        навчальних зразків, а новий зразок відносить до класу свого найближчого нейрона.
                    </p>
                </section>

                <section>
                    <h3 className="font-semibold text-lg mb-2">Як користуватися</h3>
                    <ol className="text-sm space-y-1 list-decimal list-inside">
                        <li>Оберіть набір даних: вбудований <strong>Iris</strong> або власний CSV.</li>
                        <li>Налаштуйте параметри мережі (розмір сітки, α₀, σ₀, епохи, нормалізація).</li>
                        <li>Натисніть <strong>«Навчати мережу»</strong>.</li>
                        <li>Перегляньте метрики та візуалізації праворуч; за потреби експортуйте JSON.</li>
                    </ol>
                </section>

                <section>
                    <h3 className="font-semibold text-lg mb-2">Параметри та їхній вплив</h3>
                    <ul className="text-sm space-y-2">
                        <li><strong>Розмір сітки</strong> — більша сітка дає детальнішу карту, але потребує більше даних і часу.</li>
                        <li><strong>Швидкість α₀</strong> — наскільки сильно ваги змінюються спочатку; завелика робить навчання нестабільним.</li>
                        <li><strong>Радіус σ₀</strong> — розмір околу, що оновлюється навколо переможця; більший радіус згладжує карту.</li>
                        <li><strong>Епохи</strong> — кількість проходів по даних; більше зазвичай знижує помилку квантизації.</li>
                        <li><strong>Нормалізація</strong> — обов’язкова, бо SOM працює на відстанях (Min-Max або Z-score).</li>
                    </ul>
                </section>

                <section>
                    <h3 className="font-semibold text-lg mb-2">Що показують візуалізації</h3>
                    <ul className="text-sm space-y-2">
                        <li><strong>Карта SOM</strong> — клітинки-нейрони, розфарбовані за класом.</li>
                        <li><strong>U-matrix</strong> — відстань між сусідніми нейронами; темні смуги — межі кластерів.</li>
                        <li><strong>Hit map</strong> — скільки зразків припало на кожен нейрон.</li>
                        <li><strong>Крива навчання</strong> — як помилка квантизації (QE) спадає з епохами.</li>
                    </ul>
                </section>

                <section>
                    <h3 className="font-semibold text-lg mb-2">Формат CSV</h3>
                    <div className="bg-gray-50 rounded p-3 font-mono text-sm">
                        ознака1,ознака2,...,клас<br/>
                        5.1,3.5,1.4,0.2,setosa<br/>
                        7.0,3.2,4.7,1.4,versicolor
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                        Числові колонки ознак, остання колонка — мітка класу. Перший рядок може бути заголовком.
                    </p>
                </section>

                <section>
                    <h3 className="font-semibold text-lg mb-2">Типові помилки</h3>
                    <ul className="text-sm space-y-1 list-disc list-inside">
                        <li>Нечислові значення в колонках ознак — перевірте дані у CSV.</li>
                        <li>Завеликі значення α₀ або σ₀ — почніть зі стандартних і змінюйте поступово.</li>
                        <li>Замала сітка для багатьох класів — збільште розмір сітки.</li>
                    </ul>
                </section>
            </div>
        </Modal>
    );
}
