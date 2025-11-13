import {Modal} from '@/components/ui/Modal';

interface HelpModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function HelpModal({isOpen, onClose}: HelpModalProps) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Довідка">
            <div className="space-y-4">
                <section>
                    <h3 className="font-semibold text-lg mb-2">
                        Про калькулятор
                    </h3>
                    <p className="text-sm">
                        Статистичний калькулятор обчислює основні статистичні
                        показники для набору чисел.
                    </p>
                </section>

                <section>
                    <h3 className="font-semibold text-lg mb-2">
                        Як використовувати
                    </h3>
                    <ol className="text-sm space-y-1 list-decimal list-inside">
                        <li>Введіть числа в текстове поле</li>
                        <li>Розділяйте числа комами, пробілами або новими рядками</li>
                        <li>Натисніть кнопку «Розрахувати»</li>
                        <li>Результати відобразяться в правій колонці</li>
                    </ol>
                </section>

                <section>
                    <h3 className="font-semibold text-lg mb-2">
                        Обчислювані показники
                    </h3>
                    <ul className="text-sm space-y-2">
                        <li>
                            <strong>Середнє арифметичне</strong> — сума всіх чисел,
                            поділена на їх кількість
                        </li>
                        <li>
                            <strong>Медіана</strong> — центральне значення
                            відсортованого ряду
                        </li>
                        <li>
                            <strong>Дисперсія</strong> — міра розкиду даних
                            відносно середнього
                        </li>
                        <li>
                            <strong>Стандартне відхилення</strong> — корінь
                            квадратний з дисперсії
                        </li>
                        <li>
                            <strong>Мінімум/Максимум</strong> — найменше та
                            найбільше значення
                        </li>
                    </ul>
                </section>

                <section>
                    <h3 className="font-semibold text-lg mb-2">
                        Приклад введення
                    </h3>
                    <div className="bg-gray-50 rounded p-3 font-mono text-sm">
                        1, 2, 3, 4, 5<br/>
                        або<br/>
                        1 2 3 4 5<br/>
                        або кожне число з нового рядка
                    </div>
                </section>
            </div>
        </Modal>
    );
}