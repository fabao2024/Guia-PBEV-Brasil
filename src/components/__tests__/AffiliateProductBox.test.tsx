import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AffiliateProductBox, {
  AffiliateProductItem,
  ChargingSpNotice,
  FE_YR_EE_IDS,
  applyAffiliateNivelRules,
  sortByAffiliateNivel,
  V2L_PRODUCT_COMPATIBILITY,
  V2L_SUPPORTED_MODELS,
  buildAffiliateUrl,
  selectProductsForCar,
  supportsV2L,
  v2lProductForCar,
} from '../AffiliateProductBox';
import {
  AFFILIATE_COMPATIVEL_CAVEAT,
  AFFILIATE_DISCLOSURE,
  CAR_DB,
  PRODUCT_AFFILIATE_LINKS,
  type ProductAffiliateLink,
} from '../../constants';
import { powertrainOf } from '../../types';
import { findCarBySlug, toSlug } from '../../utils/slug';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, fallback?: string) => fallback ?? key }),
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    Link: ({ to, children, ...props }: { to: string; children: React.ReactNode }) => (
      <a href={typeof to === 'string' ? to : ''} {...props}>
        {children}
      </a>
    ),
  };
});

const carKwid = CAR_DB.find((car) => car.model === 'Kwid E-Tech')!;
const carMG4Urban = CAR_DB.find((car) => car.model === 'MG4 Urban Comfort')!;
const carZeekrX = CAR_DB.find((car) => car.model === 'X Flagship')!;
const carKingGL = CAR_DB.find((car) => car.model === 'King GL')!;
const carCorollaCrossHEV = CAR_DB.find((car) => car.model === 'Corolla Cross Hybrid')!;
const carDolphinMiniGL = CAR_DB.find((car) => car.model === 'Dolphin Mini GL')!;
const carDolphinPlus = CAR_DB.find((car) => car.model === 'Dolphin Plus')!;
const carSongPlusPremium = CAR_DB.find((car) => car.model === 'Song Plus Premium')!;
const carGS9 = CAR_DB.find((car) => car.model === 'GS9 Ultra')!;
const carEX5Pro = CAR_DB.find((car) => car.brand === 'Geely' && car.model === 'EX5 Pro')!;
const carOra03 = CAR_DB.find((car) => car.model === 'Ora 03 Skin BEV48')!;
const carOra03Skin58 = CAR_DB.find((car) => car.model === 'Ora 03 Skin BEV58')!;
const carOra03GT = CAR_DB.find((car) => car.model === 'Ora 03 GT BEV63')!;
const carOra5BEV45 = CAR_DB.find((car) => car.model === 'Ora 5 BEV45')!;
const carOra5BEV58 = CAR_DB.find((car) => car.model === 'Ora 5 BEV58')!;
const carOmodaE5 = CAR_DB.find((car) => car.brand === 'Omoda' && car.model === 'Omoda E5')!;
const carC10 = CAR_DB.find((car) => car.brand === 'Leapmotor' && car.model === 'C10 BEV')!;
const carEX90 = CAR_DB.find((car) => car.brand === 'Volvo' && car.model === 'EX90 Twin')!;
const carHavalH7 = CAR_DB.find((car) => car.model === 'Haval H7 PHEV')!;
const carTank400 = CAR_DB.find((car) => car.model === 'Tank 400 Hi4-T')!;
const carDenzaD9 = CAR_DB.find((car) => car.brand === 'DENZA' && car.model === 'D9 EV')!;
const carDenzaB5 = CAR_DB.find((car) => car.brand === 'DENZA' && car.model === 'B5 GL')!;
const carDenzaZ9 = CAR_DB.find((car) => car.brand === 'DENZA' && car.model === 'Z9GT EV')!;
const carAionUTPremium = CAR_DB.find((car) => car.brand === 'GAC' && car.model === 'Aion UT Premium')!;
const carAionUTElite = CAR_DB.find((car) => car.brand === 'GAC' && car.model === 'Aion UT Elite')!;
const carAionYElite = CAR_DB.find((car) => car.brand === 'GAC' && car.model === 'Aion Y Elite')!;
const carAionVElite = CAR_DB.find((car) => car.brand === 'GAC' && car.model === 'Aion V Elite')!;
const carT1Pro = CAR_DB.find((car) => car.brand === 'BAIC' && car.model === 'Arcfox T1 Pro')!;
const carT1Max = CAR_DB.find((car) => car.brand === 'BAIC' && car.model === 'Arcfox T1 Max')!;
const carT5 = CAR_DB.find((car) => car.brand === 'BAIC' && car.model === 'Arcfox T5')!;
const carH6PHEV19 = CAR_DB.find((car) => car.model === 'Haval H6 PHEV19')!;
const carSongPlus = CAR_DB.find((car) => car.brand === 'BYD' && car.model === 'Song Plus')!;
const carTiggo8PHEV = CAR_DB.find((car) => car.model === 'Tiggo 8 Pro PHEV')!;
const carJaecoo7Elite = CAR_DB.find((car) => car.model === 'Jaecoo 7 Elite')!;

