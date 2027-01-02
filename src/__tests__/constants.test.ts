import {
  BRAND_URLS,
  CAR_DB,
  isCarNew,
  AFFILIATE_COMPATIVEL_CAVEAT,
  AFFILIATE_DISCLOSURE,
  AFFILIATE_NIVEL_LABELS,
  PRODUCT_AFFILIATE_LINKS,
} from '../constants';
import type { Car } from '../types';
import { ALL_POWERTRAINS, DEFAULT_MIN_RANGE } from '../types';
import { MODEL_ACCESSORY_PRODUCTS } from '../utils/affiliateSelection';
import { toSlug } from '../utils/slug';

describe('CAR_DB data integrity', () => {
  it('lists the Brazilian GS9 Ultra as a REEV with qualified Inmetro range and consumption', () => {
    const versions = CAR_DB.filter(car => car.brand === 'GAC' && car.model.startsWith('GS9'));
    expect(versions).toHaveLength(1);
    const car = versions[0];
    expect(car).toMatchObject({ model: 'GS9 Ultra', cat: 'SUV', powertrain: 'REEV',
      price: 379990, range: 114, electricRangeKm: 114, combinedRangeKm: 732,
      fuelType2: 'gasolina', fuelConsumptionKml: 10.3, energyMJkm: 0.74,
      power: 500, torque: 62.5, traction: 'AWD', battery: 44.5,
      chargeAC: 6, chargeDC: 140, pbeRating: 'A',
      lengthMm: 5060, widthMm: 1950, heightMm: 1760, wheelbaseMm: 2930,
      weightKg: 2365, trunkLiters: 255, warrantyYears: 5, warrantyBatteryYears: 8,
      img: '/car-images/gac-gs9-ultra.webp',
      url: 'https://www.gacgroup.com/pt-br/todos-os-modelos-gac-hibrido/gs9-hyperhybrid' });
    // Lançado em 18/08/2026: fora da janela editorial de três meses em novembro.
    expect(isCarNew(car)).toBe(false);
    expect(car.features?.some(feature => feature.includes('732 km') && feature.includes('estimada'))).toBe(true);
    expect(car.features?.some(feature => feature.includes('30/11/2026') && feature.includes('20 unidades'))).toBe(true);
    // Não confundir km/L equivalente do modo elétrico com gasolina nem preencher vão livre sem fonte.
    expect(car.fuelConsumptionKml).not.toBe(26.8);
    expect(car.groundClearanceMm).toBeUndefined();
    expect(car.fuelConsumptionKmlEthanol).toBeUndefined();
  });

  it('lists only the Brazilian DENZA versions under a brand separate from BYD', () => {
    const denza = CAR_DB.filter(car => car.brand === 'DENZA');
    expect(denza.map(car => car.model)).toEqual(['B5 GL', 'B5 GS', 'Z9GT EV', 'D9 EV']);
    expect(BRAND_URLS.DENZA).toBe('https://www.denza.com/br');
    expect(CAR_DB.some(car => car.brand === 'BYD' && /Denza|B5|Z9GT|D9/i.test(car.model))).toBe(false);
    for (const car of denza) {
      expect(car.url).toMatch(/^https:\/\/www\.denza\.com\/br\//);
      expect(car.img).toMatch(/^\/car-images\/denza-/);
      expect(car.discontinued).not.toBe(true);
    }
  });

  it('keeps B5 GL and GS PBEV ranges, equipment and official configurator prices distinct', () => {
    const gl = CAR_DB.find(car => car.brand === 'DENZA' && car.model === 'B5 GL');
    const gs = CAR_DB.find(car => car.brand === 'DENZA' && car.model === 'B5 GS');
    expect(gl).toMatchObject({ cat: 'SUV', powertrain: 'PHEV', price: 405000, range: 81,
      electricRangeKm: 81, combinedRangeKm: 745, fuelConsumptionKml: 8, battery: 31.8,
      weightKg: 2897, lengthMm: 4888, chargeAC: 11, chargeDC: 100 });
    expect(gs).toMatchObject({ cat: 'SUV', powertrain: 'PHEV', price: 505000, range: 74,
      electricRangeKm: 74, combinedRangeKm: 771, fuelConsumptionKml: 8.4, battery: 31.8,
      weightKg: 3055, lengthMm: 4921, chargeAC: 11, chargeDC: 100 });
    expect(gl?.features?.some(feature => feature.includes('DiSus-P'))).toBe(false);
    expect(gs?.features?.some(feature => feature.includes('DiSus-P'))).toBe(true);
    expect(gl?.img).not.toBe(gs?.img);
    // Altura máxima ajustável não é o vão livre estático sem carga do campo.
    expect(gs?.groundClearanceMm).toBeUndefined();
  });

  it('uses Brazilian electric DENZA specifications rather than international range cycles', () => {
    const z9 = CAR_DB.find(car => car.brand === 'DENZA' && car.model === 'Z9GT EV');
    const d9 = CAR_DB.find(car => car.brand === 'DENZA' && car.model === 'D9 EV');
    expect(z9).toMatchObject({ powertrain: 'BEV', price: 670000, range: 476, battery: 122.4,
      power: 1156, chargeAC: 11, weightKg: 2930, trunkLiters: 495 });
    expect(d9).toMatchObject({ powertrain: 'BEV', price: 750000, range: 421, battery: 115,
      power: 557, chargeAC: 7, chargeDC: 1196, weightKg: 2995, trunkLiters: 689 });
    // Potência da estação Flash não comprova o pico de entrada do Z9GT.
    expect(z9?.chargeDC).toBeUndefined();
  });

  it('records the DFM Brazilian preview models and provisional prices', () => {
    const box = CAR_DB.find(car => car.brand === 'DFM' && car.model === 'Box Urban');
    const vigo = CAR_DB.find(car => car.brand === 'DFM' && car.model === 'Vigo Urban Plus');
    expect(box).toMatchObject({ price: 135900, range: 275, battery: 43.89, power: 95, chargeDC: 88, weightKg: 1355, trunkLiters: 309 });
    expect(vigo).toMatchObject({ price: 169900, range: 302, battery: 51.87, power: 163, chargeDC: 167, weightKg: 1532, trunkLiters: 500 });
    for (const car of [box, vigo]) {
      expect(car?.features?.some(feature => /pré-venda/i.test(feature))).toBe(true);
      expect(car?.features?.some(feature => /referência/i.test(feature))).toBe(true);
    }
    expect(CAR_DB.some(car => car.brand === 'DFM' && car.model === 'Box E2')).toBe(false);
  });
  it('distinguishes the new electric Omoda E5 versions from the SHS-H hybrids', () => {
    const elite = CAR_DB.find(car => car.model === 'Omoda E5 Elite');
    const prestige = CAR_DB.find(car => car.model === 'Omoda E5 Prestige');
    expect(elite).toMatchObject({ powertrain: 'BEV', price: 149990, range: 278, battery: 50.6, power: 210, chargeAC: 6.6, chargeDC: 110, weightKg: 1660, lengthMm: 4545, heightMm: 1588, groundClearanceMm: 171 });
    expect(prestige).toMatchObject({ powertrain: 'BEV', price: 179990, range: 320, battery: 60.9, power: 210, chargeAC: 11, chargeDC: 130, weightKg: 1742, lengthMm: 4545, heightMm: 1588, groundClearanceMm: 171 });
    for (const car of [elite, prestige]) {
      expect(car?.features?.some(feature => feature.includes('372 L') && feature.includes('declarado'))).toBe(true);
      expect(car?.trunkLiters).toBe(372);
    }
    expect(elite?.features?.some(feature => feature.includes('câmera de ré'))).toBe(true);
    expect(prestige?.features?.some(feature => feature.includes('massagem'))).toBe(true);
    expect(elite?.img).not.toBe(prestige?.img);
    expect(elite?.img).not.toBe(CAR_DB.find(car => car.model === 'Omoda E5')?.img);
    expect(CAR_DB.find(car => car.model === 'Omoda 5 SHS-H Luxury')?.powertrain).toBe('HEV');
  });
  it('lists both Brazilian Arcfox T1 versions with launch specifications', () => {
    const versions = CAR_DB.filter(car => car.brand === 'BAIC' && car.model.startsWith('Arcfox T1 '));
    expect(versions.map(car => car.model)).toEqual(['Arcfox T1 Pro', 'Arcfox T1 Max']);
    expect(versions.map(car => car.price)).toEqual([129900, 139900]);
    for (const car of versions) {
      expect(car.range).toBe(283);
      expect(car.power).toBe(95);
      expect(car.battery).toBe(42.3);
      expect(car.features?.some(feature => feature.includes('EZT'))).toBe(true);
      expect(car.features?.some(feature => feature.includes('estacionamento automático'))).toBe(false);
    }
    expect(versions[1].features?.some(feature => feature.includes('indução') && feature.includes('opcional'))).toBe(true);
    expect(versions[1].features?.some(feature => feature.includes('frenagem autônoma'))).toBe(true);
  });
  it('lists only the Brazilian Arcfox T5 without an unconfirmed trim suffix', () => {
    const versions = CAR_DB.filter(car => car.brand === 'BAIC' && car.model.startsWith('Arcfox T5'));
    expect(versions).toHaveLength(1);
    const car = versions[0];
    expect(car).toMatchObject({ model: 'Arcfox T5', cat: 'SUV', powertrain: 'BEV',
      price: 219990, range: 362, power: 252, torque: 32.6, battery: 64.8,
      traction: 'FWD', chargeDC: 210, img: '/car-images/baic-arcfox-t5.webp',
      lengthMm: 4690, widthMm: 1936, heightMm: 1650, wheelbaseMm: 2845 });
    expect(isCarNew(car)).toBe(true);
    expect(car.features?.some(feature => /pré-venda/i.test(feature) && feature.includes('50 unidades') && feature.includes('31/12/2026'))).toBe(true);
    expect(car.features?.some(feature => feature.includes('362 km') && feature.includes('Inmetro') && feature.includes('imprensa'))).toBe(true);
    expect(car.features?.some(feature => /660|CLTC|7,5 s/.test(feature))).toBe(false);
    expect(car.features?.some(feature => feature.includes('Dimensões') && feature.includes('global oficial'))).toBe(true);
    // A adoção das quatro dimensões globais não autoriza completar outros campos.
    expect(car.energyMJkm).toBe(0.52); // Tabela PBEV dez/2026
    for (const field of ['chargeAC', 'weightKg', 'trunkLiters', 'groundClearanceMm',
      'warrantyYears', 'warrantyBatteryYears'] as const) {
      expect(car[field], field).toBeUndefined();
    }
  });
  it('should have at least one car', () => {
    expect(CAR_DB.length).toBeGreaterThan(0);
  });

  it('every car should have all required fields', () => {
    for (const car of CAR_DB) {
      expect(car.model).toBeDefined();
      expect(car.brand).toBeDefined();
      expect(car.price).toBeDefined();
      expect(car.range).toBeDefined();
      expect(car.cat).toBeDefined();
      expect(car.img).toBeDefined();
    }
  });

  it('every car should have non-empty string fields', () => {
    for (const car of CAR_DB) {
      expect(car.model.trim().length).toBeGreaterThan(0);
      expect(car.brand.trim().length).toBeGreaterThan(0);
      expect(car.cat.trim().length).toBeGreaterThan(0);
      expect(car.img.trim().length).toBeGreaterThan(0);
    }
  });

  it('every car should have valid price (positive number)', () => {
    for (const car of CAR_DB) {
      expect(car.price).toBeGreaterThan(0);
      expect(Number.isFinite(car.price)).toBe(true);
    }
  });

  it('every car should have valid range (positive number, zero only for HEV without electric mode)', () => {
    for (const car of CAR_DB) {
      if ((car.powertrain ?? 'BEV') === 'HEV') {
        expect(car.range, `${car.model}: HEV deve ter range 0 (sem modo elétrico)`).toBe(0);
      } else {
        expect(car.range).toBeGreaterThan(0);
        expect(Number.isFinite(car.range)).toBe(true);
      }
    }
  });

  it('every car should have a valid category', () => {
    const validCategories = ['Urbano', 'Compacto', 'SUV', 'Sedan', 'Luxo', 'Comercial'];
    for (const car of CAR_DB) {
      expect(validCategories).toContain(car.cat);
    }
  });

  it('model names should be unique', () => {
    const models = CAR_DB.map(c => c.model);
    const uniqueModels = new Set(models);
    expect(uniqueModels.size).toBe(models.length);
  });

  it('optional power should be a positive number when present', () => {
    for (const car of CAR_DB) {
      if (car.power !== undefined) {
        expect(car.power).toBeGreaterThan(0);
        expect(Number.isFinite(car.power)).toBe(true);
      }
    }
  });

  it('optional torque should be a positive number when present', () => {
    for (const car of CAR_DB) {
      if (car.torque !== undefined) {
        expect(car.torque).toBeGreaterThan(0);
        expect(Number.isFinite(car.torque)).toBe(true);
      }
    }
  });

  describe('dimension specs', () => {
    // Faixas físicas plausíveis para BEV à venda no Brasil (limites folgados
    // para não rejeitar edge cases reais; objetivos: detectar unidade errada,
    // dígito trocado ou campo em metros em vez de mm).
    const RANGES: Array<[keyof Car, number, number]> = [
      ['lengthMm', 2500, 6000],
      ['widthMm', 1450, 2100],
      // 3000 mm: furgões altos (eSprinter 2.718 mm etc.)
      ['heightMm', 1150, 3000],
      // 4000 mm: furgões grandes (eSprinter 3.665 mm, eView Grand 3.510 mm)
      ['wheelbaseMm', 1900, 4000],
      ['groundClearanceMm', 90, 300],
      ['weightKg', 700, 3500],
      // 12000 L: furgões de carga (eSprinter 10.500 L etc.)
      ['trunkLiters', 40, 12000],
    ];

    it('optional dimension fields should be integers within plausible ranges', () => {
      for (const car of CAR_DB) {
        for (const [field, min, max] of RANGES) {
          const value = car[field] as number | undefined;
          if (value !== undefined) {
            expect(typeof value).toBe('number');
          expect(Number.isFinite(value), `${car.model}.${String(field)} deve ser finito`).toBe(true);
          // até 1 casa decimal (fichas oficiais trazem valores como 115,5 mm)
          expect(Number.isInteger(Math.round(value * 10)), `${car.model}.${String(field)} deve ter no máximo 1 decimal`).toBe(true);
            expect(value, `${car.model}.${String(field)}=${value} fora da faixa ${min}-${max}`).toBeGreaterThanOrEqual(min);
            expect(value).toBeLessThanOrEqual(max);
          }
        }
      }
    });

    it('wheelbase should be smaller than length when both are present', () => {
      for (const car of CAR_DB) {
        if (car.wheelbaseMm !== undefined && car.lengthMm !== undefined) {
          expect(car.wheelbaseMm, `${car.model}: entre-eixos >= comprimento`).toBeLessThan(car.lengthMm);
        }
      }
    });

    it('ground clearance should be smaller than height when both are present', () => {
      for (const car of CAR_DB) {
        if (car.groundClearanceMm !== undefined && car.heightMm !== undefined) {
          expect(car.groundClearanceMm, `${car.model}: altura do solo >= altura`).toBeLessThan(car.heightMm);
        }
      }
    });
  });

  describe('powertrain specs', () => {
    const VALID_POWERTRAINS = ['BEV', 'PHEV', 'HEV', 'REEV'];

    it('powertrain should be a known value when present (absent = BEV)', () => {
      for (const car of CAR_DB) {
        if (car.powertrain !== undefined) {
          expect(VALID_POWERTRAINS, `${car.model}: powertrain inválido`).toContain(car.powertrain);
        }
      }
    });

    it('PHEV/REEV should have electric range and battery', () => {
      for (const car of CAR_DB) {
        if (car.powertrain === 'PHEV' || car.powertrain === 'REEV') {
          expect(car.electricRangeKm, `${car.model}: PHEV/REEV sem electricRangeKm`).toBeGreaterThan(0);
          // Bateria em kWh exige ficha técnica oficial; enquanto pendente, o campo fica ausente (fail-closed)
          if (car.battery !== undefined) {
            expect(car.battery, `${car.model}: battery inválida`).toBeGreaterThan(0);
          }
          expect(car.range, `${car.model}: range deve ser a autonomia elétrica PBEV`).toBe(car.electricRangeKm);
          // Combinada obrigatória (declarada pela montadora ou derivada de tanque oficial + km/L
          // Inmetro): base da fração elétrica α do simulador; sem ela o carro cai no fallback R×30
          expect(car.combinedRangeKm, `${car.model}: PHEV/REEV sem combinedRangeKm`).toBeGreaterThan(car.electricRangeKm!);
        }
      }
    });

    it('HEV should not have DC fast charging or electric-only range', () => {
      for (const car of CAR_DB) {
        if (car.powertrain === 'HEV') {
          expect(car.chargeDC, `${car.model}: HEV não tem recarga DC`).toBeFalsy();
          expect(car.electricRangeKm, `${car.model}: HEV não tem autonomia elétrica`).toBeUndefined();
        }
      }
    });
    it('fuel consumption should be plausible when present', () => {
      for (const car of CAR_DB) {
        if (car.fuelConsumptionKml !== undefined) {
          expect(car.fuelConsumptionKml, `${car.model}: km/L implausível`).toBeGreaterThanOrEqual(5);
          expect(car.fuelConsumptionKml, `${car.model}: km/L implausível`).toBeLessThanOrEqual(35);
        }
        // Flex exige etanol oficial (cidade); etanol sempre pior que gasolina
        if (car.fuelType2 === 'flex') {
          expect(car.fuelConsumptionKml, `${car.model}: flex sem km/L base`).toBeGreaterThan(0);
          expect(car.fuelConsumptionKmlEthanol, `${car.model}: flex sem etanol oficial`).toBeGreaterThan(0);
          expect(car.fuelConsumptionKmlEthanol!, `${car.model}: etanol deve ser pior que gasolina`).toBeLessThan(car.fuelConsumptionKml!);
        }
      }
    });

    it('every car should pass the default catalog filters (visible on first load)', () => {
      for (const car of CAR_DB) {
        // HEV não tem autonomia elétrica: passa o filtro minRange por definição
        if ((car.powertrain ?? 'BEV') !== 'HEV') {
          expect(car.range, `${car.model}: range abaixo do default`).toBeGreaterThanOrEqual(DEFAULT_MIN_RANGE);
        }
        expect(ALL_POWERTRAINS, `${car.model}: powertrain fora do default`).toContain(car.powertrain ?? 'BEV');
      }
    });

    it('every car image should be a local path or a live https URL', () => {
      for (const car of CAR_DB) {
        expect(car.img.startsWith('/car-images/') || car.img.startsWith('https://'), `${car.model}: img inválida`).toBe(true);
        expect(car.img, `${car.model}: img com URL morta conhecida`).not.toContain('1678122393858');
      }
    });
  });
});

describe('PRODUCT_AFFILIATE_LINKS (afiliados de eletromobilidade)', () => {
  const categories = ['carregador-portatil', 'wallbox-fixo', 'cabo', 'v2l', 'kit-porta-malas', 'tapetes', 'dashcam', 'protecao-eletrica', 'conectividade', 'organizacao', 'protecao-recarga', 'protecao-tela', 'energia-no-carro', 'limpeza', 'suporte-celular', 'capas', 'capa-de-chave', 'porta-malas', 'tomada-recarga', 'protecao-solar'];

  it('has the approved shortlist with unique ids and valid categories', () => {
    expect(PRODUCT_AFFILIATE_LINKS).toHaveLength(175);
    const ids = PRODUCT_AFFILIATE_LINKS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const product of PRODUCT_AFFILIATE_LINKS) {
      expect(categories, `${product.id}: categoria inválida`).toContain(product.category);
      expect(product.name.length, `${product.id}: sem nome`).toBeGreaterThan(0);
      expect(product.note.length, `${product.id}: sem nota`).toBeGreaterThan(0);
    }
  });

  it('has price reference and date for every product', () => {
    // Preços conferidos ao vivo em 09/12/2026 (ML) e 10/12/2026 (TAYNIU na
    // Amazon, R$ 1.505,75). A data deve ser uma das sessões de verificação.
    const verifiedDates = ['09/12/2026', '10/12/2026', '11/12/2026', '12/12/2026', '13/12/2026', '15/12/2026', '23/12/2026', '26/12/2026', '02/01/2027'];
    for (const product of PRODUCT_AFFILIATE_LINKS) {
      expect(product.priceRef, `${product.id}: sem preço de referência`).toMatch(/^R\$ /);
      expect(verifiedDates, `${product.id}: sem data da referência`).toContain(product.priceRefDate);
      expect(typeof product.url).toBe('string');
    }
    expect(PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'tayniu-portatil-7kw')!.priceRefDate).toBe(
      '10/12/2026',
    );
  });

  it('marks fixed wallboxes so the install CTA rule can be enforced', () => {
    const wallboxes = PRODUCT_AFFILIATE_LINKS.filter((p) => p.fixedWallbox);
    expect(wallboxes.map((p) => p.id).sort()).toEqual(['enelx-waybox-t2', 'intelar-wallbox-32a', 'intelbras-home-74kw', 'livoltek-atom-22kw', 'mfpower-wallbox-7kw', 'neocharge-nc22b-22kw', 'tramontina-wallbox-74kw', 'weg-wemob-parking-g2-22kw', 'weg-wemob-wall-g2']);
    for (const wallbox of wallboxes) {
      expect(wallbox.category).toBe('wallbox-fixo');
    }
  });

  it('fills Mercado Livre affiliate links (meli.la) for the 19 ML products', () => {
    // Links gerados 09/12/2026 na Central de Afiliados e Criadores do ML
    // (etiqueta gf20261209162042740), preços conferidos ao vivo na sessão.
    const expected: Record<string, { url: string; priceRef: string }> = {
      'vigomot-portatil-7kw': { url: 'https://meli.la/2h4aiEe', priceRef: 'R$ 481' },
      'bravebull-portatil-7kw': { url: 'https://meli.la/1Cta2sm', priceRef: 'R$ 508' },
      'intelbras-mini-eve-3kw': { url: 'https://meli.la/2wGsA8j', priceRef: 'R$ 2.199' },
      'intelbras-home-74kw': { url: 'https://meli.la/21Wt4Xj', priceRef: 'R$ 2.809' },
      'weg-wemob-wall-g2': { url: 'https://meli.la/2CJnFwC', priceRef: 'R$ 4.399' },
      'tramontina-wallbox-74kw': { url: 'https://meli.la/1Jhppv4', priceRef: 'R$ 3.999' },
      'extensor-tipo2-5m': { url: 'https://meli.la/1TY65cy', priceRef: 'R$ 799' },
      'adaptador-soprano-16a': { url: 'https://meli.la/1ywqRhb', priceRef: 'R$ 107' },
      'v2l-evsplugs': { url: 'https://meli.la/14xrJoP', priceRef: 'R$ 265' },
      'v2l-auxom-4kw': { url: 'https://meli.la/1RskXZR', priceRef: 'R$ 370' },
      'v2l-gwm-ora5': { url: 'https://meli.la/2xqft93', priceRef: 'R$ 139' },
      'v2l-cvlite-gac-baic': { url: 'https://meli.la/2A9V6mZ', priceRef: 'R$ 256' },
      'vonder-cav126': { url: 'https://meli.la/1VapTgi', priceRef: 'R$ 165' },
      'mini-compressor-usbc': { url: 'https://meli.la/1ezMRUz', priceRef: 'R$ 75' },
      'enelx-waybox-t2': { url: 'https://meli.la/1yVSU9p', priceRef: 'R$ 4.354' },
      'livoltek-atom-22kw': { url: 'https://meli.la/2gTgeWj', priceRef: 'R$ 4.329' },
      'weg-wemob-parking-g2-22kw': { url: 'https://meli.la/1ggkAYN', priceRef: 'R$ 5.699' },
      'neocharge-nc22b-22kw': { url: 'https://meli.la/2eUENTv', priceRef: 'R$ 3.932' },
      'tapete-dolphin-mini': { url: 'https://meli.la/2ogKL1s', priceRef: 'R$ 297' },
    };
    expect(Object.keys(expected)).toHaveLength(19);
    for (const [id, { url, priceRef }] of Object.entries(expected)) {
      const product = PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id);
      expect(product, `falta o produto ${id}`).toBeDefined();
      expect(product!.url).toBe(url);
      expect(product!.url).toMatch(/^https:\/\/meli\.la\//);
      expect(product!.priceRef).toBe(priceRef);
    }
  });

  it('has a buy URL for every product — no Amazon-only product left without a link', () => {
    // Decisão de Fabio em 10/12/2026: seguir com o PR Amazon e retirar o
    // MF Power portátil 3,5 kW, o único sem link (sem ASIN capturado).
    // Regra de renderização: url === '' => sem botão de compra.
    // Links Amazon gerados por Fabio no Chrome dele em 10/12/2026
    // (SiteStripe, tag guiapbevbrasi-20) e verificados — ver links abaixo.
    const amazonLinks: Record<string, string> = {
      'tayniu-portatil-7kw': 'https://link.amazon/B02axF7IC',
      'vedo-portatil-76kw': 'https://link.amazon/B0ajcmq9Q',
      'vedo-portatil-35kw': 'https://link.amazon/B03NZ1B7L',
      'generico-portatil-7kw': 'https://link.amazon/B07iifYQO',
      'mfpower-wallbox-7kw': 'https://link.amazon/B06gueoDI',
    };
    for (const [id, url] of Object.entries(amazonLinks)) {
      expect(PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!.url, `${id}: link Amazon`).toBe(url);
    }
    expect(PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'mfpower-portatil-35kw')).toBeUndefined();
    expect(PRODUCT_AFFILIATE_LINKS.filter((p) => p.url !== '')).toHaveLength(175);
  });

  it('uses real listing photos for every product', () => {
    // Decisão de Fabio em 09/12/2026: "Usa foto real dos disponíveis pelo ML".
    // Fotos baixadas dos anúncios em 09/12/2026 (ML) e 10/12/2026 (Amazon) e
    // servidas de public/images/affiliates/. A foto real (imageUrl) vence a
    // figura SVG. Nenhum produto ficou sem foto: o MF Power portátil 3,5 kW,
    // o único sem link e sem foto, saiu da shortlist em 10/12/2026 (decisão
    // de Fabio). Decisão de Fabio em 10/12/2026: foto do anúncio hospedada no
    // site também para os só-Amazon — a SiteStripe atual só gera link de
    // texto (a opção de imagem foi removida no novo desenho da barra).
    // Pendências de foto da leva de 15/12/2026: bolsa EVSPLUGS (link
    // meli.la/33cO9aQ respondeu 404 na leitura pública) e aspirador WAP
    // CAR (página de compartilhamento sem og:image) usam a figura
    // ilustrativa até a foto real ser capturada no Chrome de Fabio.
    // Sessão A: capa-ora5 (foto do anúncio mostra Ora 03 — não usar) e
    // pelicula-atto2-25-26 (link respondeu 404 na leitura pública).
    const semFoto = ['bolsa-cabo-tipo2-evsplugs', 'aspirador-wap-car', 'capa-ora5', 'pelicula-atto2-25-26'];
    for (const product of PRODUCT_AFFILIATE_LINKS) {
      expect(typeof product.imageUrl, `${product.id}: imageUrl deve ser string`).toBe('string');
      if (semFoto.includes(product.id)) {
        expect(product.imageUrl, `${product.id}: pendência de foto`).toBe('');
      } else {
        expect(product.imageUrl, `${product.id}: foto real do anúncio`).toBe(`/images/affiliates/${product.id}.jpg`);
      }
    }
    expect(PRODUCT_AFFILIATE_LINKS.filter((p) => p.imageUrl !== '')).toHaveLength(171);
  });

  it('includes the generic 7 kW portable (no defined brand) instead of a Feyree', () => {
    // Decisão de Fabio em 10/12/2026: o anúncio B0H4PYNWK8 não é Feyree
    // (nova leitura da página não traz nenhuma ocorrência da marca) e fica
    // no catálogo como genérico, sem marca inventada. A nota informa que é
    // um anúncio genérico sem marca definida e é exibida no card do produto.
    // A Feyree 3,5 kW saiu da shortlist em 10/12/2026 (decisão de Fabio:
    // troca pela VEDO 3,5 kW — o link enviado para a Feyree resolvia
    // para o VEDO, ASIN B0HFSFG972).
    // 26/12/2026: Fabio mandou adicionar outro produto, o portátil
    // Feyree 32 A do ML (link meli.la/2aSFx58, R$ 1.318 informado por
    // ele) — distinto dos anúncios de 10/12. Entra como 'compativel':
    // sem vendas/garantia comprovadas, não é Recomendado.
    const feyree = PRODUCT_AFFILIATE_LINKS.filter((p) => p.id.startsWith('feyree-'));
    expect(feyree).toHaveLength(1);
    expect(feyree[0]).toMatchObject({
      id: 'feyree-portatil-32a',
      category: 'carregador-portatil',
      priceRef: 'R$ 1.318',
      priceRefDate: '26/12/2026',
      url: 'https://meli.la/2aSFx58',
      fixedWallbox: false,
      nivel: 'compativel',
      nivelDesde: '2026-12-26',
    });
    const generic = PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'generico-portatil-7kw')!;
    expect(generic.category).toBe('carregador-portatil');
    expect(generic.fixedWallbox).toBe(false);
    expect(generic.name).toBe('Carregador Portátil 7 kW Genérico (Tipo 2, 32 A)');
    expect(generic.note).toContain('sem marca definida');
    expect(generic.priceRef).toBe('R$ 772');
    expect(generic.priceRefDate).toBe('10/12/2026');
    expect(generic.url).toBe('https://link.amazon/B07iifYQO');
    expect(generic.imageUrl).toBe('/images/affiliates/generico-portatil-7kw.jpg');
    // 26/12/2026: wallbox Intelar 32 A (~7 kW) informado por Fabio
    // (link meli.la/2ZkPuDC, R$ 1.785, foto do anúncio com RFID/app e
    // display em 16 A = ajuste de corrente). Marca da foto é Intelar,
    // não Feyree. Entra como 'compativel': sem vendas/garantia
    // comprovadas, não é Recomendado nem substitui o MF Power no box.
    expect(PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'intelar-wallbox-32a')).toMatchObject({
      category: 'wallbox-fixo',
      priceRef: 'R$ 1.785',
      priceRefDate: '26/12/2026',
      url: 'https://meli.la/2ZkPuDC',
      fixedWallbox: true,
      nivel: 'compativel',
      nivelDesde: '2026-12-26',
    });
  });

  it('includes the seven remaining products of the revised shortlist', () => {
    // Shortlist revisada 09/12/2026 (critério novo: melhores e mais vendidos,
    // independente de assistência no Brasil): VIGOMOT, Brave Bull, Intelbras
    // Mini EVE, WEG WEMOB Wall G2 e Tramontina, mais os 2 acessórios da §6
    // que nunca tinham entrado no código (adaptador EVSPLUGS e mini compressor
    // USB-C). Links ML preenchidos 09/12/2026 com preços conferidos ao vivo.
    const expected: Array<{ id: string; category: string; priceRef: string; url: string; fixedWallbox: boolean }> = [
      { id: 'vigomot-portatil-7kw', category: 'carregador-portatil', priceRef: 'R$ 481', url: 'https://meli.la/2h4aiEe', fixedWallbox: false },
      { id: 'bravebull-portatil-7kw', category: 'carregador-portatil', priceRef: 'R$ 508', url: 'https://meli.la/1Cta2sm', fixedWallbox: false },
      { id: 'intelbras-mini-eve-3kw', category: 'carregador-portatil', priceRef: 'R$ 2.199', url: 'https://meli.la/2wGsA8j', fixedWallbox: false },
      { id: 'weg-wemob-wall-g2', category: 'wallbox-fixo', priceRef: 'R$ 4.399', url: 'https://meli.la/2CJnFwC', fixedWallbox: true },
      { id: 'tramontina-wallbox-74kw', category: 'wallbox-fixo', priceRef: 'R$ 3.999', url: 'https://meli.la/1Jhppv4', fixedWallbox: true },
      { id: 'adaptador-soprano-16a', category: 'cabo', priceRef: 'R$ 107', url: 'https://meli.la/1ywqRhb', fixedWallbox: false },
      { id: 'mini-compressor-usbc', category: 'kit-porta-malas', priceRef: 'R$ 75', url: 'https://meli.la/1ezMRUz', fixedWallbox: false },
    ];
    for (const { id, category, priceRef, url, fixedWallbox } of expected) {
      const product = PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id);
      expect(product, `falta o produto ${id}`).toBeDefined();
      expect(product!.category).toBe(category);
      expect(product!.priceRef).toBe(priceRef);
      expect(product!.priceRefDate).toBe('09/12/2026');
      expect(product!.fixedWallbox).toBe(fixedWallbox);
      expect(product!.url).toBe(url);
      expect(product!.imageUrl).toBe(`/images/affiliates/${id}.jpg`);
      expect(product!.note.length, `${id}: sem nota`).toBeGreaterThan(0);
    }
    expect(PRODUCT_AFFILIATE_LINKS).toHaveLength(175);
    const vigomot = PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'vigomot-portatil-7kw')!;
    expect(vigomot.note).toContain('mais vendido');
    expect(vigomot.note).toContain('tomada 20 A');
  });

  it('updates the VEDO price reference to the live Amazon price', () => {
    // Shortlist revisada §9.3: R$ 1.280 (avaliação original) → R$ 1.100
    // (página da Amazon, captura antiga) → R$ 1.370, preço ao vivo
    // conferido na página da Amazon em 10/12/2026 (R$ 1.369,96).
    expect(PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'vedo-portatil-76kw')!.priceRef).toBe('R$ 1.370');
    expect(PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'vedo-portatil-76kw')!.priceRefDate).toBe('10/12/2026');
  });

  it('includes the four 11/22 kW wallboxes with ML links and the three-phase warning', () => {
    // Pesquisa 09/12/2026 (shortlist-wallbox-11-22kw.md): 82 carros do
    // catálogo aceitam 11 kW ou mais em AC. Links ML gerados e preços
    // conferidos ao vivo em 09/12/2026 (o Waybox está R$ 4.354 no anúncio
    // correto 7,2–22 kW, não R$ 3.299 da referência da pesquisa).
    const expected: Array<{ id: string; priceRef: string; url: string }> = [
      { id: 'enelx-waybox-t2', priceRef: 'R$ 4.354', url: 'https://meli.la/1yVSU9p' },
      { id: 'livoltek-atom-22kw', priceRef: 'R$ 4.329', url: 'https://meli.la/2gTgeWj' },
      { id: 'weg-wemob-parking-g2-22kw', priceRef: 'R$ 5.699', url: 'https://meli.la/1ggkAYN' },
      { id: 'neocharge-nc22b-22kw', priceRef: 'R$ 3.932', url: 'https://meli.la/2eUENTv' },
    ];
    for (const { id, priceRef, url } of expected) {
      const product = PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id);
      expect(product, `falta o produto ${id}`).toBeDefined();
      expect(product!.category).toBe('wallbox-fixo');
      expect(product!.fixedWallbox).toBe(true);
      expect(product!.priceRef).toBe(priceRef);
      expect(product!.priceRefDate).toBe('09/12/2026');
      expect(product!.url).toBe(url);
      expect(product!.url).toMatch(/^https:\/\/meli\.la\//);
      expect(product!.imageUrl).toBe(`/images/affiliates/${id}.jpg`);
      // 11/22 kW só existem em rede trifásica 380 V — o aviso é obrigatório.
      expect(product!.note).toContain('trifásica');
      expect(product!.note).toContain('7,4 kW carrega mais rápido');
    }
    expect(PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'enelx-waybox-t2')!.note).toContain('flexível');
  });

  it('classifica os produtos nos dois níveis (regra de 14/12/2026)', () => {
    // Atuais = Recomendado (regra antiga), exceto o plugue V2L do Ora 5,
    // exceção nomeada de Fabio em 11/12/2026, agora Compatível formal.
    const compativeis = PRODUCT_AFFILIATE_LINKS.filter((p) => p.nivel === 'compativel');
    expect(compativeis.map((p) => p.id).sort()).toEqual([
      'capa-aion-ut',
      'capa-atto2',
      'capa-b10',
      'capa-c10',
      'capa-chave-aion-y',
      'capa-chave-arcfox-t1',
      'capa-chave-atto2',
      'capa-chave-dolphin-plus',
      'capa-chave-ex2',
      'capa-chave-ex5',
      'capa-chave-gs4',
      'capa-chave-jaecoo5',
      'capa-chave-kona',
      'capa-chave-leapmotor',
      'capa-chave-maverick',
      'capa-chave-mg4-urban',
      'capa-chave-yuan',
      'capa-corolla-cross',
      'capa-corolla-hybrid',
      'capa-dolphin',
      'capa-dolphin-mini',
      'capa-dolphin-plus',
      'capa-ex2',
      'capa-ex30',
      'capa-ex5-eletrico',
      'capa-haval-h6',
      'capa-jaecoo5',
      'capa-jaecoo7',
      'capa-king',
      'capa-mg4-urban',
      'capa-omoda-5',
      'capa-ora03',
      'capa-ora5',
      'capa-song-pro',
      'capa-tiggo7',
      'capa-tiggo8',
      'capa-yaris-cross',
      'capa-yuan-plus',
      'capa-yuan-pro',
      'feyree-portatil-32a',
      'intelar-wallbox-32a',
      'pelicula-aion-ut',
      'pelicula-aion-v',
      'pelicula-aion-y',
      'pelicula-arcfox-t1',
      'pelicula-atto2-25-26',
      'pelicula-corolla-cross-xrx',
      'pelicula-corolla-hybrid',
      'pelicula-dolphin-plus',
      'pelicula-e208',
      'pelicula-ex2',
      'pelicula-ex30',
      'pelicula-ex5-eletrico',
      'pelicula-ex5-emi',
      'pelicula-gs4-hybrid',
      'pelicula-haval-h7',
      'pelicula-jaecoo7-elite',
      'pelicula-jaecoo7-luxury-prestige',
      'pelicula-jetour-s06',
      'pelicula-king',
      'pelicula-kona-hybrid',
      'pelicula-kwid-e-tech',
      'pelicula-leapmotor-b10',
      'pelicula-leapmotor-c10',
      'pelicula-maverick',
      'pelicula-mg4',
      'pelicula-omoda-5-e5',
      'pelicula-ora03-skin',
      'pelicula-ora5',
      'pelicula-spark-euv',
      'pelicula-tiggo7-phev',
      'pelicula-tiggo8-pro-hybrid',
      'pelicula-yaris-cross',
      'pelicula-yuan-plus',
      'pelicula-yuan-pro',
      'porta-malas-atto2',
      'porta-malas-c10',
      'porta-malas-jaecoo5',
      'porta-malas-jaecoo7',
      'tapete-atto2',
      'tapete-b10',
      'tapete-c10',
      'tapete-corolla-cross-grid',
      'tapete-dolphin-gs-grid',
      'tapete-ex2-grid',
      'tapete-ex5-eletrico',
      'tapete-ex5-emi-grid',
      'tapete-gs4',
      'tapete-haval-h6-elri',
      'tapete-haval-h7',
      'tapete-jaecoo5',
      'tapete-king',
      'tapete-maverick-hybrid',
      'tapete-mg4-urban',
      'tapete-omoda-5-shs-h',
      'tapete-omoda-e5-eletrico',
      'tapete-ora03',
      'tapete-song-plus',
      'tapete-song-pro',
      'tapete-spark-euv',
      'tapete-tiggo8-pro-max',
      'tapete-yuan-plus',
      'tapete-yuan-pro',
      'v2l-gwm-ora5',
      'v2l-mg',
    ]);
    expect(
      PRODUCT_AFFILIATE_LINKS.filter((p) => p.nivel === 'recomendado'),
    ).toHaveLength(70);
    for (const product of PRODUCT_AFFILIATE_LINKS) {
      expect(['recomendado', 'compativel'], product.id).toContain(product.nivel);
      // nivelDesde ISO = entrada no catálogo (histórico do repo).
      expect(product.nivelDesde, product.id).toMatch(/^(2026-12|2027-01)-\d{2}$/);
    }
    const byId = (id: string) => PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
    expect(byId('v2l-gwm-ora5').nivelDesde).toBe('2026-12-11');
    expect(byId('tapete-dolphin-mini').nivelDesde).toBe('2026-12-13');
    expect(byId('v2l-cvlite-gac-baic').nivelDesde).toBe('2026-12-12');
    expect(byId('vedo-portatil-35kw').nivelDesde).toBe('2026-12-10');
    expect(byId('vigomot-portatil-7kw').nivelDesde).toBe('2026-12-09');
    // Textos exatos aprovados.
    expect(AFFILIATE_NIVEL_LABELS).toEqual({
      recomendado: 'Recomendado pelo Guia',
      compativel: 'Compatível com o seu modelo',
    });
    expect(AFFILIATE_COMPATIVEL_CAVEAT).toBe(
      'Compatível: encaixe confirmado, ainda sem vendas no Guia. Recomendado: já comprovado.',
    );
    // Teto de ~180 caracteres por nota de produto (corte aprovado 17/12/2026),
    // mantidos compatibilidade exata e avisos técnicos.
    for (const product of PRODUCT_AFFILIATE_LINKS) {
      expect(product.note.length, `${product.id}: nota acima do teto`).toBeLessThanOrEqual(180);
    }
  });

  it('leva de 15/12/2026: 20 produtos com link, preço inteiro e nível', () => {
    const expected: Record<string, { url: string; priceRef: string; nivel: string }> = {
      'tapete-ex2-grid': { url: 'https://meli.la/1v3eyCq', priceRef: 'R$ 359', nivel: 'compativel' },
      'tapete-song-plus': { url: 'https://meli.la/1jEPQiv', priceRef: 'R$ 409', nivel: 'compativel' },
      'tapete-song-pro': { url: 'https://meli.la/2NM3FwQ', priceRef: 'R$ 439', nivel: 'compativel' },
      'tapete-haval-h6-elri': { url: 'https://meli.la/2w3eGEZ', priceRef: 'R$ 449', nivel: 'compativel' },
      'v2l-mg': { url: 'https://meli.la/333r7Aw', priceRef: 'R$ 289', nivel: 'compativel' },
      'tapete-dolphin-gs-grid': { url: 'https://meli.la/2YJyvwN', priceRef: 'R$ 368', nivel: 'compativel' },
      'dashcam-70mai-a800se': { url: 'https://meli.la/2q34H3q', priceRef: 'R$ 883', nivel: 'recomendado' },
      'dashcam-ddpai-n1-dual': { url: 'https://meli.la/1sRwozF', priceRef: 'R$ 512', nivel: 'recomendado' },
      'clamper-mobi-box-220v': { url: 'https://meli.la/1Tu9SBe', priceRef: 'R$ 377', nivel: 'recomendado' },
      'clamper-mobi-box-380v': { url: 'https://meli.la/2pruWDe', priceRef: 'R$ 1.100', nivel: 'recomendado' },
      'adaptador-carplay-d-densen': { url: 'https://meli.la/2aRXaAZ', priceRef: 'R$ 94', nivel: 'recomendado' },
      'adaptador-carlinkit-mini-ultra': { url: 'https://meli.la/2Ayn4Sg', priceRef: 'R$ 120', nivel: 'recomendado' },
      'bolsa-cabo-tipo2-evsplugs': { url: 'https://meli.la/33cO9aQ', priceRef: 'R$ 67', nivel: 'recomendado' },
      'suporte-parede-tipo2-asonx': { url: 'https://meli.la/1Y2CLfi', priceRef: 'R$ 39', nivel: 'recomendado' },
      'capa-chuva-porta-recarga': { url: 'https://meli.la/1csPYi4', priceRef: 'R$ 52', nivel: 'recomendado' },
      'pelicula-dolphin': { url: 'https://meli.la/2wjhd1v', priceRef: 'R$ 71', nivel: 'recomendado' },
      'pelicula-dolphin-mini': { url: 'https://meli.la/2J8aLTb', priceRef: 'R$ 69', nivel: 'recomendado' },
      'carregador-usbc-toocki-60w': { url: 'https://meli.la/1DZ2LLy', priceRef: 'R$ 42', nivel: 'recomendado' },
      'aspirador-wap-car': { url: 'https://meli.la/1SXGVMu', priceRef: 'R$ 95', nivel: 'recomendado' },
      'suporte-magnetico-ugreen': { url: 'https://meli.la/1vqQe8K', priceRef: 'R$ 79', nivel: 'recomendado' },
    };
    expect(Object.keys(expected)).toHaveLength(20);
    for (const [id, exp] of Object.entries(expected)) {
      const product = PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
      expect(product, id).toBeDefined();
      expect(product.url, id).toBe(exp.url);
      expect(product.priceRef, id).toBe(exp.priceRef);
      expect(product.priceRef, `${id}: preço inteiro sem centavos`).not.toContain(',');
      expect(product.priceRefDate, id).toBe('15/12/2026');
      expect(product.nivel, id).toBe(exp.nivel);
      expect(product.nivelDesde, id).toBe('2026-12-15');
      expect(product.fixedWallbox, `${id}: não é wallbox`).toBe(false);
    }
    // Link duplicado mais caro do Clamper 220 V nunca entra.
    expect(PRODUCT_AFFILIATE_LINKS.some((p) => p.url === 'https://meli.la/249Ms1v')).toBe(false);
    // Clamper é proteção, não wallbox: nota de eletricista, sem CTA indevido.
    expect(PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'clamper-mobi-box-220v')!.note).toContain('eletricista');
    expect(PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'clamper-mobi-box-380v')!.note).toContain('trifásica');
    // V2L MG: aviso NBR sem afirmar padrão BR garantido.
    const v2lMg = PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'v2l-mg')!;
    expect(v2lMg.note).toContain('não cita a norma NBR 14136');
    expect(v2lMg.note).not.toContain('padrão BR garantido');
  });

  it('nota pública não traz anotação interna de comissão ou de post', () => {
    for (const product of PRODUCT_AFFILIATE_LINKS) {
      expect(product.note, product.id).not.toMatch(/comiss|de post|só em lista/i);
    }
  });

  it('leva de 23/12/2026: 23 produtos no anúncio original, pinados só nos modelos do anúncio', () => {
    const leva = PRODUCT_AFFILIATE_LINKS.filter((p) => p.nivelDesde === '2026-12-23');
    // A bandeja do Jaecoo 7 trocou de anúncio em 02/01/2027 (nota 4,2: Compatível).
    expect(leva).toHaveLength(23);
    expect(PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'porta-malas-jaecoo7')).toMatchObject({
      url: 'https://meli.la/1E9o2D6', priceRef: 'R$ 284', priceRefDate: '02/01/2027', nivel: 'compativel', nivelDesde: '2027-01-02',
    });
    for (const product of leva) {
      expect(product.url, product.id).toMatch(/^https:\/\/meli\.la\/\w+$/);
      expect(product.priceRef, product.id).toMatch(/^R\$ \d+$/);
      expect(product.priceRefDate, product.id).toBe('23/12/2026');
    }
    expect(new Set(PRODUCT_AFFILIATE_LINKS.map((p) => p.url)).size).toBe(PRODUCT_AFFILIATE_LINKS.length);
    const pins: Record<string, string[]> = {
      'tapete-atto2': ['byd-atto-2-gl', 'byd-atto-2-gs'],
      'tapete-jaecoo7': ['jaecoo-jaecoo-7-elite', 'jaecoo-jaecoo-7-luxury', 'jaecoo-jaecoo-7-prestige'],
      'tapete-ora5': ['gwm-ora-5-bev45', 'gwm-ora-5'],
      'tapete-aion-ut': ['gac-aion-ut-premium', 'gac-aion-ut-elite'],
      'tapete-c10': ['leapmotor-c10-bev', 'leapmotor-c10-reev'],
      'tapete-spark-euv': ['chevrolet-spark-euv'],
      'tapete-jaecoo5': ['jaecoo-jaecoo-5-comfort', 'jaecoo-jaecoo-5-prestige'],
      'tapete-gs4': ['gac-gs4-premium', 'gac-gs4-elite'],
      'tapete-mg4-urban': ['mg-motor-mg4-urban-comfort', 'mg-motor-mg4-urban-luxury', 'mg-motor-mg4-urban-luxury-54kwh'],
      'tapete-b10': ['leapmotor-b10-bev', 'leapmotor-b10-reev'],
      'tapete-haval-h7': ['gwm-haval-h7-phev'],
      'porta-malas-jaecoo7': ['jaecoo-jaecoo-7-elite', 'jaecoo-jaecoo-7-luxury', 'jaecoo-jaecoo-7-prestige'],
      'porta-malas-atto2': ['byd-atto-2-gl', 'byd-atto-2-gs'],
      'porta-malas-c10': ['leapmotor-c10-bev', 'leapmotor-c10-reev'],
      'porta-malas-jaecoo5': ['jaecoo-jaecoo-5-comfort', 'jaecoo-jaecoo-5-prestige'],
      'capa-c10': ['leapmotor-c10-bev', 'leapmotor-c10-reev'],
      'capa-b10': ['leapmotor-b10-bev', 'leapmotor-b10-reev'],
      'capa-jaecoo5': ['jaecoo-jaecoo-5-comfort', 'jaecoo-jaecoo-5-prestige'],
      'capa-ex5-eletrico': ['geely-ex5-pro', 'geely-ex5-max'],
      'pelicula-haval-h7': ['gwm-haval-h7-phev'],
      'pelicula-aion-ut': ['gac-aion-ut-premium', 'gac-aion-ut-elite'],
    };
    const carSlugs = new Set(CAR_DB.map((car) => toSlug(car.brand, car.model)));
    for (const [id, slugs] of Object.entries(pins)) {
      const found = Object.entries(MODEL_ACCESSORY_PRODUCTS).filter(([, ids]) => ids.includes(id)).map(([slug]) => slug);
      expect(found.sort(), id).toEqual([...slugs].sort());
      for (const slug of slugs) expect(carSlugs, `${id}: ${slug} fora do catálogo`).toContain(slug);
    }
    // Tomada de 32 A: sempre com eletricista e circuito dedicado.
    for (const product of leva.filter((p) => p.category === 'tomada-recarga')) {
      expect(product.note, product.id).toContain('eletricista');
      expect(product.note, product.id).toContain('circuito dedicado');
    }
  });

  it('leva 1 do mínimo por modelo (15/12/2026): 18 produtos, preço inteiro, avisos', () => {
    const expected: Record<string, { url: string; priceRef: string; nivel: string; category: string }> = {
      'tapete-dolphin': { url: 'https://meli.la/2QETnM3', priceRef: 'R$ 347', nivel: 'recomendado', category: 'tapetes' },
      'tapete-ex5-emi-grid': { url: 'https://meli.la/2tUziLt', priceRef: 'R$ 406', nivel: 'compativel', category: 'tapetes' },
      'tapete-omoda-e5': { url: 'https://meli.la/2poJhW4', priceRef: 'R$ 399', nivel: 'recomendado', category: 'tapetes' },
      'tapete-corolla-cross-grid': { url: 'https://meli.la/2UBXZHV', priceRef: 'R$ 367', nivel: 'compativel', category: 'tapetes' },
      'tapete-yaris-cross-grid': { url: 'https://meli.la/1KhWm7a', priceRef: 'R$ 319', nivel: 'recomendado', category: 'tapetes' },
      'capa-dolphin-mini': { url: 'https://meli.la/1oPh4oC', priceRef: 'R$ 289', nivel: 'compativel', category: 'capas' },
      'capa-dolphin': { url: 'https://meli.la/2fpHqWd', priceRef: 'R$ 299', nivel: 'compativel', category: 'capas' },
      'capa-song-plus': { url: 'https://meli.la/18c7GL9', priceRef: 'R$ 309', nivel: 'recomendado', category: 'capas' },
      'capa-song-pro': { url: 'https://meli.la/21TuT2i', priceRef: 'R$ 295', nivel: 'compativel', category: 'capas' },
      'capa-king': { url: 'https://meli.la/2Bmc7QH', priceRef: 'R$ 258', nivel: 'compativel', category: 'capas' },
      'capa-haval-h6': { url: 'https://meli.la/1bxbDCm', priceRef: 'R$ 424', nivel: 'compativel', category: 'capas' },
      'capa-ex2': { url: 'https://meli.la/1r9bukm', priceRef: 'R$ 415', nivel: 'compativel', category: 'capas' },
      'capa-corolla-cross': { url: 'https://meli.la/1E7c3J3', priceRef: 'R$ 304', nivel: 'compativel', category: 'capas' },
      'capa-yaris-cross': { url: 'https://meli.la/1S7Y78L', priceRef: 'R$ 465', nivel: 'compativel', category: 'capas' },
      'capa-chave-byd': { url: 'https://meli.la/1pfa6U1', priceRef: 'R$ 35', nivel: 'recomendado', category: 'capa-de-chave' },
      'capa-chave-ex2': { url: 'https://meli.la/1btPaTt', priceRef: 'R$ 44', nivel: 'compativel', category: 'capa-de-chave' },
      'capa-chave-toyota': { url: 'https://meli.la/2ZVC478', priceRef: 'R$ 81', nivel: 'recomendado', category: 'capa-de-chave' },
      'capa-chave-ora03': { url: 'https://meli.la/1cbPdH7', priceRef: 'R$ 33', nivel: 'recomendado', category: 'capa-de-chave' },
    };
    expect(Object.keys(expected)).toHaveLength(18);
    for (const [id, exp] of Object.entries(expected)) {
      const product = PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
      expect(product, id).toBeDefined();
      expect(product.url, id).toBe(exp.url);
      expect(product.priceRef, id).toBe(exp.priceRef);
      expect(product.priceRef, `${id}: preço inteiro sem centavos`).not.toContain(',');
      // Capa de chave BYD reconferida em 23/12: o anúncio baixou de preço.
      expect(product.priceRefDate, id).toBe(id === 'capa-chave-byd' ? '23/12/2026' : '15/12/2026');
      expect(product.nivel, id).toBe(exp.nivel);
      expect(product.nivelDesde, id).toBe('2026-12-15');
      expect(product.category, id).toBe(exp.category);
      expect(product.fixedWallbox, id).toBe(false);
      expect(product.imageUrl, `${id}: foto real do anúncio`).toBe(`/images/affiliates/${id}.jpg`);
    }
    const byId = (id: string) => PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
    // Capas: aviso de garagem coberta / não impermeável em todas.
    for (const product of PRODUCT_AFFILIATE_LINKS.filter((p) => p.category === 'capas')) {
      expect(product.note, product.id).toContain('garagem coberta');
      expect(product.note, product.id).toContain('não é impermeável');
    }
    // Ressalvas honestas nomeadas.
    expect(byId('capa-king').note).toContain('helanca universal, não sob medida declarada');
    expect(byId('capa-ex2').note).toContain('com cupom');
    expect(byId('capa-ex2').note).toContain('R$ 465 sem cupom');
    expect(byId('capa-haval-h6').note).toContain('PHEV AWD');
    // Capas de chave: aviso de formato em todas.
    for (const product of PRODUCT_AFFILIATE_LINKS.filter((p) => p.category === 'capa-de-chave')) {
      expect(product.note, product.id).toContain('Confira o formato da sua chave');
    }
  });


  it('sessão A + Ora 5 (15/12/2026): 25 produtos, preço inteiro, avisos', () => {
    const expected: Record<string, { url: string; priceRef: string; nivel: string; category: string }> = {
      'capa-ora5': { url: 'https://meli.la/2soqEXF', priceRef: 'R$ 465', nivel: 'compativel', category: 'capas' },
      'capa-chave-ora5': { url: 'https://meli.la/1CV1ah7', priceRef: 'R$ 44', nivel: 'recomendado', category: 'capa-de-chave' },
      'pelicula-ora5': { url: 'https://meli.la/315kVww', priceRef: 'R$ 121', nivel: 'compativel', category: 'protecao-tela' },
      'tapete-king': { url: 'https://meli.la/13q6kXY', priceRef: 'R$ 590', nivel: 'compativel', category: 'tapetes' },
      'pelicula-king': { url: 'https://meli.la/1SUwPQQ', priceRef: 'R$ 56', nivel: 'compativel', category: 'protecao-tela' },
      'capa-chave-atto2': { url: 'https://meli.la/1cQt81R', priceRef: 'R$ 39', nivel: 'compativel', category: 'capa-de-chave' },
      'pelicula-atto2-25-26': { url: 'https://meli.la/2g1yF7k', priceRef: 'R$ 141', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-atto2-gs-26-27': { url: 'https://meli.la/1acYC44', priceRef: 'R$ 119', nivel: 'recomendado', category: 'protecao-tela' },
      'capa-atto2': { url: 'https://meli.la/2HaWodK', priceRef: 'R$ 145', nivel: 'compativel', category: 'capas' },
      'pelicula-ex2': { url: 'https://meli.la/1ZgHdS7', priceRef: 'R$ 71', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-song-plus': { url: 'https://meli.la/1ntq9z3', priceRef: 'R$ 109', nivel: 'recomendado', category: 'protecao-tela' },
      'pelicula-song-pro': { url: 'https://meli.la/2uijEAH', priceRef: 'R$ 80', nivel: 'recomendado', category: 'protecao-tela' },
      'capa-chave-haval-h6': { url: 'https://meli.la/2vJusnw', priceRef: 'R$ 87', nivel: 'recomendado', category: 'capa-de-chave' },
      'pelicula-haval-h6': { url: 'https://meli.la/217JSVj', priceRef: 'R$ 133', nivel: 'recomendado', category: 'protecao-tela' },
      'capa-haval-h6-helanca': { url: 'https://meli.la/1t4kpUJ', priceRef: 'R$ 246', nivel: 'recomendado', category: 'capas' },
      'capa-chave-jaecoo7': { url: 'https://meli.la/33axjVD', priceRef: 'R$ 55', nivel: 'recomendado', category: 'capa-de-chave' },
      'pelicula-jaecoo7-luxury-prestige': { url: 'https://meli.la/1FxsmPr', priceRef: 'R$ 127', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-jaecoo7-elite': { url: 'https://meli.la/1Sfrk6u', priceRef: 'R$ 111', nivel: 'compativel', category: 'protecao-tela' },
      'capa-jaecoo7': { url: 'https://meli.la/1j9eueV', priceRef: 'R$ 239', nivel: 'compativel', category: 'capas' },
      'capa-chave-mg4-urban': { url: 'https://meli.la/2Gc6tBx', priceRef: 'R$ 39', nivel: 'compativel', category: 'capa-de-chave' },
      'capa-mg4-urban': { url: 'https://meli.la/288xHDy', priceRef: 'R$ 465', nivel: 'compativel', category: 'capas' },
      'capa-chave-aion-ut': { url: 'https://meli.la/196QjAA', priceRef: 'R$ 45', nivel: 'recomendado', category: 'capa-de-chave' },
      'capa-aion-ut': { url: 'https://meli.la/1Qitzoz', priceRef: 'R$ 465', nivel: 'compativel', category: 'capas' },
      'pelicula-yaris-cross': { url: 'https://meli.la/1rvBrhX', priceRef: 'R$ 103', nivel: 'compativel', category: 'protecao-tela' },
      'capa-chave-yaris-cross': { url: 'https://meli.la/27pRjaV', priceRef: 'R$ 34', nivel: 'recomendado', category: 'capa-de-chave' },
    };
    expect(Object.keys(expected)).toHaveLength(25);
    for (const [id, exp] of Object.entries(expected)) {
      const product = PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
      expect(product, id).toBeDefined();
      expect(product.url, id).toBe(exp.url);
      expect(product.priceRef, id).toBe(exp.priceRef);
      expect(product.priceRef, `${id}: preço inteiro sem centavos`).not.toContain(',');
      expect(product.priceRefDate, id).toBe('15/12/2026');
      expect(product.nivel, id).toBe(exp.nivel);
      expect(product.nivelDesde, id).toBe('2026-12-15');
      expect(product.category, id).toBe(exp.category);
      expect(product.fixedWallbox, id).toBe(false);
    }
    const byId = (id: string) => PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
    // Avisos obrigatórios por categoria/ressalva.
    for (const product of PRODUCT_AFFILIATE_LINKS.filter((p) => p.category === 'capas')) {
      expect(product.note, product.id).toContain('garagem coberta');
      expect(product.note, product.id).toContain('não é impermeável');
    }
    for (const product of PRODUCT_AFFILIATE_LINKS.filter((p) => p.category === 'capa-de-chave')) {
      expect(product.note, product.id).toContain('Confira o formato da sua chave');
    }
    expect(byId('pelicula-jaecoo7-luxury-prestige').note).toContain('não serve no Elite');
    expect(byId('pelicula-jaecoo7-luxury-prestige').note).toContain('devolvido com frequência');
    expect(byId('pelicula-yaris-cross').note).toContain('não especifica versão/medida');
    expect(byId('capa-ora5').note).toContain('serve somente no modelo GWM Ora 5');
    expect(byId('capa-ora5').imageUrl).toBe('');
    expect(byId('pelicula-atto2-25-26').imageUrl).toBe('');
  });

  it('sessão B do mínimo por modelo (15/12/2026): 20 produtos, preço inteiro, avisos', () => {
    const expected: Record<string, { url: string; priceRef: string; nivel: string; category: string }> = {
      'tapete-ex5-eletrico': { url: 'https://meli.la/2dGjVfp', priceRef: 'R$ 402', nivel: 'compativel', category: 'tapetes' },
      'tapete-yuan-plus': { url: 'https://meli.la/1Cidofi', priceRef: 'R$ 479', nivel: 'compativel', category: 'tapetes' },
      'tapete-yuan-pro': { url: 'https://meli.la/1v5Q221', priceRef: 'R$ 479', nivel: 'compativel', category: 'tapetes' },
      'tapete-omoda-5-shs-h': { url: 'https://meli.la/1MhNds6', priceRef: 'R$ 490', nivel: 'compativel', category: 'tapetes' },
      'tapete-corolla-hybrid-grid': { url: 'https://meli.la/1WRtzkC', priceRef: 'R$ 327', nivel: 'recomendado', category: 'tapetes' },
      'tapete-tiggo8-pro-max': { url: 'https://meli.la/2TbJxR3', priceRef: 'R$ 364', nivel: 'compativel', category: 'tapetes' },
      'pelicula-ex5-eletrico': { url: 'https://meli.la/2Uf4hsV', priceRef: 'R$ 249', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-ex5-emi': { url: 'https://meli.la/1DMBix3', priceRef: 'R$ 237', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-tiggo7-phev': { url: 'https://meli.la/2kaWNBo', priceRef: 'R$ 121', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-tiggo8-pro-hybrid': { url: 'https://meli.la/1MuJQ5V', priceRef: 'R$ 104', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-aion-v': { url: 'https://meli.la/16hEf93', priceRef: 'R$ 94', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-aion-y': { url: 'https://meli.la/2tBLqsU', priceRef: 'R$ 161', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-gs4-hybrid': { url: 'https://meli.la/11WDXHV', priceRef: 'R$ 134', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-leapmotor-b10': { url: 'https://meli.la/176sRjV', priceRef: 'R$ 95', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-leapmotor-c10': { url: 'https://meli.la/2yVZoZd', priceRef: 'R$ 95', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-spark-euv': { url: 'https://meli.la/22nzGo5', priceRef: 'R$ 85', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-ora03-skin': { url: 'https://meli.la/1RQr1Qg', priceRef: 'R$ 204', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-e208': { url: 'https://meli.la/1Cou6AH', priceRef: 'R$ 84', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-corolla-hybrid': { url: 'https://meli.la/2SbCDiN', priceRef: 'R$ 190', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-corolla-cross-xrx': { url: 'https://meli.la/1EUbFN5', priceRef: 'R$ 251', nivel: 'compativel', category: 'protecao-tela' },
    };
    expect(Object.keys(expected)).toHaveLength(20);
    for (const [id, exp] of Object.entries(expected)) {
      const product = PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
      expect(product, id).toBeDefined();
      expect(product.url, id).toBe(exp.url);
      expect(product.priceRef, id).toBe(exp.priceRef);
      expect(product.priceRef, `${id}: preço inteiro sem centavos`).not.toContain(',');
      expect(product.priceRefDate, id).toBe('15/12/2026');
      expect(product.nivel, id).toBe(exp.nivel);
      expect(product.nivelDesde, id).toBe('2026-12-15');
      expect(product.category, id).toBe(exp.category);
      expect(product.fixedWallbox, id).toBe(false);
    }
    const byId = (id: string) => PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
    // Ressalvas honestas nomeadas da sessão B.
    expect(byId('tapete-tiggo8-pro-max').note).toContain('não declara o Tiggo 8 Pro PHEV');
    expect(byId('pelicula-aion-v').note).toContain('também cita o Aion UT');
    expect(byId('pelicula-ora03-skin').note).toContain('não declara o Ora 03 GT');
    expect(byId('pelicula-e208').note).toContain('não declara "e-208" no título');
    expect(byId('pelicula-corolla-cross-xrx').note).toContain('declara a versão XRX');
    expect(byId('tapete-ex5-eletrico').note).toContain('Não mapeado para o EX5 EM-i');
  });

  it('sessão C do mínimo por modelo (15/12/2026): 21 produtos, preço inteiro, avisos', () => {
    const expected: Record<string, { url: string; priceRef: string; nivel: string; category: string }> = {
      'capa-yuan-plus': { url: 'https://meli.la/29Vb64s', priceRef: 'R$ 216', nivel: 'compativel', category: 'capas' },
      'capa-yuan-pro': { url: 'https://meli.la/1c8Vyan', priceRef: 'R$ 172', nivel: 'compativel', category: 'capas' },
      'capa-ora03': { url: 'https://meli.la/2srECdM', priceRef: 'R$ 351', nivel: 'compativel', category: 'capas' },
      'capa-corolla-hybrid': { url: 'https://meli.la/33577aE', priceRef: 'R$ 299', nivel: 'compativel', category: 'capas' },
      'capa-tiggo7': { url: 'https://meli.la/2j3oBHC', priceRef: 'R$ 216', nivel: 'compativel', category: 'capas' },
      'capa-tiggo8': { url: 'https://meli.la/2kc37Vd', priceRef: 'R$ 231', nivel: 'compativel', category: 'capas' },
      'capa-ex30': { url: 'https://meli.la/2Ri2PXE', priceRef: 'R$ 340', nivel: 'compativel', category: 'capas' },
      'capa-e208': { url: 'https://meli.la/23gARjw', priceRef: 'R$ 263', nivel: 'recomendado', category: 'capas' },
      'capa-omoda-5': { url: 'https://meli.la/2ek5uT4', priceRef: 'R$ 174', nivel: 'compativel', category: 'capas' },
      'capa-chave-yuan': { url: 'https://meli.la/29ikvZA', priceRef: 'R$ 39', nivel: 'compativel', category: 'capa-de-chave' },
      'capa-chave-corolla-hybrid': { url: 'https://meli.la/221KWZA', priceRef: 'R$ 34', nivel: 'recomendado', category: 'capa-de-chave' },
      'capa-chave-tiggo': { url: 'https://meli.la/31kVdTh', priceRef: 'R$ 32', nivel: 'recomendado', category: 'capa-de-chave' },
      'capa-chave-e208': { url: 'https://meli.la/1md3i6b', priceRef: 'R$ 32', nivel: 'recomendado', category: 'capa-de-chave' },
      'capa-chave-aion-v': { url: 'https://meli.la/1Bb323z', priceRef: 'R$ 69', nivel: 'recomendado', category: 'capa-de-chave' },
      'capa-chave-aion-y': { url: 'https://meli.la/28irVMJ', priceRef: 'R$ 60', nivel: 'compativel', category: 'capa-de-chave' },
      'capa-chave-gs4': { url: 'https://meli.la/1753TCy', priceRef: 'R$ 40', nivel: 'compativel', category: 'capa-de-chave' },
      'capa-chave-leapmotor': { url: 'https://meli.la/2vGKxZY', priceRef: 'R$ 72', nivel: 'compativel', category: 'capa-de-chave' },
      'capa-chave-jetour-s06': { url: 'https://meli.la/18QG5W7', priceRef: 'R$ 52', nivel: 'recomendado', category: 'capa-de-chave' },
      'capa-chave-spark-euv': { url: 'https://meli.la/29auY2x', priceRef: 'R$ 37', nivel: 'recomendado', category: 'capa-de-chave' },
      'capa-chave-ex5': { url: 'https://meli.la/1dcbSFW', priceRef: 'R$ 35', nivel: 'compativel', category: 'capa-de-chave' },
      'capa-chave-omoda-5': { url: 'https://meli.la/1qKBbkK', priceRef: 'R$ 29', nivel: 'recomendado', category: 'capa-de-chave' },
    };
    expect(Object.keys(expected)).toHaveLength(21);
    for (const [id, exp] of Object.entries(expected)) {
      const product = PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
      expect(product, id).toBeDefined();
      expect(product.url, id).toBe(exp.url);
      expect(product.priceRef, id).toBe(exp.priceRef);
      expect(product.priceRef, `${id}: preço inteiro sem centavos`).not.toContain(',');
      expect(product.priceRefDate, id).toBe('15/12/2026');
      expect(product.nivel, id).toBe(exp.nivel);
      expect(product.nivelDesde, id).toBe('2026-12-15');
      expect(product.category, id).toBe(exp.category);
      expect(product.fixedWallbox, id).toBe(false);
      if (exp.category === 'capas') {
        expect(product.note, id).toContain('não é impermeável');
      }
      if (exp.category === 'capa-de-chave') {
        expect(product.note, id).toContain('Confira o formato da sua chave');
      }
    }
    const byId = (id: string) => PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
    // Ressalvas honestas nomeadas da sessão C.
    expect(byId('capa-ora03').note).toContain('o Ora 03 GT fica fora');
    expect(byId('capa-ex30').note).toContain('preparo de 22 dias');
    expect(byId('capa-e208').note).toContain('mesma carroceria do e-208');
    expect(byId('capa-chave-yuan').note).toContain('o Yuan Pro entra pelo mesmo formato');
    expect(byId('capa-chave-ex5').note).toContain('o selo é Compatível');
    expect(byId('capa-chave-mg4-urban').note).toContain('MG MGS5');
  });


  it('sessão E do mínimo por modelo (15/12/2026): 21 produtos, preço inteiro, avisos', () => {
    const expected: Record<string, { url: string; priceRef: string; nivel: string; category: string }> = {
      'tapete-haval-h6-hev': { url: 'https://meli.la/28ScQ7m', priceRef: 'R$ 527', nivel: 'recomendado', category: 'tapetes' },
      'tapete-ora03': { url: 'https://meli.la/2Mq8Dgi', priceRef: 'R$ 378', nivel: 'compativel', category: 'tapetes' },
      'tapete-omoda-e5-eletrico': { url: 'https://meli.la/32YpFD1', priceRef: 'R$ 439', nivel: 'compativel', category: 'tapetes' },
      'tapete-maverick-hybrid': { url: 'https://meli.la/13zfkqb', priceRef: 'R$ 429', nivel: 'compativel', category: 'tapetes' },
      'pelicula-dolphin-plus': { url: 'https://meli.la/2ZHsnPg', priceRef: 'R$ 78', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-yuan-plus': { url: 'https://meli.la/1udiZVL', priceRef: 'R$ 65', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-yuan-pro': { url: 'https://meli.la/2Sm5wUY', priceRef: 'R$ 66', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-omoda-5-e5': { url: 'https://meli.la/1CrxrRM', priceRef: 'R$ 119', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-ex30': { url: 'https://meli.la/2TmXDBz', priceRef: 'R$ 65', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-kwid-e-tech': { url: 'https://meli.la/28a3Bkm', priceRef: 'R$ 83', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-maverick': { url: 'https://meli.la/2EvJ4Qw', priceRef: 'R$ 65', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-kona-hybrid': { url: 'https://meli.la/1fW8Mtr', priceRef: 'R$ 78', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-mg4': { url: 'https://meli.la/1Pw69rq', priceRef: 'R$ 70', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-jetour-s06': { url: 'https://meli.la/1sjzg3m', priceRef: 'R$ 67', nivel: 'compativel', category: 'protecao-tela' },
      'pelicula-arcfox-t1': { url: 'https://meli.la/28vt6Ei', priceRef: 'R$ 71', nivel: 'compativel', category: 'protecao-tela' },
      'capa-dolphin-plus': { url: 'https://meli.la/1rxGfva', priceRef: 'R$ 269', nivel: 'compativel', category: 'capas' },
      'capa-chave-dolphin-plus': { url: 'https://meli.la/2P5d9RE', priceRef: 'R$ 30', nivel: 'compativel', category: 'capa-de-chave' },
      'capa-chave-maverick': { url: 'https://meli.la/1SVbgWU', priceRef: 'R$ 77', nivel: 'compativel', category: 'capa-de-chave' },
      'capa-chave-kona': { url: 'https://meli.la/1uiJAkP', priceRef: 'R$ 78', nivel: 'compativel', category: 'capa-de-chave' },
      'capa-chave-jaecoo5': { url: 'https://meli.la/1KW9UdZ', priceRef: 'R$ 78', nivel: 'compativel', category: 'capa-de-chave' },
      'capa-chave-arcfox-t1': { url: 'https://meli.la/1pFM3op', priceRef: 'R$ 78', nivel: 'compativel', category: 'capa-de-chave' },
    };
    expect(Object.keys(expected)).toHaveLength(21);
    for (const [id, exp] of Object.entries(expected)) {
      const product = PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
      expect(product, id).toBeDefined();
      expect(product.url, id).toBe(exp.url);
      expect(product.priceRef, id).toBe(exp.priceRef);
      expect(product.priceRef, `${id}: preço inteiro sem centavos`).not.toContain(',');
      expect(product.priceRefDate, id).toBe('15/12/2026');
      expect(product.nivel, id).toBe(exp.nivel);
      expect(product.nivelDesde, id).toBe('2026-12-15');
      expect(product.category, id).toBe(exp.category);
      expect(product.fixedWallbox, id).toBe(false);
      expect(product.imageUrl, id).toBe(`/images/affiliates/${id}.jpg`);
      if (exp.category === 'capas') {
        expect(product.note, id).toContain('garagem coberta');
        expect(product.note, id).toContain('não é impermeável');
      }
      if (exp.category === 'capa-de-chave') {
        expect(product.note, id).toContain('Confira o formato da sua chave');
      }
    }
    const byId = (id: string) => PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
    // Ressalvas honestas nomeadas da sessão E.
    expect(byId('tapete-haval-h6-hev').note).toContain('não declara HEV nem ano');
    expect(byId('tapete-ora03').note).toContain('sem distinguir Skin e GT');
    expect(byId('pelicula-yuan-pro').note).toContain('também cita Song Plus/Seal');
    expect(byId('pelicula-maverick').note).toContain('13,2 polegadas');
    expect(byId('capa-dolphin-plus').note).toContain('usa a sigla GS para o Plus');
    expect(byId('capa-chave-dolphin-plus').note).toContain('o título do anúncio cita Dolphin Mini');
  });

  it('has the approved affiliate disclosure text', () => {
    expect(AFFILIATE_DISCLOSURE).toContain('Links de afiliado');
    expect(AFFILIATE_DISCLOSURE).toContain('sem custo extra para você');
  });
});
