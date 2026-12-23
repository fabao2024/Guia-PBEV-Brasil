import { IPVA_BY_STATE } from '../constants/ipvaByState';
import { FUEL_PRICES_BY_STATE, FUEL_PRICES_UPDATED } from '../constants/fuelPricesByState';
import { ELECTRICITY_PRICES_BY_STATE, ELECTRICITY_PRICES_UPDATED } from '../constants/electricityPricesByState';
import { SP_IPVA_REVIEWED, SP_IPVA_SOURCES } from './ipva';
import type { Car } from '../types';
import { expectedSpBenefit, IPVA_REFERENCE_YEAR, resolveIpva } from './ipva';

export function buildCarTaxSummary(car: Car): string {
  const result = resolveIpva(car, 'SP');
  const profile = car.taxProfile;
  const expected = expectedSpBenefit(car, 'SP');
  return `IPVA SP ${result.year}: ${result.rate === null ? (expected ? `previsão de ${expected.rate * 100}%, condicionada ao teto do exercício` : 'alíquota não determinada') : `${result.rate * 100}% estimados`}; motivo=${result.reason}; pendências=${result.missing.join(', ') || 'nenhuma técnica'}. Evidência elétrica: ${profile?.electricMotorKw ?? 'pendente'} kW; ${profile?.voltageV ?? 'pendente'} V; recuperação=${profile?.regenerativeBraking ?? 'pendente'}; escopo=${profile?.scope ?? 'não verificado'}; fontes=${profile ? (profile.sources?.map(source => source.url) ?? [profile.sourceUrl]).join(' | ') : 'pendentes'}. Confirme base fiscal, versão e reconhecimento na Sefaz.`;
}

export function buildStateDataSummary(): string {
  const lines = IPVA_BY_STATE.map(s => {
    const fuel = FUEL_PRICES_BY_STATE[s.abbr];
    const elec = ELECTRICITY_PRICES_BY_STATE[s.abbr];
    return `${s.abbr} (${s.name}): gas R$${fuel?.gasoline.toFixed(2)}/L | etanol R$${fuel?.ethanol.toFixed(2)}/L | energia R$${elec?.toFixed(2)}/kWh`;
  });
  return `Dados por Estado (ANP ${FUEL_PRICES_UPDATED} | ANEEL ${ELECTRICITY_PRICES_UPDATED}):\n${lines.join('\n')}\nDemais UFs — IPVA: regras e elegibilidade não verificadas; consulte a Secretaria da Fazenda da UF.
SP, revisão ${SP_IPVA_REVIEWED}, exercício ${IPVA_REFERENCE_YEAR}: cenário particular da classe geral 4% (inclusive BEV e híbrido gasolina/diesel). Caminhões 1,5%; ônibus/micro-ônibus e cabine simples 2%; categoria Comercial não prova a classe fiscal.
Benefício híbrido SP exige etanol/flex, potência elétrica total mínima 40 kW, sistema de tensão mínima 150 V, recuperação de energia, classe do art. 9º III e valor dentro do teto anual (R$ 261.154,45 em 2026; teto de 2027 ainda não confirmado nos dados). Potência combinada em cv NÃO comprova requisito elétrico. Não presuma requisitos técnicos ausentes no catálogo, nem isenção confirmada com base apenas no modelo e preço.
Calendário legal para elegíveis: 2025/2026 0%; 2027 1%; 2028 2%; 2029 3%; a partir de 2030 4%. Não extrapole o teto de 2026 para futuros exercícios. Preço/depreciação não é valor fiscal oficial.
Sem benefícios pessoais, de locadora, por idade, município, restituições, desconto por pagamento ou proporcionalidade sem dados adicionais. 3% à vista para usados em janeiro/2026 dependeu do prazo, já encerrado; não é permanente.
Fontes SP: ${SP_IPVA_SOURCES.map(source => source.url).join(' | ')}.
Não afirme isenção ou desconto individual sem comprovação. Pendência não significa inelegibilidade: não apresente 4% como alíquota determinada quando faltarem requisitos ou teto. O TCO permite projetar o calendário anual sob hipótese explícita de continuidade do benefício para modelos já enquadrados pelos dados de SP/2026. Não é confirmação do teto futuro ou da Sefaz; totais, economia e custo/km nesse modo são condicionais. Sem projeção aplicável, TCO exclui IPVA de ambos os veículos nos exercícios pendentes, preserva os exercícios calculáveis e é parcial.`;
}