describe('selectProductsForCar — estratégia por propulsão + AC (revisão 09/12/2026)', () => {
  it('HEV: box sob medida sem nenhum item de recarga (regra de 15/12/2026)', () => {
    expect(powertrainOf(carCorollaCrossHEV)).toBe('HEV');
    expect(selectProductsForCar(carCorollaCrossHEV).map((p) => p.id)).toEqual([
      'tapete-corolla-cross-grid',
      'capa-corolla-cross',
      'capa-chave-toyota',
      'pelicula-corolla-cross-xrx',
    ]);
    // Catálogo inteiro: nenhum HEV recebe portátil/wallbox/V2L/cabo de
    // recarga — só sob medida pinado (tapete/capa/capa de chave/estepe).
    for (const car of CAR_DB) {
      if (powertrainOf(car) !== 'HEV') continue;
      for (const product of selectProductsForCar(car)) {
        expect(
          ['tapetes', 'porta-malas', 'capas', 'capa-de-chave', 'protecao-tela'],
          `${car.brand} ${car.model}: ${product.id} (${product.category})`,
        ).toContain(product.category);
        expect(product.fixedWallbox, `${car.model}: ${product.id}`).toBe(false);
      }
    }
  });

  it('picks the 3.5 kW portable and no wallbox for a 3.3 kW PHEV', () => {
    expect(powertrainOf(carKingGL)).toBe('PHEV');
    expect(carKingGL.chargeAC).toBe(3.3);
    // VEDO 3,5 kW tem link Amazon desde 10/12/2026 (decisão de Fabio:
    // substitui a Feyree 3,5 kW) e é o primeiro da lista de prioridade.
    expect(selectProductsForCar(carKingGL).map((p) => p.id)).toEqual([
      'vedo-portatil-35kw',
      'tapete-king',
      'capa-king',
      'capa-chave-byd',
      'pelicula-king',
    ]);
  });

  it('picks the 7 kW portable, no wallbox and the BYD V2L cable for a 6.6 kW BYD PHEV with V2L', () => {
    expect(selectProductsForCar(carSongPlusPremium).map((p) => p.id)).toEqual([
      'vigomot-portatil-7kw',
      'v2l-auxom-4kw',
    ]);
  });

  it('picks the 7 kW portable and the 7.4 kW wallbox for a 7 kW BEV without V2L', () => {
    expect(selectProductsForCar(carKwid).map((p) => p.id)).toEqual([
      'vigomot-portatil-7kw',
      'mfpower-wallbox-7kw',
      // Sessão E: película sob medida do Kwid E-Tech.
      'pelicula-kwid-e-tech',
    ]);
  });

  it('BEV 11 kW ≤ R$ 250 mil: wallbox 7 kW padrão (monofásica) + Waybox upgrade trifásica (MG4 com V2L MG Compatível)', () => {
    expect(carMG4Urban.chargeAC).toBe(11);
    expect(carMG4Urban.price).toBeLessThanOrEqual(250_000);
    expect(supportsV2L(carMG4Urban)).toBe(true);
    const products = selectProductsForCar(carMG4Urban);
    expect(products.map((p) => p.id)).toEqual([
      'vigomot-portatil-7kw',
      'mfpower-wallbox-7kw',
      'enelx-waybox-t2',
      'v2l-mg',
      'tapete-mg4-urban',
      'capa-mg4-urban',
      'capa-chave-mg4-urban',
    ]);
    // Padrão monofásica primeiro; upgrade rotulado com o aviso trifásica.
    expect(products[1].note).toContain('monofásica');
    expect(products[2].note).toContain('Upgrade para rede trifásica 380 V');
    expect(products[1].fixedWallbox).toBe(true);
    expect(products[2].fixedWallbox).toBe(true);
  });

  it('BEV 11 kW acima de R$ 250 mil: regra anterior intacta (só o Waybox)', () => {
    const expensive = { ...carMG4Urban, price: 250_001 };
    expect(selectProductsForCar(expensive).map((p) => p.id)).toEqual([
      'vigomot-portatil-7kw',
      'enelx-waybox-t2',
      'v2l-mg',
      'tapete-mg4-urban',
      'capa-mg4-urban',
      'capa-chave-mg4-urban',
    ]);
  });

  it('PHEV 6,6 kW ≤ R$ 250 mil ganha wallbox opcional além do portátil (H6 PHEV19 no teto, Song Plus)', () => {
    expect(carH6PHEV19.price).toBe(250_000);
    expect(carH6PHEV19.chargeAC).toBe(6.6);
    const h6 = selectProductsForCar(carH6PHEV19);
    expect(h6.map((p) => p.id)).toEqual([
      'vigomot-portatil-7kw',
      'mfpower-wallbox-7kw',
      'tapete-haval-h6-elri',
      'capa-haval-h6-helanca',
      'capa-chave-haval-h6',
      'pelicula-haval-h6',
    ]);
    expect(h6[1].note).toContain('Opcional');
    expect(selectProductsForCar(carSongPlus).map((p) => p.id)).toEqual([
      'vigomot-portatil-7kw',
      'mfpower-wallbox-7kw',
      'v2l-auxom-4kw',
      'tapete-song-plus',
      'capa-song-plus',
      'capa-chave-byd',
      'pelicula-song-plus',
    ]);
  });

  it('Tiggo 8 Pro PHEV (7 kW) entra na mesma regra opcional dos 6,6 kW — sem inconsistência', () => {
    expect(carTiggo8PHEV.chargeAC).toBe(7);
    const products = selectProductsForCar(carTiggo8PHEV);
    expect(products.map((p) => p.id)).toContain('mfpower-wallbox-7kw');
    expect(products.find((p) => p.id === 'mfpower-wallbox-7kw')!.note).toContain(
      'Opcional',
    );
  });

  it('AC preenchido com fonte (14/12/2026): Jaecoo 7, EX5 EM-i e C10 REEV são 6,6 kW; Tiggo 7 Pro PHEV é 7 kW', () => {
    const byModel = (model: string) => CAR_DB.find((car) => car.model === model)!;
    for (const model of [
      'Jaecoo 7 Elite',
      'Jaecoo 7 Luxury',
      'EX5 EM-i Pro',
      'EX5 EM-i Max',
      'EX5 EM-i Ultra',
      'C10 REEV',
    ]) {
      expect(byModel(model).chargeAC, model).toBe(6.6);
    }
    // Efeito no box: Jaecoo 7 sai do portátil 3,5 kW chutado para
    // portátil 7 kW + wallbox opcional.
    expect(selectProductsForCar(carJaecoo7Elite).map((p) => p.id)).toEqual([
      'vigomot-portatil-7kw',
      'mfpower-wallbox-7kw',
      'tapete-jaecoo7',
      'capa-jaecoo7',
      'capa-chave-jaecoo7',
      'pelicula-jaecoo7-elite',
      'porta-malas-jaecoo7',
    ]);
    expect(byModel('Tiggo 7 Pro PHEV').chargeAC).toBe(7);
  });

  it('AC preenchido com fonte (14/12/2026): Arcfox T1 Pro/Max são 6,6 kW; T5 sem fonte primária fica sem dado', () => {
    // T1: ficha oficial BAIC Brasil via rede. T5: só fonte secundária
    // (Quatro Rodas) e guarda existente do catálogo — não preencher.
    expect(carT1Pro.chargeAC).toBe(6.6);
    expect(carT1Max.chargeAC).toBe(6.6);
    expect(carT5.chargeAC).toBeUndefined();
    expect(selectProductsForCar(carT1Pro).map((p) => p.id)).toEqual([
      'vigomot-portatil-7kw',
      'mfpower-wallbox-7kw',
      'v2l-cvlite-gac-baic',
      // Sessão E: capa de chave e película sob medida do T1.
      'capa-chave-arcfox-t1',
      'pelicula-arcfox-t1',
    ]);
  });

  it('PHEV 6,6 kW acima de R$ 250 mil: sem wallbox, como antes (Song Plus Premium)', () => {
    expect(carSongPlusPremium.price).toBeGreaterThan(250_000);
    expect(carSongPlusPremium.chargeAC).toBe(6.6);
    expect(
      selectProductsForCar(carSongPlusPremium).map((p) => p.id),
    ).not.toContain('mfpower-wallbox-7kw');
  });

  it('picks the WEG Parking 22 kW for a 22 kW BEV (Zeekr tem V2L, mas sem produto compatível: sem item V2L)', () => {
    expect(carZeekrX.chargeAC).toBe(22);
    expect(supportsV2L(carZeekrX)).toBe(true);
    expect(selectProductsForCar(carZeekrX).map((p) => p.id)).toEqual([
      'vigomot-portatil-7kw',
      'weg-wemob-parking-g2-22kw',
    ]);
  });

  it('picks the 7 kW portable for a REEV with 6 kW AC and no wallbox', () => {
    expect(powertrainOf(carGS9)).toBe('REEV');
    expect(carGS9.chargeAC).toBe(6);
    expect(selectProductsForCar(carGS9).map((p) => p.id)).toEqual([
      'vigomot-portatil-7kw',
    ]);
  });

  it('shows V2L only for allowlisted models with a compatible product — Dolphin Mini GL in (Auxom BYD), Kwid E-Tech out', () => {
    expect(supportsV2L(carDolphinMiniGL)).toBe(true);
    expect(supportsV2L(carKwid)).toBe(false);
    const dolphinIds = selectProductsForCar(carDolphinMiniGL).map((p) => p.id);
    expect(dolphinIds).toContain('v2l-auxom-4kw');
    expect(dolphinIds).not.toContain('v2l-evsplugs');
    const kwidIds = selectProductsForCar(carKwid).map((p) => p.id);
    expect(kwidIds).not.toContain('v2l-evsplugs');
    expect(kwidIds).not.toContain('v2l-auxom-4kw');
  });

  it('shows the Geely-version plug only for Geely models with V2L', () => {
    expect(supportsV2L(carEX5Pro)).toBe(true);
    expect(v2lProductForCar(carEX5Pro)?.id).toBe('v2l-evsplugs');
    expect(selectProductsForCar(carEX5Pro).map((p) => p.id)).toContain('v2l-evsplugs');
  });

  it('never shows a wrong-brand V2L version (Ora 03 sem V2L; Omoda, Leapmotor, Volvo sem item; Ora 5 com plugue GWM)', () => {
    // Correção de Fabio em 11/12/2026: Ora 03 NÃO tem V2L (Skin BEV48,
    // Skin BEV58 e GT BEV63 fora da lista); só Ora 5 BEV45/BEV58 têm.
    for (const car of [carOra03, carOra03Skin58, carOra03GT]) {
      expect(supportsV2L(car), `${car.brand} ${car.model}`).toBe(false);
      expect(v2lProductForCar(car), `${car.brand} ${car.model}`).toBeUndefined();
      const ids = selectProductsForCar(car).map((p) => p.id);
      expect(ids).not.toContain('v2l-evsplugs');
      expect(ids).not.toContain('v2l-auxom-4kw');
    }
    // Slugs reais do catálogo: BEV45 gera 'gwm-ora-5-bev45'; BEV58 mantém
    // o slug canônico 'gwm-ora-5' (toSlug preserva — não é desencontro).
    expect(toSlug(carOra5BEV45.brand, carOra5BEV45.model)).toBe('gwm-ora-5-bev45');
    expect(toSlug(carOra5BEV58.brand, carOra5BEV58.model)).toBe('gwm-ora-5');
    expect(supportsV2L(carOra5BEV45)).toBe(true);
    expect(supportsV2L(carOra5BEV58)).toBe(true);
    // Decisão de Fabio em 11/12/2026: Ora 5 BEV45/BEV58 recebem o plugue
    // do anúncio meli.la/2xqft93 (declara GWM), nível de modelo.
    expect(v2lProductForCar(carOra5BEV45)?.id).toBe('v2l-gwm-ora5');
    expect(v2lProductForCar(carOra5BEV58)?.id).toBe('v2l-gwm-ora5');
    expect(selectProductsForCar(carOra5BEV58).map((p) => p.id)).toContain('v2l-gwm-ora5');
    // GWM inteira NÃO: Haval H7 e Tank 400 têm V2L, mas ficam sem item.
    for (const car of [carHavalH7, carTank400]) {
      expect(supportsV2L(car), car.model).toBe(true);
      expect(v2lProductForCar(car), car.model).toBeUndefined();
    }
    // Omoda/Leapmotor/Volvo idem: nenhum produto compatível registrado,
    // o item V2L é omitido, nunca a versão de outra montadora.
    for (const car of [carOmodaE5, carC10, carEX90]) {
      expect(supportsV2L(car), `${car.brand} ${car.model}`).toBe(true);
      expect(v2lProductForCar(car), `${car.brand} ${car.model}`).toBeUndefined();
      const ids = selectProductsForCar(car).map((p) => p.id);
      expect(ids).not.toContain('v2l-evsplugs');
      expect(ids).not.toContain('v2l-auxom-4kw');
    }
  });

  it('DENZA: only the D9 gets the Auxom cable (B5 has V2L cable from factory, Z9 unconfirmed)', () => {
    expect(supportsV2L(carDenzaD9)).toBe(true);
    expect(v2lProductForCar(carDenzaD9)?.id).toBe('v2l-auxom-4kw');
    expect(selectProductsForCar(carDenzaD9).map((p) => p.id)).toContain('v2l-auxom-4kw');
    // B5 já traz função e cabo V2L de série no Brasil: sem item afiliado.
    expect(supportsV2L(carDenzaB5)).toBe(true);
    expect(v2lProductForCar(carDenzaB5)).toBeUndefined();
    // Z9 sem confirmação de compatibilidade: sem item.
    expect(v2lProductForCar(carDenzaZ9)).toBeUndefined();
  });

  it('CVLITE só nos 5 do escopo de entrada (GAC Aion UT/Y Elite, BAIC T1), com aviso 50 Hz só no T1', () => {
    // Aprovado por Fabio em 12/12/2026 após verificar o anúncio no Chrome
    // dele e gerar o link meli.la/2A9V6mZ. Nível de modelo: nenhum outro
    // GAC/BAIC recebe o item.
    for (const car of [carAionUTPremium, carAionUTElite, carAionYElite, carT1Pro, carT1Max]) {
      expect(supportsV2L(car), `${car.brand} ${car.model}`).toBe(true);
      expect(v2lProductForCar(car)?.id, `${car.brand} ${car.model}`).toBe('v2l-cvlite-gac-baic');
      expect(selectProductsForCar(car).map((p) => p.id)).toContain('v2l-cvlite-gac-baic');
    }
    // Aviso de 50 Hz só no box do T1 — nunca afirmado para os GAC.
    expect(v2lProductForCar(carT1Pro)?.note).toContain('50 Hz');
    expect(v2lProductForCar(carT1Max)?.note).toContain('50 Hz');
    expect(v2lProductForCar(carAionUTPremium)?.note).not.toContain('50 Hz');
    expect(v2lProductForCar(carAionYElite)?.note).not.toContain('50 Hz');
    // Fora do escopo: Aion V e Arcfox T5 sem item (sem suporte confirmado
    // na lista curada e sem compatibilidade registrada).
    for (const car of [carAionVElite, carT5]) {
      expect(supportsV2L(car), `${car.brand} ${car.model}`).toBe(false);
      expect(v2lProductForCar(car), `${car.brand} ${car.model}`).toBeUndefined();
      expect(selectProductsForCar(car).map((p) => p.id)).not.toContain('v2l-cvlite-gac-baic');
    }
  });

  it('catalog-wide: a V2L item only appears for allowlisted models with registered compatibility', () => {
    let withV2lItem = 0;
    for (const car of CAR_DB) {
      const v2l = selectProductsForCar(car).find((p) => p.category === 'v2l');
      if (!v2l) continue;
      withV2lItem += 1;
      expect(supportsV2L(car), `${car.brand} ${car.model}`).toBe(true);
      const compat = V2L_PRODUCT_COMPATIBILITY[v2l.id];
      const slug = toSlug(car.brand, car.model);
      expect(
        compat.brands.includes(car.brand) ||
          (compat.modelSlugs?.includes(slug) ?? false),
        `${slug} -> ${v2l.id}`,
      ).toBe(true);
      // GWM só nos Ora 5 BEV45/BEV58 (decisão de Fabio em 11/12/2026).
      if (car.brand === 'GWM') {
        expect(['gwm-ora-5', 'gwm-ora-5-bev45'], slug).toContain(slug);
        expect(v2l.id, slug).toBe('v2l-gwm-ora5');
      }
      // MG só nas 8 versões declaradas no anúncio (15/12/2026).
      if (car.brand === 'MG Motor') {
        expect(v2l.id, slug).toBe('v2l-mg');
        expect(slug).toMatch(/^mg-motor-(mg4|mgs5)/);
      }
      // GAC/BAIC só nos 5 do escopo de entrada (decisão de Fabio em
      // 12/12/2026), sempre o CVLITE.
      if (car.brand === 'GAC' || car.brand === 'BAIC') {
        expect(
          ['gac-aion-ut-premium', 'gac-aion-ut-elite', 'gac-aion-y-elite', 'baic-arcfox-t1-pro', 'baic-arcfox-t1-max'],
          slug,
        ).toContain(slug);
        expect(v2l.id, slug).toBe('v2l-cvlite-gac-baic');
      }
    }
    // 65 modelos com suporte; 38 têm produto compatível registrado
    // (5 Geely -> EVSPLUGS, 17 BYD + DENZA D9 -> Auxom, Ora 5
    // BEV45/BEV58 -> plugue GWM/Ora 5, 5 GAC/BAIC -> CVLITE e, desde
    // 15/12/2026, 8 MG -> v2l-mg Compatível).
    expect(V2L_SUPPORTED_MODELS.size).toBe(65);
    expect(withV2lItem).toBe(38);
  });

  it('tapete sob medida só nos Dolphin Mini GL/GS — nenhum outro modelo', () => {
    // Piloto aprovado por Fabio em 13/12/2026: Tapete Bandeja Premium
    // 4 Peças Dolphin Mini (A1, MLB4752548237, +100 vendidos, 4,9,
    // MercadoLíder Platinum). Dolphin e Song Pro fora por vendas baixas.
    const miniGS = CAR_DB.find((car) => car.model === 'Dolphin Mini GS')!;
    for (const car of [carDolphinMiniGL, miniGS]) {
      expect(selectProductsForCar(car).map((p) => p.id), `${car.brand} ${car.model}`).toContain('tapete-dolphin-mini');
    }
    // Catálogo inteiro: o tapete só aparece nos dois slugs do Dolphin Mini.
    let withTapete = 0;
    for (const car of CAR_DB) {
      if (!selectProductsForCar(car).some((p) => p.id === 'tapete-dolphin-mini')) continue;
      withTapete += 1;
      expect(['byd-dolphin-mini-gl', 'byd-dolphin-mini-gs'], `${car.brand} ${car.model}`).toContain(toSlug(car.brand, car.model));
    }
    expect(withTapete).toBe(2);
  });

  it('leva 15/12/2026: sob medida só no modelo exato (tapetes e películas)', () => {
    const byModel = (model: string) => CAR_DB.find((car) => car.model === model)!;
    const idsFor = (model: string) => selectProductsForCar(byModel(model)).map((p) => p.id);
    // Tapetes Compatíveis nos modelos do anúncio.
    expect(idsFor('EX2 Pro')).toContain('tapete-ex2-grid');
    expect(idsFor('EX2 Max')).toContain('tapete-ex2-grid');
    expect(idsFor('Song Plus')).toContain('tapete-song-plus');
    expect(idsFor('Song Pro GL')).toContain('tapete-song-pro');
    expect(idsFor('Song Pro GS')).toContain('tapete-song-pro');
    expect(idsFor('Haval H6 PHEV19')).toContain('tapete-haval-h6-elri');
    expect(idsFor('Haval H6 PHEV35')).toContain('tapete-haval-h6-elri');
    expect(idsFor('Dolphin GS')).toContain('tapete-dolphin-gs-grid');
    // Irmãos de família fora: sem herdar molde.
    expect(idsFor('Song Plus Premium')).not.toContain('tapete-song-plus');
    expect(idsFor('Haval H6 GT')).not.toContain('tapete-haval-h6-elri');
    expect(idsFor('Dolphin Plus')).not.toContain('tapete-dolphin-gs-grid');
    expect(idsFor('Dolphin Special Edition')).not.toContain('tapete-dolphin-gs-grid');
    // HEV do H6: sessão A pinou capa helanca/chave/película e a sessão E
    // somou o tapete bandeja do HEV — box sob medida sem recarga.
    expect(idsFor('Haval H6 HEV2')).toEqual([
      'tapete-haval-h6-hev', 'capa-haval-h6-helanca', 'capa-chave-haval-h6', 'pelicula-haval-h6',
    ]);
    expect(idsFor('Haval H6 HEV ONE')).toEqual([
      'tapete-haval-h6-hev', 'capa-haval-h6-helanca', 'capa-chave-haval-h6', 'pelicula-haval-h6',
    ]);
    // Películas só no modelo exato.
    expect(idsFor('Dolphin GS')).toContain('pelicula-dolphin');
    expect(idsFor('Dolphin Mini GL')).toContain('pelicula-dolphin-mini');
    expect(idsFor('Dolphin Mini GS')).toContain('pelicula-dolphin-mini');
    expect(idsFor('Dolphin Mini GL')).not.toContain('pelicula-dolphin');
    expect(idsFor('Dolphin GS')).not.toContain('pelicula-dolphin-mini');
    expect(idsFor('Dolphin Plus')).not.toContain('pelicula-dolphin');
    // Catálogo inteiro: cada sob medida só nos slugs aprovados.
    const approved: Record<string, string[]> = {
      'tapete-ex2-grid': ['geely-ex2-pro', 'geely-ex2-max'],
      'tapete-song-plus': ['byd-song-plus'],
      'tapete-song-pro': ['byd-song-pro-gl', 'byd-song-pro-gs'],
      'tapete-haval-h6-elri': ['gwm-haval-h6-phev19', 'gwm-haval-h6-phev35'],
      'tapete-dolphin-gs-grid': ['byd-dolphin-gs'],
      'pelicula-dolphin': ['byd-dolphin-gs'],
      'pelicula-dolphin-mini': ['byd-dolphin-mini-gl', 'byd-dolphin-mini-gs'],
    };
    for (const [id, slugs] of Object.entries(approved)) {
      const seen: string[] = [];
      for (const car of CAR_DB) {
        if (selectProductsForCar(car).some((p) => p.id === id)) {
          seen.push(toSlug(car.brand, car.model));
        }
      }
      expect(seen.sort(), id).toEqual([...slugs].sort());
    }
  });

  it('leva 1 do mínimo (15/12/2026): pinagem exata tapete/capa/capa de chave', () => {
    const approved: Record<string, string[]> = {
      'tapete-dolphin': ['byd-dolphin-gs', 'byd-dolphin-plus', 'byd-dolphin-special-edition'],
      'tapete-ex5-emi-grid': ['geely-ex5-em-i-pro', 'geely-ex5-em-i-max', 'geely-ex5-em-i-ultra'],
      'tapete-omoda-e5': ['omoda-omoda-e5', 'omoda-omoda-e5-elite', 'omoda-omoda-e5-prestige'],
      'tapete-corolla-cross-grid': ['toyota-corolla-cross-hybrid'],
      'tapete-yaris-cross-grid': ['toyota-yaris-cross-xre-hybrid', 'toyota-yaris-cross-xrx-hybrid'],
      'capa-dolphin-mini': ['byd-dolphin-mini-gl', 'byd-dolphin-mini-gs'],
      // Dolphin Plus fora na sessão E: a capa específica do Plus ocupa
      // o slot (teto de 1 Compatível por slot/modelo).
      'capa-dolphin': ['byd-dolphin-gs', 'byd-dolphin-special-edition'],
      'capa-song-plus': ['byd-song-plus'],
      'capa-song-pro': ['byd-song-pro-gl', 'byd-song-pro-gs'],
      'capa-king': ['byd-king-gl', 'byd-king-gs'],
      'capa-haval-h6': ['gwm-haval-h6-phev35'],
      'capa-ex2': ['geely-ex2-pro', 'geely-ex2-max'],
      'capa-corolla-cross': ['toyota-corolla-cross-hybrid'],
      'capa-yaris-cross': ['toyota-yaris-cross-xre-hybrid', 'toyota-yaris-cross-xrx-hybrid'],
      'capa-chave-byd': [
        'byd-dolphin-mini-gl', 'byd-dolphin-mini-gs', 'byd-dolphin-gs',
        'byd-dolphin-plus', 'byd-dolphin-special-edition', 'byd-song-plus',
        'byd-song-pro-gl', 'byd-song-pro-gs', 'byd-king-gl', 'byd-king-gs',
      ],
      'capa-chave-ex2': ['geely-ex2-pro', 'geely-ex2-max'],
      'capa-chave-toyota': ['toyota-corolla-cross-hybrid'],
      'capa-chave-ora03': ['gwm-ora-03-skin-bev48', 'gwm-ora-03-skin-bev58', 'gwm-ora-03-gt-bev63'],
    };
    for (const [id, slugs] of Object.entries(approved)) {
      const seen: string[] = [];
      for (const car of CAR_DB) {
        if (selectProductsForCar(car).some((p) => p.id === id)) {
          seen.push(toSlug(car.brand, car.model));
        }
      }
      expect(seen.sort(), id).toEqual([...slugs].sort());
    }
    const idsFor = (model: string) =>
      selectProductsForCar(CAR_DB.find((car) => car.model === model)!).map((p) => p.id);
    // Dolphin GS: Recomendado ordena antes do Compatível no slot tapetes,
    // sem duplicar o slot (um de cada nível, nesta ordem).
    const gsTapetes = selectProductsForCar(
      CAR_DB.find((car) => car.model === 'Dolphin GS')!,
    ).filter((p) => p.category === 'tapetes');
    expect(gsTapetes.map((p) => p.id)).toEqual(['tapete-dolphin', 'tapete-dolphin-gs-grid']);
    expect(gsTapetes.map((p) => p.nivel)).toEqual(['recomendado', 'compativel']);
    // Fora por compatibilidade exata: Yuan/Atto 2 (chave BYD), Ora 5
    // (chave Ora 03), Yaris Cross (chave Toyota), H6 HEV/PHEV19/GT (capa),
    // Omoda 5 SHS-H (tapete E5), EX5 elétrico (tapete EM-i).
    expect(idsFor('Yuan Plus')).not.toContain('capa-chave-byd');
    expect(idsFor('Atto 2 GS')).not.toContain('capa-chave-byd');
    expect(idsFor('Ora 5 BEV45')).not.toContain('capa-chave-ora03');
    expect(idsFor('Yaris Cross XRE Hybrid')).not.toContain('capa-chave-toyota');
    expect(idsFor('Haval H6 HEV2')).not.toContain('capa-haval-h6');
    expect(idsFor('Haval H6 PHEV19')).not.toContain('capa-haval-h6');
    expect(idsFor('Haval H6 PHEV19')).toContain('capa-haval-h6-helanca');
    expect(idsFor('Haval H6 GT')).not.toContain('capa-haval-h6');
    expect(idsFor('Omoda 5 SHS-H Luxury')).not.toContain('tapete-omoda-e5');
    expect(idsFor('EX5 Pro')).not.toContain('tapete-ex5-emi-grid');
    // Slots distintos coexistem: EX2 tem tapete + capa + capa de chave +
    // película, todos Compatível, um por slot.
    const ex2 = selectProductsForCar(CAR_DB.find((car) => car.model === 'EX2 Pro')!);
    expect(ex2.filter((p) => p.nivel === 'compativel').map((p) => p.category).sort())
      .toEqual(['capa-de-chave', 'capas', 'protecao-tela', 'tapetes']);
  });


  it('sessão B do mínimo (15/12/2026): pinagem exata tapete/película', () => {
    const approved: Record<string, string[]> = {
      'tapete-ex5-eletrico': ['geely-ex5-max', 'geely-ex5-pro'],
      'tapete-yuan-plus': ['byd-yuan-plus'],
      'tapete-yuan-pro': ['byd-yuan-pro'],
      'tapete-omoda-5-shs-h': ['omoda-omoda-5-shs-h-luxury', 'omoda-omoda-5-shs-h-prestige'],
      'tapete-corolla-hybrid-grid': ['toyota-corolla-altis-hybrid', 'toyota-corolla-gli-hybrid'],
      // Anúncio não declara PHEV e o catálogo só tem o Tiggo 8 Pro PHEV:
      // sem pinagem em nenhuma ficha (só /acessorios, com ressalva).
      'tapete-tiggo8-pro-max': [],
      'pelicula-ex5-eletrico': ['geely-ex5-max', 'geely-ex5-pro'],
      'pelicula-ex5-emi': ['geely-ex5-em-i-max', 'geely-ex5-em-i-pro', 'geely-ex5-em-i-ultra'],
      'pelicula-tiggo7-phev': ['caoa-chery-tiggo-7-pro-phev'],
      'pelicula-tiggo8-pro-hybrid': ['caoa-chery-tiggo-8-pro-phev'],
      'pelicula-aion-v': ['gac-aion-v-elite'],
      'pelicula-aion-y': ['gac-aion-y-elite'],
      'pelicula-gs4-hybrid': ['gac-gs4-elite', 'gac-gs4-premium'],
      'pelicula-leapmotor-b10': ['leapmotor-b10-bev', 'leapmotor-b10-reev'],
      'pelicula-leapmotor-c10': ['leapmotor-c10-bev', 'leapmotor-c10-reev'],
      'pelicula-spark-euv': ['chevrolet-spark-euv'],
      'pelicula-ora03-skin': ['gwm-ora-03-skin-bev48', 'gwm-ora-03-skin-bev58'],
      'pelicula-e208': ['peugeot-e-208-gt'],
      'pelicula-corolla-hybrid': ['toyota-corolla-altis-hybrid', 'toyota-corolla-gli-hybrid'],
      'pelicula-corolla-cross-xrx': ['toyota-corolla-cross-hybrid'],
    };
    for (const [id, slugs] of Object.entries(approved)) {
      const seen: string[] = [];
      for (const car of CAR_DB) {
        if (selectProductsForCar(car).some((p) => p.id === id)) {
          seen.push(toSlug(car.brand, car.model));
        }
      }
      expect(seen.sort(), id).toEqual([...slugs].sort());
    }
    const idsFor = (model: string) =>
      selectProductsForCar(CAR_DB.find((car) => car.model === model)!).map((p) => p.id);
    // Irmãos fora: EX5 elétrico ≠ EM-i, Yuan Plus AWD, Ora 03 GT (Skin),
    // Aion UT (película Aion V), Tiggo 8 PHEV (tapete Pro/Max).
    expect(idsFor('EX5 Pro')).not.toContain('pelicula-ex5-emi');
    expect(idsFor('EX5 EM-i Pro')).not.toContain('tapete-ex5-eletrico');
    expect(idsFor('EX5 EM-i Pro')).not.toContain('pelicula-ex5-eletrico');
    expect(idsFor('Yuan Plus AWD')).not.toContain('tapete-yuan-plus');
    expect(idsFor('Ora 03 GT BEV63')).not.toContain('pelicula-ora03-skin');
    expect(idsFor('Aion UT Premium')).not.toContain('pelicula-aion-v');
    expect(idsFor('Tiggo 8 Pro PHEV')).not.toContain('tapete-tiggo8-pro-max');
    expect(idsFor('Tiggo 8 Pro PHEV')).toContain('pelicula-tiggo8-pro-hybrid');
    // HEV da sessão B: box só sob medida, zero recarga.
    // (listas exatas atualizadas na sessão C, que somou capa/chave)
    expect(idsFor('Corolla Altis Hybrid')).toEqual([
      'tapete-corolla-hybrid-grid', 'capa-corolla-hybrid',
      'capa-chave-corolla-hybrid', 'pelicula-corolla-hybrid',
    ]);
    expect(idsFor('Omoda 5 SHS-H Luxury')).toEqual([
      'tapete-omoda-5-shs-h', 'capa-omoda-5', 'capa-chave-omoda-5',
      // +película do kit Omoda 5/E5 na sessão E.
      'pelicula-omoda-5-e5',
    ]);
    expect(idsFor('GS4 Premium')).toEqual(['tapete-gs4', 'capa-chave-gs4', 'pelicula-gs4-hybrid']);
  });

  it('sessão A + Ora 5 (15/12/2026): pinagem exata por modelo/ano/versão', () => {
    const approved: Record<string, string[]> = {
      'capa-ora5': ['gwm-ora-5', 'gwm-ora-5-bev45'],
      'capa-chave-ora5': ['gwm-ora-5', 'gwm-ora-5-bev45'],
      'pelicula-ora5': ['gwm-ora-5', 'gwm-ora-5-bev45'],
      'tapete-king': ['byd-king-gl', 'byd-king-gs'],
      'pelicula-king': ['byd-king-gl', 'byd-king-gs'],
      'capa-chave-atto2': ['byd-atto-2-gs'],
      'pelicula-atto2-25-26': ['byd-atto-2-gs'],
      'pelicula-atto2-gs-26-27': ['byd-atto-2-gs'],
      'capa-atto2': ['byd-atto-2-gs'],
      'pelicula-ex2': ['geely-ex2-max', 'geely-ex2-pro'],
      'pelicula-song-plus': ['byd-song-plus'],
      'pelicula-song-pro': ['byd-song-pro-gl', 'byd-song-pro-gs'],
      'capa-chave-haval-h6': [
        'gwm-haval-h6-gt', 'gwm-haval-h6-hev-one', 'gwm-haval-h6-hev2',
        'gwm-haval-h6-phev19', 'gwm-haval-h6-phev35',
      ],
      'pelicula-haval-h6': [
        'gwm-haval-h6-hev-one', 'gwm-haval-h6-hev2',
        'gwm-haval-h6-phev19', 'gwm-haval-h6-phev35',
      ],
      'capa-haval-h6-helanca': [
        'gwm-haval-h6-hev-one', 'gwm-haval-h6-hev2',
        'gwm-haval-h6-phev19', 'gwm-haval-h6-phev35',
      ],
      'capa-chave-jaecoo7': [
        'jaecoo-jaecoo-7-elite', 'jaecoo-jaecoo-7-luxury', 'jaecoo-jaecoo-7-prestige',
      ],
      'pelicula-jaecoo7-luxury-prestige': ['jaecoo-jaecoo-7-luxury', 'jaecoo-jaecoo-7-prestige'],
      'pelicula-jaecoo7-elite': ['jaecoo-jaecoo-7-elite'],
      'capa-jaecoo7': [
        'jaecoo-jaecoo-7-elite', 'jaecoo-jaecoo-7-luxury', 'jaecoo-jaecoo-7-prestige',
      ],
      'capa-chave-mg4-urban': [
        'mg-motor-mg4-urban-comfort', 'mg-motor-mg4-urban-luxury',
        'mg-motor-mg4-urban-luxury-54kwh',
        // +MGS5 na sessão C (mesmo anúncio, pinagem ampliada)
        'mg-motor-mgs5-comfort', 'mg-motor-mgs5-luxury',
      ],
      'capa-mg4-urban': [
        'mg-motor-mg4-urban-comfort', 'mg-motor-mg4-urban-luxury',
        'mg-motor-mg4-urban-luxury-54kwh',
      ],
      'capa-chave-aion-ut': ['gac-aion-ut-elite', 'gac-aion-ut-premium'],
      'capa-aion-ut': ['gac-aion-ut-elite', 'gac-aion-ut-premium'],
      'pelicula-yaris-cross': ['toyota-yaris-cross-xre-hybrid', 'toyota-yaris-cross-xrx-hybrid'],
      'capa-chave-yaris-cross': ['toyota-yaris-cross-xre-hybrid', 'toyota-yaris-cross-xrx-hybrid'],
    };
    for (const [id, slugs] of Object.entries(approved)) {
      const seen: string[] = [];
      for (const car of CAR_DB) {
        if (selectProductsForCar(car).some((p) => p.id === id)) {
          seen.push(toSlug(car.brand, car.model));
        }
      }
      expect(seen.sort(), id).toEqual([...slugs].sort());
    }
    const idsFor = (model: string) =>
      selectProductsForCar(CAR_DB.find((car) => car.model === model)!).map((p) => p.id);
    // Ora 5 não herda chave do Ora 03 e vice-versa.
    expect(idsFor('Ora 5 BEV45')).not.toContain('capa-chave-ora03');
    expect(idsFor('Ora 03 Skin BEV48')).not.toContain('capa-chave-ora5');
    // Jaecoo 7: película da versão errada fora.
    expect(idsFor('Jaecoo 7 Elite')).not.toContain('pelicula-jaecoo7-luxury-prestige');
    expect(idsFor('Jaecoo 7 Luxury')).not.toContain('pelicula-jaecoo7-elite');
    // Atto 2: duas películas por ano/tela coexistem (Recomendado antes).
    const atto2 = selectProductsForCar(CAR_DB.find((car) => car.model === 'Atto 2 GS')!)
      .filter((p) => p.category === 'protecao-tela');
    expect(atto2.map((p) => p.id)).toEqual(['pelicula-atto2-gs-26-27', 'pelicula-atto2-25-26']);
    // H6 PHEV35: capa Recomendado ordena antes da Compatível PHEV AWD.
    const h6capas = selectProductsForCar(CAR_DB.find((car) => car.model === 'Haval H6 PHEV35')!)
      .filter((p) => p.category === 'capas');
    expect(h6capas.map((p) => p.id)).toEqual(['capa-haval-h6-helanca', 'capa-haval-h6']);
    // MG4 comum não herda capa/chave do Urban; Song Plus Premium fora.
    expect(idsFor('MG4 Comfort')).not.toContain('capa-mg4-urban');
    expect(idsFor('MG4 Comfort')).not.toContain('capa-chave-mg4-urban');
    expect(idsFor('Song Plus Premium')).not.toContain('pelicula-song-plus');
  });


  it('sessão C do mínimo (15/12/2026): pinagem exata capa/capa de chave', () => {
    const approved: Record<string, string[]> = {
      'capa-yuan-plus': ['byd-yuan-plus'],
      'capa-yuan-pro': ['byd-yuan-pro'],
      'capa-ora03': ['gwm-ora-03-skin-bev48', 'gwm-ora-03-skin-bev58'],
      'capa-corolla-hybrid': ['toyota-corolla-altis-hybrid', 'toyota-corolla-gli-hybrid'],
      'capa-tiggo7': ['caoa-chery-tiggo-7-pro-phev'],
      'capa-tiggo8': ['caoa-chery-tiggo-8-pro-phev'],
      'capa-ex30': ['volvo-ex30-plus'],
      'capa-e208': ['peugeot-e-208-gt'],
      'capa-omoda-5': [
        'omoda-omoda-5-shs-h-luxury', 'omoda-omoda-5-shs-h-prestige',
        'omoda-omoda-e5', 'omoda-omoda-e5-elite', 'omoda-omoda-e5-prestige',
      ],
      'capa-chave-yuan': ['byd-yuan-plus', 'byd-yuan-pro'],
      'capa-chave-corolla-hybrid': ['toyota-corolla-altis-hybrid', 'toyota-corolla-gli-hybrid'],
      'capa-chave-tiggo': ['caoa-chery-tiggo-7-pro-phev', 'caoa-chery-tiggo-8-pro-phev'],
      'capa-chave-e208': ['peugeot-e-208-gt'],
      'capa-chave-aion-v': ['gac-aion-v-elite'],
      'capa-chave-aion-y': ['gac-aion-y-elite'],
      'capa-chave-gs4': ['gac-gs4-elite', 'gac-gs4-premium'],
      'capa-chave-leapmotor': [
        'leapmotor-b10-bev', 'leapmotor-b10-reev',
        'leapmotor-c10-bev', 'leapmotor-c10-reev',
      ],
      'capa-chave-jetour-s06': ['jetour-s06-advance', 'jetour-s06-premium'],
      'capa-chave-spark-euv': ['chevrolet-spark-euv'],
      // Um produto só: EM-i (declarado) + elétrico (mesmo formato).
      'capa-chave-ex5': [
        'geely-ex5-em-i-max', 'geely-ex5-em-i-pro', 'geely-ex5-em-i-ultra',
        'geely-ex5-max', 'geely-ex5-pro',
      ],
      'capa-chave-omoda-5': [
        'omoda-omoda-5-shs-h-luxury', 'omoda-omoda-5-shs-h-prestige',
        'omoda-omoda-e5', 'omoda-omoda-e5-elite', 'omoda-omoda-e5-prestige',
      ],
      // Mesmo anúncio MG4 Urban/MGS5: pinagem ampliada, sem duplicar.
      'capa-chave-mg4-urban': [
        'mg-motor-mg4-urban-comfort', 'mg-motor-mg4-urban-luxury',
        'mg-motor-mg4-urban-luxury-54kwh',
        'mg-motor-mgs5-comfort', 'mg-motor-mgs5-luxury',
      ],
    };
    for (const [id, slugs] of Object.entries(approved)) {
      const seen: string[] = [];
      for (const car of CAR_DB) {
        if (selectProductsForCar(car).some((p) => p.id === id)) {
          seen.push(toSlug(car.brand, car.model));
        }
      }
      expect(seen.sort(), id).toEqual([...slugs].sort());
    }
    const idsFor = (model: string) =>
      selectProductsForCar(CAR_DB.find((car) => car.model === model)!).map((p) => p.id);
    // Irmãos fora: Yuan Plus AWD, Ora 03 GT (capa Skin), EX30 Ultra,
    // Aion UT (chave Aion V), MG4 comum (chave Urban/MGS5).
    expect(idsFor('Yuan Plus AWD')).not.toContain('capa-yuan-plus');
    expect(idsFor('Yuan Plus AWD')).not.toContain('capa-chave-yuan');
    expect(idsFor('Ora 03 GT BEV63')).not.toContain('capa-ora03');
    expect(idsFor('EX30 Ultra')).not.toContain('capa-ex30');
    expect(idsFor('Aion UT Premium')).not.toContain('capa-chave-aion-v');
    // HEV da sessão C: box só sob medida, zero recarga.
    expect(idsFor('Corolla GLi Hybrid')).toEqual([
      'tapete-corolla-hybrid-grid', 'capa-corolla-hybrid',
      'capa-chave-corolla-hybrid', 'pelicula-corolla-hybrid',
    ]);
  });


  it('sessão E do mínimo (15/12/2026): pinagem exata cauda longa', () => {
    const approved: Record<string, string[]> = {
      'tapete-haval-h6-hev': ['gwm-haval-h6-hev-one', 'gwm-haval-h6-hev2'],
      'tapete-ora03': [
        'gwm-ora-03-gt-bev63', 'gwm-ora-03-skin-bev48', 'gwm-ora-03-skin-bev58',
      ],
      'tapete-omoda-e5-eletrico': [
        'omoda-omoda-e5', 'omoda-omoda-e5-elite', 'omoda-omoda-e5-prestige',
      ],
      'tapete-maverick-hybrid': ['ford-maverick-hybrid-lariat'],
      'pelicula-dolphin-plus': ['byd-dolphin-plus'],
      'pelicula-yuan-plus': ['byd-yuan-plus'],
      'pelicula-yuan-pro': ['byd-yuan-pro'],
      'pelicula-omoda-5-e5': [
        'omoda-omoda-5-shs-h-luxury', 'omoda-omoda-5-shs-h-prestige',
        'omoda-omoda-e5', 'omoda-omoda-e5-elite', 'omoda-omoda-e5-prestige',
      ],
      'pelicula-ex30': ['volvo-ex30-plus'],
      'pelicula-kwid-e-tech': ['renault-kwid-e-tech'],
      'pelicula-maverick': ['ford-maverick-hybrid-lariat'],
      'pelicula-kona-hybrid': ['hyundai-kona-hybrid'],
      'pelicula-mg4': [
        'mg-motor-mg4-comfort', 'mg-motor-mg4-luxury', 'mg-motor-mg4-xpower',
      ],
      'pelicula-jetour-s06': ['jetour-s06-advance', 'jetour-s06-premium'],
      'pelicula-arcfox-t1': ['baic-arcfox-t1-max', 'baic-arcfox-t1-pro'],
      'capa-dolphin-plus': ['byd-dolphin-plus'],
      'capa-chave-dolphin-plus': ['byd-dolphin-plus'],
      'capa-chave-maverick': ['ford-maverick-hybrid-lariat'],
      'capa-chave-kona': ['hyundai-kona-hybrid'],
      'capa-chave-jaecoo5': ['jaecoo-jaecoo-5-comfort', 'jaecoo-jaecoo-5-prestige'],
      'capa-chave-arcfox-t1': ['baic-arcfox-t1-max', 'baic-arcfox-t1-pro'],
    };
    for (const [id, slugs] of Object.entries(approved)) {
      const seen: string[] = [];
      for (const car of CAR_DB) {
        if (selectProductsForCar(car).some((p) => p.id === id)) {
          seen.push(toSlug(car.brand, car.model));
        }
      }
      expect(seen.sort(), id).toEqual([...slugs].sort());
    }
    const idsFor = (model: string) =>
      selectProductsForCar(CAR_DB.find((car) => car.model === model)!).map((p) => p.id);
    // Irmãos fora: H6 PHEV (tapete HEV), Omoda 5 SHS-H (tapete E5),
    // Yuan Plus AWD, EX30 Ultra, MG4 Urban (película MG4), Jaecoo 7.
    expect(idsFor('Haval H6 PHEV35')).not.toContain('tapete-haval-h6-hev');
    expect(idsFor('Haval H6 HEV2')).toContain('tapete-haval-h6-hev');
    expect(idsFor('Omoda 5 SHS-H Luxury')).not.toContain('tapete-omoda-e5-eletrico');
    expect(idsFor('Yuan Plus AWD')).not.toContain('pelicula-yuan-plus');
    expect(idsFor('EX30 Ultra')).not.toContain('pelicula-ex30');
    expect(idsFor('MG4 Urban Comfort')).not.toContain('pelicula-mg4');
    expect(idsFor('Jaecoo 7 Elite')).not.toContain('capa-chave-jaecoo5');
    // HEV da sessão E: box só sob medida, zero recarga.
    expect(idsFor('Maverick Hybrid Lariat')).toEqual([
      'tapete-maverick-hybrid', 'capa-chave-maverick', 'pelicula-maverick',
    ]);
    expect(idsFor('Kona Hybrid')).toEqual(['capa-chave-kona', 'pelicula-kona-hybrid']);
  });

  it('V2L MG Compatível só nas 8 versões MG com suporte (15/12/2026)', () => {
    const mgModels = [
      'MG4 Urban Comfort', 'MG4 Urban Luxury', 'MG4 Urban Luxury 54kWh',
      'MG4 Comfort', 'MG4 Luxury', 'MG4 XPower', 'MGS5 Comfort', 'MGS5 Luxury',
    ];
    for (const model of mgModels) {
      const car = CAR_DB.find((c) => c.model === model)!;
      expect(supportsV2L(car), model).toBe(true);
      expect(v2lProductForCar(car)?.id, model).toBe('v2l-mg');
      expect(v2lProductForCar(car)?.nivel, model).toBe('compativel');
      expect(v2lProductForCar(car)?.note, model).toContain('NBR 14136');
    }
    // Cyberster/IM6 têm V2L mas não estão no anúncio: sem item.
    for (const model of ['Cyberster', 'IM6 Signature']) {
      const car = CAR_DB.find((c) => c.model === model);
      if (!car) continue;
      expect(v2lProductForCar(car), model).toBeUndefined();
    }
  });

  it('every V2L allowlist slug maps to a real car in the catalog', () => {
    for (const slug of V2L_SUPPORTED_MODELS) {
      expect(findCarBySlug(slug, CAR_DB), slug).toBeDefined();
    }
  });
});

