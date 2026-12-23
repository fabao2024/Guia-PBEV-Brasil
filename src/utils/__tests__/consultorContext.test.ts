import { createHash } from 'crypto';
import { CAR_DB, AFFILIATE_DISCLOSURE } from '../../constants';
import { ANNOUNCED_CARS } from '../../constants/announcedVehicles';
import { CATALOG_EVIDENCE } from '../../constants/catalogEvidence';
import { ELECTRICITY_PRICES_BY_STATE } from '../../constants/electricityPricesByState';
import {
  FIPE_REFERENCE_LABEL,
  FIPE_SOURCE_LABEL,
  FIPE_VALUES,
} from '../../constants/fipeValues';
import { selectProductsForCar, supportsV2L } from '../affiliateSelection';
import {
  FIPE_DEPR_MAX,
  FIPE_DEPR_MIN,
  fipeObservedAnnualDepreciation,
  fipeRetention,
} from '../fipe';
import { COMB_DEPR_ANNUAL, EV_DEPR_ANNUAL } from '../tco';
import { toSlug } from '../slug';
import {
  buildConsultorContext,
  canonicalConsultorContent,
  type ConsultorContext,
} from '../consultorContext';

const FIXED_DATE = new Date('2026-12-14T12:00:00.000Z');

function build(): ConsultorContext {
  return buildConsultorContext(FIXED_DATE);
}

