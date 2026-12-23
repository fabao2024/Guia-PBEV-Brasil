import { buildOfflineFallbackResponse, computeQuizResults, extractQueryFilters, selectQuizCars } from '../ChatWidget';
import { powertrainOf } from '../../types';

describe('computeQuizResults (offline quiz)', () => {
  const homeAnswers = ['Até 60km', 'Até R$250k', 'Em casa à noite', 'SUV', 'Menor preço'];

  it('labels every pick with its powertrain tag', () => {
    const out = computeQuizResults(homeAnswers, 'pt-BR');
    expect(out).toContain('**Os 3 mais adequados para você:**');
    expect(out.match(/\[(BEV|PHEV|HEV|REEV)\]/g)?.length).toBe(3);
    expect(out).toContain('Quer comparar algum desses modelos?');
  });

  it('surfaces a fitting hybrid for public-only charging (all answers combined)', () => {
    const out = computeQuizResults(
      ['Até 60km', 'Até R$250k', 'Só eletroposto público', 'SUV', 'Menor preço'],
      'pt-BR',
    );
    // Sem recarga em casa, HEVs lideram (Yaris/Cross/Kona/Haval) à frente dos PHEV
    expect(out).toContain('[HEV]');
    expect(out).toMatch(/Yaris Cross.*Hybrid|Corolla Cross Hybrid|Kona Hybrid|Haval H6 HEV|Jaecoo 5|Omoda 5/);
  });

  it('surfaces an HEV with km/L reasoning for public-only charging', () => {
    const out = computeQuizResults(
      ['Mais de 120km', 'Até R$250k', 'Só eletroposto público', 'SUV', 'Menor preço'],
      'pt-BR',
    );
    expect(out).toContain('[HEV]');
    expect(out).toMatch(/km\/l cidade/i);
  });

  it('keeps BEV on top with home charging', () => {    const out = computeQuizResults(
      ['Até 60km', 'Até R$250k', 'Em casa à noite', 'SUV', 'Maior autonomia'],
      'pt-BR',
    );
    expect(out).toContain('[BEV]');
  });

  it('answers in English when lang is en', () => {
    const out = computeQuizResults(
      ['Up to 60km', 'Up to R$250k', 'Public fast chargers only', 'SUV', 'Lowest price'],
      'en',
    );
    expect(out).toContain('**Your top 3 matches:**');
  });
});

describe('extractQueryFilters (powertrain)', () => {
  it('detects plug-in hybrid intent', () => {
    const f = extractQueryFilters('quero um híbrido plug-in SUV até 250 mil', 'pt-BR');
    expect(f.powertrains).toEqual(['PHEV']);
    expect(f.categories).toEqual(['SUV']);
    expect(f.maxPrice).toBe(250000);
  });

  it('maps generic "híbrido" to all hybrid powertrains', () => {
    const f = extractQueryFilters('qual híbrido mais barato?', 'pt-BR');
    expect(f.powertrains).toEqual(['HEV', 'PHEV', 'REEV']);
  });

  it('detects HEV "sem tomada"', () => {
    const f = extractQueryFilters('híbrido sem tomada', 'pt-BR');
    expect(f.powertrains).toEqual(['HEV']);
  });

  it('detects range-extender intent', () => {
    const f = extractQueryFilters('SUV com extensor de autonomia', 'pt-BR');
    expect(f.powertrains).toEqual(['REEV']);
  });

  it('detects pure-electric intent', () => {
    const f = extractQueryFilters('carro 100% elétrico barato', 'pt-BR');
    expect(f.powertrains).toEqual(['BEV']);
  });

  it('leaves powertrains undefined without powertrain keywords', () => {
    const f = extractQueryFilters('SUV até 200 mil', 'pt-BR');
    expect(f.powertrains).toBeUndefined();
    expect(f.categories).toEqual(['SUV']);
  });
});