describe('selectProductsForCar — shortlist revisada (critério novo)', () => {
  // Os produtos são placeholders (url === '') até os links existirem; os
  // testes abaixo simulam links gerados mutando a constante e restaurando.
  const urlsBefore = new Map(PRODUCT_AFFILIATE_LINKS.map((p) => [p.id, p.url]));
  afterEach(() => {
    for (const product of PRODUCT_AFFILIATE_LINKS) {
      product.url = urlsBefore.get(product.id) ?? '';
    }
  });

  it('selects VIGOMOT, the best seller, now that its ML link is live', () => {
    const ids = selectProductsForCar(carKwid).map((p) => p.id);
    expect(ids[0]).toBe('vigomot-portatil-7kw');
    expect(ids).not.toContain('bravebull-portatil-7kw');
  });

  it('falls back to TAYNIU (Em breve) if VIGOMOT loses its link — never Brave Bull', () => {
    PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'vigomot-portatil-7kw')!.url = '';
    const ids = selectProductsForCar(carKwid).map((p) => p.id);
    expect(ids[0]).toBe('tayniu-portatil-7kw');
    expect(ids).not.toContain('bravebull-portatil-7kw');
  });

  it('selects VEDO 3,5 kW for a 3.3 kW PHEV, falling back to it as Em breve if it loses its link', () => {
    // MF Power 3,5 kW saiu da shortlist em 10/12/2026 (decisão de Fabio:
    // sem link Amazon) — o VEDO 3,5 kW é o único portátil de entrada.
    expect(selectProductsForCar(carKingGL).map((p) => p.id)).toEqual([
      'vedo-portatil-35kw',
      'tapete-king',
      'capa-king',
      'capa-chave-byd',
      'pelicula-king',
    ]);
    PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'vedo-portatil-35kw')!.url = '';
    expect(selectProductsForCar(carKingGL).map((p) => p.id)).toEqual([
      'vedo-portatil-35kw',
      'tapete-king',
      'capa-king',
      'capa-chave-byd',
      'pelicula-king',
    ]);
  });

  it('never shows two labels of the Fe-yr-ee family together in one box', () => {
    // VEDO/KINGSTER e o genérico 7 kW são plausivelmente o mesmo hardware OEM (shortlist revisada §2).
    for (const car of CAR_DB) {
      const selected = selectProductsForCar(car).map((p) => p.id);
      const family = selected.filter((id) => FE_YR_EE_IDS.includes(id));
      expect(family.length, `${car.brand} ${car.model}: ${family.join(', ')}`).toBeLessThanOrEqual(1);
    }
  });
});