describe('buildConsultorContext — exportação de contexto do consultor (fase 1)', () => {
  it('cobre todos os slugs do catálogo, sem duplicar, e separa pré-lançamentos', () => {
    const ctx = build();
    const expectedSlugs = CAR_DB.map((car) => toSlug(car.brand, car.model));

    expect(ctx.schemaVersion).toBe(1);
    expect(ctx.geradoEm).toBe(FIXED_DATE.toISOString());
    expect(ctx.databaseUpdatedMonth).toBe(CATALOG_EVIDENCE.databaseUpdatedMonth);
    expect(ctx.carros).toHaveLength(CAR_DB.length);
    expect(ctx.carros.map((car) => car.slug)).toEqual(expectedSlugs);
    expect(new Set(ctx.carros.map((car) => car.slug)).size).toBe(expectedSlugs.length);

    expect(ctx.preLancamentos).toHaveLength(ANNOUNCED_CARS.length);
    expect(ctx.preLancamentos.map((car) => car.slug)).toEqual(
      ANNOUNCED_CARS.map((car) => toSlug(car.brand, car.model)),
    );
    // Pré-lançamento não entra no catálogo nem recebe afiliado pré-computado.
    for (const announced of ctx.preLancamentos) {
      expect(expectedSlugs).not.toContain(announced.slug);
      expect(ctx.afiliadosPorSlug[announced.slug]).toBeUndefined();
    }
  });

  it('afiliado por slug é exatamente selectProductsForCar (mesma função da ficha/comparação)', () => {
    const ctx = build();

    expect(Object.keys(ctx.afiliadosPorSlug).sort()).toEqual(
      CAR_DB.map((car) => toSlug(car.brand, car.model)).sort(),
    );
    for (const car of CAR_DB) {
      const slug = toSlug(car.brand, car.model);
      const expected = selectProductsForCar(car);
      const exported = ctx.afiliadosPorSlug[slug];
      expect(exported.map((p) => p.id), slug).toEqual(expected.map((p) => p.id));
      exported.forEach((product, index) => {
        const source = expected[index];
        expect(product.produto, slug).toBe(source.name);
        expect(product.categoria, slug).toBe(source.category);
        expect(product.precoAPartirDe, slug).toBe(source.priceRef);
        expect(product.precoReferenciaData, slug).toBe(source.priceRefDate);
        expect(product.wallboxFixo, slug).toBe(source.fixedWallbox);
        expect(product.nivel, slug).toBe(source.nivel);
        expect(product.nivelDesde, slug).toBe(source.nivelDesde);
        expect(product.nota, slug).toBe(source.note);
        if (source.url) {
          expect(product.link, slug).toBe(source.url);
        } else {
          expect(product.link, slug).toBeUndefined();
        }
      });
    }
    expect(ctx.seloAfiliado).toBe(AFFILIATE_DISCLOSURE);
  });

  it('exporta nivel/nivelDesde por produto (contrato dois níveis com o bot)', () => {
    const ctx = build();
    for (const products of Object.values(ctx.afiliadosPorSlug)) {
      for (const product of products) {
        expect(['recomendado', 'compativel']).toContain(product.nivel);
        expect(product.nivelDesde).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
    // Plugue V2L do Ora 5: único Compatível formal, desde a entrada.
    const ora5 = ctx.afiliadosPorSlug['gwm-ora-5-bev45'];
    const plugue = ora5.find((p) => p.id === 'v2l-gwm-ora5')!;
    expect(plugue.nivel).toBe('compativel');
    expect(plugue.nivelDesde).toBe('2026-12-11');
    expect(ora5.filter((p) => p.nivel === 'recomendado').length).toBeGreaterThan(0);
    expect(ctx.fonte.avisoNivelAfiliado).toMatch(/nunca chamá-lo de recomendado/);
  });

  it('nenhum produto incompatível: tapete só Dolphin Mini GL/GS e V2L só modelos suportados', () => {
    const ctx = build();

    const tapeteSlugs = Object.entries(ctx.afiliadosPorSlug)
      .filter(([, products]) => products.some((p) => p.id === 'tapete-dolphin-mini'))
      .map(([slug]) => slug)
      .sort();
    expect(tapeteSlugs).toEqual(['byd-dolphin-mini-gl', 'byd-dolphin-mini-gs']);

    for (const car of CAR_DB) {
      const slug = toSlug(car.brand, car.model);
      const exportedCar = ctx.carros.find((c) => c.slug === slug)!;
      expect(exportedCar.v2l, slug).toBe(supportsV2L(car));
      const v2lProducts = ctx.afiliadosPorSlug[slug].filter((p) => p.categoria === 'v2l');
      if (v2lProducts.length > 0) {
        expect(supportsV2L(car), slug).toBe(true);
        expect(exportedCar.v2l, slug).toBe(true);
      }
    }
    // Ora 03 não tem V2L; Ora 5 tem (correção de Fabio em 11/12/2026).
    const ora03 = ctx.carros.filter((c) => c.modelo.startsWith('Ora 03'));
    expect(ora03.length).toBeGreaterThan(0);
    for (const car of ora03) {
      expect(car.v2l, car.slug).toBe(false);
      expect(
        ctx.afiliadosPorSlug[car.slug].some((p) => p.categoria === 'v2l'),
        car.slug,
      ).toBe(false);
    }
  });

  it('campos de recarga/bateria presentes quando há dado e omitidos quando não há (nunca estimados)', () => {
    const ctx = build();
    const bySlug = new Map(ctx.carros.map((car) => [car.slug, car]));

    for (const car of CAR_DB) {
      const slug = toSlug(car.brand, car.model);
      const exported = bySlug.get(slug)!;
      expect(exported.marca, slug).toBe(car.brand);
      expect(exported.modelo, slug).toBe(car.model);
      expect(exported.precoReferenciaBrl, slug).toBe(car.price);
      expect(exported.categoria, slug).toBe(car.cat);
      expect(exported.propulsao, slug).toBe(car.powertrain ?? 'BEV');
      expect(exported.fichaUrl, slug).toBe(`https://guiapbev.cloud/carro/${slug}`);

      if (car.battery != null) {
        expect(exported.bateriaKwh, slug).toBe(car.battery);
      } else {
        expect(exported.bateriaKwh, slug).toBeUndefined();
      }
      if (car.chargeAC != null) {
        expect(exported.recargaAcKw, slug).toBe(car.chargeAC);
      } else {
        expect(exported.recargaAcKw, slug).toBeUndefined();
      }
      if (car.chargeDC != null) {
        expect(exported.recargaDcKw, slug).toBe(car.chargeDC);
        expect(exported.suportaRecargaDc, slug).toBe(true);
      } else if (car.chargeDC === null) {
        // null no catálogo = não suporta DC (dado), diferente de campo ausente.
        expect(exported.recargaDcKw, slug).toBeUndefined();
        expect(exported.suportaRecargaDc, slug).toBe(false);
      } else {
        expect(exported.recargaDcKw, slug).toBeUndefined();
        expect(exported.suportaRecargaDc, slug).toBeUndefined();
      }
      // Tempo de carga só como estimativa rotulada, e só com bateria + potência.
      if (car.battery != null && car.chargeAC != null) {
        expect(exported.tempoRecargaAcEstimado, slug).toMatch(/^~\d+h(\d+)?$/);
      } else {
        expect(exported.tempoRecargaAcEstimado, slug).toBeUndefined();
      }
      if (car.battery != null && car.chargeDC != null) {
        expect(exported.tempoRecargaDcEstimado, slug).toMatch(/^~\d+min$/);
      } else {
        expect(exported.tempoRecargaDcEstimado, slug).toBeUndefined();
      }
      if (car.power != null) {
        expect(exported.potenciaCv, slug).toBe(car.power);
      } else {
        expect(exported.potenciaCv, slug).toBeUndefined();
      }
      if (car.range > 0) {
        expect(exported.autonomiaPbevKm, slug).toBe(car.range);
      } else {
        expect(exported.autonomiaPbevKm, slug).toBeUndefined();
      }
      if (car.electricRangeKm != null) {
        expect(exported.autonomiaEletricaKm, slug).toBe(car.electricRangeKm);
      }
      if (car.combinedRangeKm != null) {
        expect(exported.autonomiaCombinadaKm, slug).toBe(car.combinedRangeKm);
      } else {
        expect(exported.autonomiaCombinadaKm, slug).toBeUndefined();
      }
    }
  });

  it('inclui preços de energia/combustível por estado e fórmulas do simulador', () => {
    const ctx = build();

    expect(ctx.precosEnergiaPorEstado.unidade).toBe('R$/kWh');
    expect(ctx.precosEnergiaPorEstado.precos).toEqual(ELECTRICITY_PRICES_BY_STATE);
    expect(ctx.precosCombustivelPorEstado.precos.SP.gasolina).toBeGreaterThan(0);
    expect(ctx.precosCombustivelPorEstado.precos.SP.etanol).toBeGreaterThan(0);
    expect(ctx.simulador.formulas.length).toBeGreaterThan(0);
    expect(ctx.simulador.formulas.join('\n')).toMatch(/kWh\/100km/);
    expect(ctx.simulador.eficienciaPorCategoriaKwh100km.SUV).toBeGreaterThan(0);
  });

  it('FIPE só nas 15 versões com correspondência exata, valores == fipeValues.ts', () => {
    const ctx = build();
    // Pinado (dez/2026): qualquer versão a mais/menos quebra aqui e exige
    // revisão explícita — FIPE nunca é estimada nem herdada de outra versão.
    const expectedFipeSlugs = [
      'byd-atto-2-gs',
      'byd-dolphin-gs',
      'byd-dolphin-mini-gl',
      'byd-dolphin-mini-gs',
      'byd-king-gl',
      'byd-king-gs',
      'byd-song-plus',
      'geely-ex2-max',
      'geely-ex2-pro',
      'gwm-haval-h6-hev2',
      'gwm-haval-h6-phev19',
      'gwm-haval-h6-phev35',
      'jaecoo-jaecoo-7-elite',
      'jaecoo-jaecoo-7-luxury',
      'toyota-yaris-cross-xre-hybrid',
    ];
    expect(Object.keys(FIPE_VALUES).sort()).toEqual(expectedFipeSlugs);

    const withFipe = ctx.carros.filter((car) => car.fipe !== undefined);
    expect(withFipe.map((car) => car.slug).sort()).toEqual(expectedFipeSlugs);
    // Sem correspondência: campo omitido (nem null nem zero), inclusive
    // pré-lançamentos.
    for (const car of ctx.carros) {
      if (!expectedFipeSlugs.includes(car.slug)) {
        expect(car, car.slug).not.toHaveProperty('fipe');
      }
    }
    for (const announced of ctx.preLancamentos) {
      expect(announced, announced.slug).not.toHaveProperty('fipe');
    }

    let withRetention = 0;
    for (const car of withFipe) {
      const entry = FIPE_VALUES[car.slug];
      const fipe = car.fipe!;
      expect(fipe.codigoFipe, car.slug).toBe(entry.fipeCode);
      expect(fipe.modeloFipe, car.slug).toBe(entry.fipeModelName);
      expect(fipe.fonte, car.slug).toBe(FIPE_SOURCE_LABEL);
      expect(fipe.mesReferencia, car.slug).toBe(entry.referenceMonth);
      expect(fipe.anoModeloAtual, car.slug).toEqual({
        anoModelo: entry.current.modelYear,
        valorBrl: entry.current.value,
      });
      expect(fipe.valorZeroKmBrl, car.slug).toBe(entry.zeroKm.value);
      if (entry.previous) {
        expect(fipe.anoModeloAnterior, car.slug).toEqual({
          anoModelo: entry.previous.modelYear,
          valorBrl: entry.previous.value,
        });
      } else {
        expect(fipe, car.slug).not.toHaveProperty('anoModeloAnterior');
      }
      // Retenção/taxa só quando calculáveis (ano anterior presente),
      // exatamente as funções da ficha/TCO — sem duplicar valores.
      const retention = fipeRetention(entry);
      const observedRate = fipeObservedAnnualDepreciation(entry);
      if (retention !== null && observedRate !== null) {
        withRetention += 1;
        expect(fipe.retencao1Ano, car.slug).toBe(retention);
        expect(fipe.desvalorizacaoAnualObservada, car.slug).toBe(observedRate);
        expect(fipe.retencao1Ano, car.slug).toBeCloseTo(
          entry.previous!.value / entry.zeroKm.value,
          12,
        );
      } else {
        expect(fipe, car.slug).not.toHaveProperty('retencao1Ano');
        expect(fipe, car.slug).not.toHaveProperty(
          'desvalorizacaoAnualObservada',
        );
      }
    }
    // Dez/2026: 11 das 15 têm ano-modelo anterior (Atto 2 GS, EX2
    // Pro/Max e Jaecoo 7 Elite ainda não).
    expect(withRetention).toBe(11);
    expect(ctx.fonte.avisoFipe).toMatch(/correspondência exata/);
    expect(ctx.fonte.avisoFipe).toMatch(/nunca estimar/);
  });

  it('TCO: taxa FIPE observada onde há, premissa padrão rotulada nos demais', () => {
    const ctx = build();
    const { premissas, formulas } = ctx.simulador;

    expect(premissas.desvalorizacaoAnualPadraoEletrificado).toBe(EV_DEPR_ANNUAL);
    expect(premissas.desvalorizacaoAnualPadraoEletrificado).toBeCloseTo(0.095, 12);
    expect(premissas.desvalorizacaoAnualPadraoCombustao).toBe(COMB_DEPR_ANNUAL);
    expect(premissas.desvalorizacaoFipe.fonte).toBe(FIPE_SOURCE_LABEL);
    expect(premissas.desvalorizacaoFipe.referencia).toBe(FIPE_REFERENCE_LABEL);
    expect(premissas.desvalorizacaoFipe.faixaMinimaAnual).toBe(FIPE_DEPR_MIN);
    expect(premissas.desvalorizacaoFipe.faixaMaximaAnual).toBe(FIPE_DEPR_MAX);
    expect(premissas.desvalorizacaoFipe.nota).toMatch(/9,5%\/ano/);

    const text = formulas.join('\n');
    expect(text).toMatch(/fipe\.desvalorizacaoAnualObservada/);
    expect(text).toMatch(/premissa padrão de 9,5%\/ano/);
    expect(text).toMatch(/7,0%\/ano/);
    expect(text).toMatch(/Nunca aplicar a taxa FIPE de outro modelo/);
  });

  it('hash do conteúdo é estável entre gerações e ignora geradoEm', () => {
    const first = build();
    const second = buildConsultorContext(new Date('2027-01-01T00:00:00.000Z'));

    expect(first.contentHash).toMatch(/^[0-9a-f]{64}$/);
    expect(second.contentHash).toBe(first.contentHash);
    const expected = createHash('sha256')
      .update(canonicalConsultorContent(first))
      .digest('hex');
    expect(first.contentHash).toBe(expected);
    // FIPE entra no conteúdo hasheado: mudar valor/taxa muda o hash.
    const canonical = canonicalConsultorContent(first);
    expect(canonical).toContain(FIPE_VALUES['byd-dolphin-mini-gs'].fipeCode);
    expect(canonical).toContain('desvalorizacaoAnualObservada');
  });

  it('JSON serializável sem undefined (campo sem dado é omitido)', () => {
    const ctx = build();
    const roundTripped = JSON.parse(JSON.stringify(ctx)) as ConsultorContext;
    expect(roundTripped).toEqual(ctx);
    expect(JSON.stringify(ctx)).not.toContain('undefined');
  });
});

describe('consumo oficial para o consultor', () => {
  it('publica kWh/100 km só de elétrico com dado oficial', () => {
    const bySlug = new Map(build().carros.map((car) => [car.slug, car]));
    for (const car of CAR_DB) {
      const summary = bySlug.get(toSlug(car.brand, car.model))!;
      if ((car.powertrain ?? 'BEV') === 'BEV' && car.energyMJkm) {
        expect(summary.consumoEletricoKwh100km).toBeCloseTo((car.energyMJkm / 3.6) * 100, 1);
      } else {
        expect(summary).not.toHaveProperty('consumoEletricoKwh100km');
      }
    }
    expect(bySlug.get('byd-dolphin-mini-gs')?.consumoEletricoKwh100km).toBe(11.39);
  });
});
