import { useTranslation } from 'react-i18next';
import { Car } from '../types';
import { getSpareTireEntry } from '../utils/spareTire';

/**
 * Linha de estepe da ficha (modelos até R$ 250 mil): só renderiza
 * quando a versão tem fonte confiável declarando o que vem de fábrica
 * (src/constants/spareTire.ts). Sem fonte, retorna null e a ficha fica
 * idêntica à atual. Sem produto/link de kit — decisão de 15/12/2026.
 */
export default function SpareTireSpec({ car }: { car: Car }) {
  const { t } = useTranslation();
  const entry = getSpareTireEntry(car);
  if (!entry) return null;

  const headline =
    entry.tipo === 'kit-reparo'
      ? t('spare.kitHeadline', 'Sem estepe de fábrica: kit de reparo (selante + compressor).')
      : entry.tipo === 'integral'
        ? t('spare.integralHeadline', {
            medida: entry.medida ? ` (${entry.medida})` : '',
            defaultValue: 'Estepe integral de fábrica{{medida}}.',
          })
        : t('spare.temporaryHeadline', {
            medida: entry.medida ? ` (${entry.medida})` : '',
            defaultValue: 'Estepe temporário de fábrica{{medida}}.',
          });

  const detail =
    entry.tipo === 'kit-reparo'
      ? t('spare.kitDetail', 'Em caso de furo, o reparo é temporário e não serve para dano na lateral do pneu.')
      : entry.tipo === 'temporario'
        ? t('spare.temporaryDetail', 'Uso emergencial: respeite o limite de velocidade indicado no pneu/manual.')
        : null;

  return (
    <div className="mt-4 rounded-pbev border border-pbev-border bg-pbev-panel px-4 py-3">
      <p className="text-sm text-pbev-text">
        <span className="font-bold">{t('spare.label', 'Estepe')}:</span> {headline}
        {detail ? <span className="text-pbev-muted"> {detail}</span> : null}
        {entry.nota ? <span className="text-pbev-muted"> {entry.nota}</span> : null}
      </p>
      <p className="mt-1 text-xs text-pbev-faint">
        {t('spare.source', 'Fonte')}:{' '}
        <a
          href={entry.fonteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-pbev-border underline-offset-2 hover:text-pbev-cyan"
        >
          {entry.fonte}
        </a>
      </p>
    </div>
  );
}