describe('buildAffiliateUrl', () => {
  it('returns empty for placeholder products without a URL', () => {
    // Nenhum produto do catálogo ficou sem link após a remoção do MF Power
    // portátil 3,5 kW (decisão de Fabio em 10/12/2026) — usar um objeto
    // sintético com url vazia.
    const placeholder: ProductAffiliateLink = { ...PRODUCT_AFFILIATE_LINKS[0], url: '' };
    expect(buildAffiliateUrl(placeholder)).toBe('');
  });

  it('appends UTM with ? or & depending on existing query params', () => {
    const plain: ProductAffiliateLink = { ...PRODUCT_AFFILIATE_LINKS[0], url: 'https://www.amazon.com.br/dp/EXAMPLE' };
    expect(buildAffiliateUrl(plain)).toContain('?utm_source=guiapbev&utm_medium=referral&utm_campaign=affiliate&utm_content=tayniu-portatil-7kw');
    const withTag: ProductAffiliateLink = { ...plain, url: 'https://www.amazon.com.br/dp/EXAMPLE?tag=guiapbevbrasi-20' };
    expect(buildAffiliateUrl(withTag)).toContain('tag=guiapbevbrasi-20&utm_source=guiapbev');
  });
});

describe('AffiliateProductBox', () => {
  it('renders buy buttons for linked products and "Em breve" for the wallbox without install CTA', () => {
    const { container } = render(<AffiliateProductBox car={carDolphinPlus} placement="vehicle-page" />);

    expect(screen.getByText('Para carregar em casa')).toBeInTheDocument();
    expect(screen.getByText('VIGOMOT Carregador Portátil 7 kW')).toBeInTheDocument();
    // Dolphin Plus é BEV 11 kW ≤ R$ 250 mil: wallbox 7 kW padrão
    // (monofásica) + Waybox upgrade trifásica (fase 1, 14/12/2026).
    expect(screen.getByText('MF Power Wallbox 7 kW')).toBeInTheDocument();
    expect(screen.getByText('Enel X Waybox T2 (7,2–22 kW)')).toBeInTheDocument();
    expect(screen.getByText('Cabo V2L Auxom 4.000 W — 5 m (BYD/DENZA D9)')).toBeInTheDocument();
    expect(screen.queryByText(/EVSPLUGS/)).not.toBeInTheDocument();
    // VIGOMOT, cabo V2L, tapete, capa, capas de chave e película têm link
    // ML (sessão E somou capa/chave/película do Dolphin Plus); os wallbox
    // têm link, mas sem CTA de instalação neste render o botão de compra
    // não aparece ("Em breve").
    expect(screen.getAllByRole('link', { name: /comprar/i })).toHaveLength(7);
    expect(screen.getAllByText('Em breve')).toHaveLength(2);
    // Foto real do ML (imageUrl) vence a figura SVG: os 9 produtos do box
    // têm foto real, então 9 <img> são renderizados.
    expect(container.querySelectorAll('img')).toHaveLength(9);
    expect(screen.getAllByRole('img')).toHaveLength(9);
    expect(screen.getByRole('img', { name: 'VIGOMOT Carregador Portátil 7 kW' })).toHaveAttribute(
      'src',
      '/images/affiliates/vigomot-portatil-7kw.jpg',
    );
    expect(screen.getByRole('img', { name: 'Enel X Waybox T2 (7,2–22 kW)' })).toHaveAttribute(
      'src',
      '/images/affiliates/enelx-waybox-t2.jpg',
    );
    expect(screen.getByRole('img', { name: 'Cabo V2L Auxom 4.000 W — 5 m (BYD/DENZA D9)' })).toHaveAttribute(
      'src',
      '/images/affiliates/v2l-auxom-4kw.jpg',
    );
    expect(screen.getByRole('link', { name: /ver todos os acessórios/i })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/acessorios\/\?carro=/),
    );
    expect(screen.getByText(AFFILIATE_DISCLOSURE)).toBeInTheDocument();
  });

  it('HEV: título sob medida, nunca de recarga, com selo e ressalva', () => {
    render(<AffiliateProductBox car={carCorollaCrossHEV} placement="vehicle-page" />);
    expect(screen.getByText('Acessórios sob medida para o seu modelo')).toBeInTheDocument();
    expect(screen.queryByText('Para carregar em casa')).not.toBeInTheDocument();
    expect(screen.queryByText(/wallbox|portátil/i)).not.toBeInTheDocument();
    expect(screen.getByText(AFFILIATE_DISCLOSURE)).toBeInTheDocument();
    expect(screen.getAllByText(AFFILIATE_COMPATIVEL_CAVEAT)).toHaveLength(1);
  });

  it('HEV sem item pinado: box não aparece', () => {
    // Civic Advanced Hybrid: HEV sem nenhum item sob medida pinado (a
    // Maverick Hybrid ganhou tapete/chave/película na sessão E).
    const hevSemItem = CAR_DB.find((car) => car.model === 'Civic Advanced Hybrid')!;
    const { container } = render(
      <AffiliateProductBox car={hevSemItem} placement="vehicle-page" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders the install CTA for the fixed wallbox when the lead handler is provided', async () => {
    const onInstallRequest = vi.fn();
    const user = userEvent.setup();
    render(
      <AffiliateProductBox car={carDolphinPlus} placement="vehicle-page" onInstallRequest={onInstallRequest} />,
    );

    // Dois wallbox fixos no box (padrão + upgrade): cada um com seu CTA
    // de instalação — nunca link de compra sozinho.
    const installCtas = screen.getAllByRole('button', {
      name: /solicitar instalação do wallbox/i,
    });
    expect(installCtas).toHaveLength(2);
    await user.click(installCtas[0]);
    expect(onInstallRequest).toHaveBeenCalledTimes(1);
  });
});

