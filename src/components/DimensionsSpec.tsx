import { useTranslation } from 'react-i18next';
import { Ruler } from 'lucide-react';
import { Car } from '../types';
import { fmtNum, hasDimensions } from '../utils/dimensions';

interface DimensionsSpecProps {
  car: Car;
  accent: string;
  headingLevel?: 2 | 3;
  className?: string;
}

export default function DimensionsSpec({ car, headingLevel = 3, className = '' }: DimensionsSpecProps) {
  const { t } = useTranslation();

  if (!hasDimensions(car)) return null;

  const items = [
    car.lengthMm !== undefined && { key: 'length', value: fmtNum(car.lengthMm), unit: 'mm' },
    car.widthMm !== undefined && { key: 'width', value: fmtNum(car.widthMm), unit: 'mm' },
    car.heightMm !== undefined && { key: 'height', value: fmtNum(car.heightMm), unit: 'mm' },
    car.wheelbaseMm !== undefined && { key: 'wheelbase', value: fmtNum(car.wheelbaseMm), unit: 'mm' },
    car.groundClearanceMm !== undefined && { key: 'groundClearance', value: fmtNum(car.groundClearanceMm), unit: 'mm' },
    car.weightKg !== undefined && { key: 'weight', value: fmtNum(car.weightKg), unit: 'kg' },
    car.trunkLiters !== undefined && { key: 'trunk', value: fmtNum(car.trunkLiters), unit: 'L' },
  ].filter(Boolean) as Array<{ key: string; value: string; unit: string }>;

  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  return (
    <section className={className}>
      <Heading className="label-eyebrow mb-3 flex items-center gap-2">
        <Ruler className="h-4 w-4" aria-hidden="true" />
        {t('details.dimensions', 'Dimensões')}
      </Heading>
      <dl className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(item => (
          <div key={item.key} className="flex items-baseline justify-between gap-4 border-b border-pbev-border py-3">
            <dt className="text-sm text-pbev-muted">{t(`details.${item.key}`, '')}</dt>
            <dd className="text-base font-bold text-pbev-text">
              {item.value}
              <span className="ml-1 text-sm font-normal text-pbev-muted">{item.unit}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs leading-relaxed text-pbev-faint">
        {t('details.dimensionsNote', 'Largura sem espelhos · peso em ordem de marcha · porta-malas declarado pela fabricante (método pode variar) · altura do solo desalicerada')}
      </p>
    </section>
  );
}