describe('quiz: respostas valem o que dizem', () => {
  const KMS = ['Até 60km', '60–120km', 'Mais de 120km'];
  const BUDGETS: [string, number][] = [['Até R$150k', 150_000], ['Até R$250k', 250_000], ['Até R$400k', 400_000], ['Sem limite', Infinity]];
  const CHARGING = ['Em casa à noite', 'No trabalho', 'Só eletroposto público'];
  const CATS: [string, string[]][] = [['Compacto/Hatch', ['Compacto', 'Urbano']], ['SUV', ['SUV']], ['Sedan', ['Sedan']], ['Não importa', []]];
  const PRIORITIES = ['Menor preço', 'Maior autonomia', 'Mais vendidos', 'Design/Luxo'];

  it('nenhuma combinação indica carro fora de linha, acima do orçamento, de outro tipo ou repetido', () => {
    for (const km of KMS) for (const [budget, max] of BUDGETS) for (const charging of CHARGING)
      for (const [cat, allowed] of CATS) for (const priority of PRIORITIES) {
        const label = [km, budget, charging, cat, priority].join(' | ');
        const { cars, categoryRelaxed } = selectQuizCars([km, budget, charging, cat, priority]);
        expect(cars.length, label).toBeGreaterThan(0);
        for (const car of cars) {
          expect(car.discontinued, label).toBeFalsy();
          expect(car.price, label).toBeLessThanOrEqual(max);
          if (allowed.length && !categoryRelaxed) expect(allowed, label).toContain(car.cat);
        }
        expect(new Set(cars.map(c => `${c.brand} ${c.model.split(' ')[0]} ${c.model.split(' ')[1] ?? ''}`)).size, label).toBe(cars.length);
      }
  });

  it('distingue 60–120 km de mais de 120 km, nos dois idiomas', () => {
    const rest = ['Até R$250k', 'Em casa à noite', 'Não importa', 'Menor preço'];
    expect(selectQuizCars(['60–120km', ...rest]).dailyKm).toBe(90);
    expect(selectQuizCars(['Mais de 120km', ...rest]).dailyKm).toBe(180);
    expect(selectQuizCars(['Over 120km', 'Up to R$250k', 'At home overnight', 'No preference', 'Lowest price']).dailyKm).toBe(180);
    const long = selectQuizCars(['Mais de 120km', ...rest]).cars;
    expect(long).not.toEqual(selectQuizCars(['60–120km', ...rest]).cars);
  });

  it('português e inglês dão os mesmos carros', () => {
    expect(selectQuizCars(['Over 120km', 'Up to R$400k', 'At home overnight', 'SUV', 'Longest range']).cars)
      .toEqual(selectQuizCars(['Mais de 120km', 'Até R$400k', 'Em casa à noite', 'SUV', 'Maior autonomia']).cars);
  });

  it('o motivo traz dado do catálogo, sem superlativo', () => {
    const out = computeQuizResults(['Até 60km', 'Até R$150k', 'Em casa à noite', 'Compacto/Hatch', 'Menor preço'], 'pt-BR');
    expect(out).toMatch(/km PBEV para até 60km por dia/);
    expect(out).not.toMatch(/excepcional|melhor custo|confiável/i);
  });

  it('sem recarga em casa, quem lidera não depende só da tomada', () => {
    const { cars } = selectQuizCars(['60–120km', 'Até R$250k', 'Só eletroposto público', 'SUV', 'Menor preço']);
    expect(powertrainOf(cars[0])).not.toBe('BEV');
  });
});

describe('assistente sem servidor: pergunta comum não vira resposta comercial', () => {
  it.each([
    'Qual carro comprar até 150 mil?',
    'Qual a entrada USB do Dolphin?',
    'carro com vantagem para a cidade',
    'Quais modelos têm porta de recarga dianteira?',
  ])('%s', (question) => {
    expect(buildOfflineFallbackResponse(question, 'pt-BR')).not.toMatch(/piloto|financiamento|Foton|Kangoo/i);
  });

  it('entrada de financiamento continua reconhecida', () => {
    expect(buildOfflineFallbackResponse('Quanto preciso dar de entrada?', 'pt-BR')).toMatch(/não oferece nem encaminha financiamento/);
  });
});
