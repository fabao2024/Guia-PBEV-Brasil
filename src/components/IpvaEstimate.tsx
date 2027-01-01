import { useTranslation } from 'react-i18next';
import { Car } from '../types';
import { expectedSpBenefit, resolveIpva, SP_IPVA_REVIEWED, SP_IPVA_SOURCES } from '../utils/ipva';

export default function IpvaEstimate({ car, state }: { car: Car; state: string }) {
  const { t, i18n } = useTranslation();
  const result = resolveIpva(car, state);
  const locale = i18n?.language?.startsWith('en') ? 'en-US' : 'pt-BR';
  const rate = result.rate === null ? '—' : `${(result.rate * 100).toLocaleString(locale, { maximumFractionDigits: 2 })}%`;
  const exempt = result.reason === 'eligible' && result.rate === 0;
  const reduced = result.reason === 'eligible' && !exempt;
  const expected = expectedSpBenefit(car, state);
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-left text-xs text-white/70">
      <p className="font-semibold text-white/90">IPVA · {state} · {result.year} {result.rate !== null && `· ${rate}`}</p>
      {/* Veredito único: isenção estimada já diz "confirme na Sefaz", sem
          repetir status + valor em linhas separadas (corte aprovado 17/12/2026). */}
      <p className="mt-1 font-semibold text-amber-200">{exempt ? t('ipva.estimatedExemption')
        : reduced ? t('ipva.estimatedReduced')
        : expected ? t('ipva.expected', { rate: `${(expected.rate * 100).toLocaleString(locale)}%`, amount: `R$ ${expected.amount.toLocaleString(locale)}` })
        : t(`ipva.status.${result.status}`)}</p>
      {result.amount !== null && !exempt && <p className="mt-1 font-bold text-white">{`R$ ${result.amount.toLocaleString(locale)}`}</p>}
      <p className="mt-1 leading-relaxed">{expected ? t('ipva.expectedNote', { year: result.year }) : t(`ipva.reason.${result.reason}`)}</p>
      {result.missing.length > 0 && <p className="mt-1">{t('ipva.missing')}: {result.missing.map(key => t(`ipva.fields.${key}`)).join(', ')}.</p>}
      <p className="mt-2 leading-relaxed">{t('ipva.baseDisclaimer')}</p>
      {/* Fundamentação (calendário, exceções, fontes técnicas e leis) fora da
          vista, a um clique; texto completo segue na Metodologia. */}
      <details className="mt-2" onClick={event => event.stopPropagation()}>
        <summary className="cursor-pointer font-semibold text-[#72d7ff]">{t('ipva.detailsSummary')}</summary>
        <p className="mt-2 leading-relaxed">{t('ipva.detail.base')}</p>
        {state === 'SP' && <>
          <p className="mt-2 leading-relaxed">{t('ipva.schedule')}</p>
          <p className="mt-2 leading-relaxed">{t('ipva.otherBenefits')}</p>
          <p className="mt-2 leading-relaxed">{t('ipva.paymentDisclaimer')}</p>
          <p className="mt-2">{t('ipva.reviewed', { date: SP_IPVA_REVIEWED })}</p>
        </>}
        {state === 'SP' && car.taxProfile && <div className="mt-2">
          {car.taxProfile.scope && <p>{t('ipva.technicalScope', { scope: car.taxProfile.scope })}</p>}
          <p className="mt-1">{t('ipva.technicalSources')}:</p>
          {(car.taxProfile.sources ?? [{ url: car.taxProfile.sourceUrl, label: t('ipva.technicalSources') }]).filter(source => /^https:\/\//.test(source.url)).map(source => <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" className="mt-1 block text-[#72d7ff] underline">{source.label}</a>)}
        </div>}
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
          {state === 'SP' ? SP_IPVA_SOURCES.map(source => <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" className="text-[#72d7ff] underline">{source.label}</a>) : <a href="https://www.confaz.fazenda.gov.br/links" target="_blank" rel="noopener noreferrer" className="text-[#72d7ff] underline">{t('ipva.consultSefaz')}</a>}
        </div>
      </details>
    </div>
  );
}