describe('AffiliateProductItem', () => {
  const withUrl = (id: string, url: string): ProductAffiliateLink => ({
    ...PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!,
    url,
  });

  it('renders the buy link with UTM and fires affiliate_click with the right props', async () => {
    const plausible = vi.fn();
    window.plausible = plausible;
    const user = userEvent.setup();
    const product = withUrl('tayniu-portatil-7kw', 'https://www.amazon.com.br/dp/EXAMPLE');

    render(<AffiliateProductItem product={product} vehicle="BYD Dolphin Mini" placement="vehicle-page" />);

    const buyLink = screen.getByRole('link', { name: /comprar/i });
    expect(buyLink.getAttribute('href')).toContain('utm_campaign=affiliate');
    expect(buyLink.getAttribute('href')).toContain('utm_content=tayniu-portatil-7kw');
    await user.click(buyLink);
    expect(plausible).toHaveBeenCalledWith('affiliate_click', {
      props: {
        product: 'tayniu-portatil-7kw',
        category: 'carregador-portatil',
        vehicle: 'BYD Dolphin Mini',
        placement: 'vehicle-page',
      },
    });
  });

  it('renders buy link AND install CTA for a fixed wallbox with the lead handler', () => {
    const product = withUrl('mfpower-wallbox-7kw', 'https://www.amazon.com.br/dp/EXAMPLE');
    render(
      <AffiliateProductItem
        product={product}
        vehicle="BYD Dolphin Mini"
        placement="vehicle-page"
        onInstallRequest={vi.fn()}
      />,
    );

    expect(screen.getByRole('link', { name: /comprar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /solicitar instalação do wallbox/i })).toBeInTheDocument();
  });

  it('renders the product photo with the right src/alt when imageUrl is set', () => {
    const product: ProductAffiliateLink = {
      ...PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'tayniu-portatil-7kw')!,
      imageUrl: 'https://m.media-amazon.com/images/I/EXAMPLE123.jpg',
    };
    render(<AffiliateProductItem product={product} vehicle="BYD Dolphin Mini" placement="vehicle-page" />);

    const img = screen.getByRole('img', { name: 'TAYNIU Carregador Portátil 7 kW' });
    expect(img.getAttribute('src')).toBe('https://m.media-amazon.com/images/I/EXAMPLE123.jpg');
    expect(img.getAttribute('loading')).toBe('lazy');
  });

  it('renders the figure (not a photo) when imageUrl is empty, even with a buy link', () => {
    // Todos os produtos do catálogo têm foto real desde 10/12/2026 — usar o
    // VEDO 3,5 kW com imageUrl esvaziado como caso "sem foto + com link".
    const product: ProductAffiliateLink = {
      ...PRODUCT_AFFILIATE_LINKS.find((p) => p.id === 'vedo-portatil-35kw')!,
      url: 'https://www.amazon.com.br/dp/EXAMPLE',
      imageUrl: '',
    };
    const { container } = render(<AffiliateProductItem product={product} vehicle="BYD Dolphin Mini" placement="vehicle-page" />);

    expect(screen.getByRole('link', { name: /comprar/i })).toBeInTheDocument();
    expect(container.querySelector('img')).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'VEDO Carregador Portátil 3,5 kW' })).toHaveAttribute(
      'data-figure-kind',
      'portatil',
    );
  });

  it('never renders the buy link alone for a fixed wallbox without an install CTA available', () => {
    // Sem onInstallRequest e com a captura de leads desligada (padrão no vitest),
    // o wallbox fixo não exibe nem o botão de compra — regra aprovada anti-canibalização.
    const product = withUrl('mfpower-wallbox-7kw', 'https://www.amazon.com.br/dp/EXAMPLE');
    render(<AffiliateProductItem product={product} vehicle="BYD Dolphin Mini" placement="vehicle-page" />);

    expect(screen.queryByRole('link', { name: /comprar/i })).not.toBeInTheDocument();
    expect(screen.getByText('Em breve')).toBeInTheDocument();
  });
});

describe('dois níveis — selo, ressalva, ordenação e teto (14/12/2026)', () => {
  const byId = (id: string) => PRODUCT_AFFILIATE_LINKS.find((p) => p.id === id)!;
  // Fixture no formato de um candidato futuro da fase 2 (bandeja sob
  // medida entrando como Compatível) — caminho pronto sem publicar os 6
  // candidatos, cujos links dependem da sessão logada de Fabio.
  const bandejaCompativel: ProductAffiliateLink = {
    ...byId('tapete-dolphin-mini'),
    id: 'tapete-fixture-compativel',
    name: 'Tapete Bandeja Sob Medida — Fixture (Compatível)',
    nivel: 'compativel',
    nivelDesde: '2026-12-14',
  };

  it('box do Ora 5: selo Recomendado nos provados, Compatível no plugue e ressalva única', () => {
    const products = selectProductsForCar(carOra5BEV45);
    expect(products.map((p) => p.id)).toContain('v2l-gwm-ora5');
    expect(products.find((p) => p.id === 'v2l-gwm-ora5')!.nivel).toBe('compativel');

    render(<AffiliateProductBox car={carOra5BEV45} placement="vehicle-page" />);
    expect(screen.getAllByText('Compatível com o seu modelo').length).toBe(
      products.filter((p) => p.nivel === 'compativel').length,
    );
    expect(screen.getAllByText('Recomendado pelo Guia').length).toBe(
      products.filter((p) => p.nivel === 'recomendado').length,
    );
    // Ressalva uma única vez por box, texto exato; selo de afiliado intacto.
    expect(screen.getAllByText(AFFILIATE_COMPATIVEL_CAVEAT)).toHaveLength(1);
    expect(screen.getByText(AFFILIATE_DISCLOSURE)).toBeInTheDocument();
  });

  it('box só com Recomendados não mostra ressalva nem selo Compatível', () => {
    render(<AffiliateProductBox car={carSongPlusPremium} placement="vehicle-page" />);
    expect(screen.queryByText(AFFILIATE_COMPATIVEL_CAVEAT)).not.toBeInTheDocument();
    expect(screen.queryByText('Compatível com o seu modelo')).not.toBeInTheDocument();
    expect(screen.getAllByText('Recomendado pelo Guia').length).toBeGreaterThan(0);
  });

  it('card de /acessorios mostra o selo do nível (fixture Compatível e Recomendado)', () => {
    const { rerender } = render(
      <AffiliateProductItem
        product={bandejaCompativel}
        vehicle="none"
        placement="accessories"
        figureSize="large"
        variant="card"
      />,
    );
    expect(screen.getByText('Compatível com o seu modelo')).toBeInTheDocument();
    rerender(
      <AffiliateProductItem
        product={byId('tapete-dolphin-mini')}
        vehicle="none"
        placement="accessories"
        figureSize="large"
        variant="card"
      />,
    );
    expect(screen.getByText('Recomendado pelo Guia')).toBeInTheDocument();
  });

  it('ordenação: Recomendado antes de Compatível no mesmo slot, estável', () => {
    const rec = byId('tapete-dolphin-mini');
    expect(sortByAffiliateNivel([bandejaCompativel, rec]).map((p) => p.id)).toEqual([
      'tapete-dolphin-mini',
      'tapete-fixture-compativel',
    ]);
    // Slots diferentes não se misturam: a ordem dos slots é preservada.
    const v2lCompativel = byId('v2l-gwm-ora5');
    const portatil = byId('vigomot-portatil-7kw');
    expect(
      applyAffiliateNivelRules([portatil, v2lCompativel, bandejaCompativel]).map(
        (p) => p.id,
      ),
    ).toEqual(['vigomot-portatil-7kw', 'v2l-gwm-ora5', 'tapete-fixture-compativel']);
  });

  it('teto: no máximo um Compatível por slot/modelo (fica o primeiro da prioridade)', () => {
    const outroCompativel: ProductAffiliateLink = {
      ...bandejaCompativel,
      id: 'tapete-fixture-compativel-2',
    };
    const rec = byId('tapete-dolphin-mini');
    expect(
      applyAffiliateNivelRules([bandejaCompativel, outroCompativel, rec]).map(
        (p) => p.id,
      ),
    ).toEqual(['tapete-dolphin-mini', 'tapete-fixture-compativel']);
    // Compatíveis em slots diferentes coexistem.
    expect(
      applyAffiliateNivelRules([byId('v2l-gwm-ora5'), bandejaCompativel]).map(
        (p) => p.id,
      ),
    ).toEqual(['v2l-gwm-ora5', 'tapete-fixture-compativel']);
  });

  it('seleção de todo o catálogo respeita o teto de um Compatível por slot', () => {
    for (const car of CAR_DB) {
      const selected = selectProductsForCar(car);
      const bySlot = new Map<string, number>();
      for (const product of selected) {
        if (product.nivel !== 'compativel') continue;
        bySlot.set(product.category, (bySlot.get(product.category) ?? 0) + 1);
      }
      for (const [slot, count] of bySlot) {
        expect(count, `${car.brand} ${car.model} slot ${slot}`).toBeLessThanOrEqual(1);
      }
      // Nível sempre presente e válido na seleção (ficha/comparar/consultor).
      for (const product of selected) {
        expect(['recomendado', 'compativel']).toContain(product.nivel);
        expect(product.nivelDesde).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });
});


describe('ChargingSpNotice — aviso paulista de recarga (19/12/2026)', () => {
  it('portátil: casa unifamiliar, não garagem de prédio, com fonte IT 41', () => {
    render(<ChargingSpNotice showPortable showWallbox={false} />);
    expect(screen.getByText(/casa unifamiliar — não para garagem de prédio/)).toBeTruthy();
    expect(screen.getByRole('link', { name: /IT 41/ })).toBeTruthy();
  });
  it('wallbox: Lei 18.403/2026 vaga privativa, com fonte ALESP', () => {
    render(<ChargingSpNotice showPortable={false} showWallbox />);
    expect(screen.getByText(/Lei 18\.403\/2026 assegura ao condômino/)).toBeTruthy();
    expect(screen.getByRole('link', { name: /18\.403/ })).toBeTruthy();
  });
  it('sem portátil nem wallbox: não renderiza', () => {
    const { container } = render(<ChargingSpNotice showPortable={false} showWallbox={false} />);
    expect(container.querySelector('[data-charging-sp-notice]')).toBeNull();
  });
});
