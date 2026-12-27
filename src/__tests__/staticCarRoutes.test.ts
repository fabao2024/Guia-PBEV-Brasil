import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

const TOOL_PATH = resolve(process.cwd(), 'tools/create-static-route-pages.mjs');

const FIXTURE_INDEX_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <title>Guia PBEV Brasil — Elétricos Homologados</title>
  <meta name="description" content="Guia completo dos veículos elétricos homologados no Brasil pelo PBEV/Inmetro. Compare autonomia, preço e especificações de 101 modelos.">
  <meta property="og:type" content="website">
  <meta property="og:title" content="Guia PBEV Brasil — Elétricos Homologados">
  <meta property="og:description" content="Compare os 101 elétricos homologados no Brasil. Autonomia real PBEV, preços e especificações completas.">
  <meta property="og:url" content="https://guiapbev.cloud/">
  <meta property="og:image" content="https://guiapbev.cloud/og-cover.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Guia PBEV Brasil — Elétricos Homologados">
  <meta name="twitter:description" content="Compare os 101 elétricos homologados no Brasil. Autonomia real PBEV, preços e especificações completas.">
  <meta name="twitter:image" content="https://guiapbev.cloud/og-cover.jpg">
  <link rel="canonical" href="https://guiapbev.cloud/">
</head>
<body></body>
</html>`;

interface FixtureCar {
  slug: string;
  brand: string;
  model: string;
  price: number;
  range_km: number;
  category: string;
  power_cv: number;
  power_basis?: 'electric_motor' | 'combined';
  combustion_power_cv?: number;
  electric_motor_power_cv?: number;
  combined_power_cv?: number | null;
  battery_kwh?: number;
  image_url: string;
  powertrain?: 'BEV' | 'PHEV' | 'HEV' | 'REEV';
  fuel_consumption_kml?: number;
}

function buildFixtureCars(): FixtureCar[] {
  return [
    {
      slug: 'byd-dolphin-gs',
      brand: 'BYD',
      model: 'Dolphin GS',
      price: 119800,
      range_km: 335,
      category: 'Compacto',
      power_cv: 95,
      battery_kwh: 44.9,
      image_url: 'https://guiapbev.cloud/car-images/dolphin-gs.jpg',
    },
    {
      slug: 'renault-kwid-e-tech',
      brand: 'Renault',
      model: 'Kwid E-Tech',
      price: 99990,
      range_km: 185,
      category: 'Urbano',
      power_cv: 65,
      image_url: 'https://guiapbev.cloud/car-images/kwid.jpg',
    },
    {
      slug: 'mg-motor-mg4-urban',
      brand: 'MG Motor',
      model: 'MG4 Urban',
      price: 149800,
      range_km: 350,
      category: 'Compacto',
      power_cv: 170,
      battery_kwh: 51,
      image_url: 'https://guiapbev.cloud/car-images/mg4-urban.jpg',
    },
  ];
}

function runTool(
  cars: FixtureCar[],
  slug = 'byd-dolphin-gs',
  announcedCars: object[] = [],
  routePath = `carro/${slug}/index.html`,
): string | null {
  const workdir = mkdtempSync(join(tmpdir(), 'pbev-static-routes-'));
  const distDir = join(workdir, 'dist');
  mkdirSync(join(distDir, 'data'), { recursive: true });
  writeFileSync(join(distDir, 'index.html'), FIXTURE_INDEX_HTML, 'utf8');
  writeFileSync(
    join(distDir, 'data', 'cars.json'),
    JSON.stringify({ total: cars.length, cars, announced_cars: announcedCars }),
    'utf8',
  );

  try {
    execFileSync(process.execPath, [TOOL_PATH], { cwd: workdir, stdio: 'pipe' });
    const outputPath = join(distDir, routePath);
    return existsSync(outputPath) ? readFileSync(outputPath, 'utf8') : null;
  } finally {
    rmSync(workdir, { recursive: true, force: true });
  }
}

describe('static car route pages', () => {
  const fixtureCars = buildFixtureCars();
  let generatedHtml = '';

  it('gera anúncio BEV45 com preço e mês, sem inventar autonomia nem disponibilidade', () => {
    const html = runTool(fixtureCars, 'gwm-ora-5-bev45', [{
      slug: 'gwm-ora-5-bev45', brand: 'GWM', model: 'Ora 5 BEV45',
      price: 149990, price_status: 'announced', range_km: null,
      sales_start_month: '2027-01',
      image_url: 'https://guiapbev.cloud/car-images/gwm-ora-5-bev45.png',
    }]);
    expect(html).toContain('Preço anunciado: R$ 149.990');
    expect(html).toContain('Vendas previstas para janeiro de 2027');
    expect(html).toContain('Autonomia Inmetro ainda não divulgada');
    expect(html).not.toMatch(/Preço a divulgar|null km|0 km|01\/01\/2027|InStock|"offers"/);
  });

  it('gera a rota de pré-lançamento sem preço zero nem oferta imediata', () => {
    const html = runTool(fixtureCars, 'denza-bao-3', [{
      slug: 'denza-bao-3', brand: 'DENZA', model: 'BAO 3', price: null,
      price_status: 'unannounced', presale_starts_on: '2026-12-01', presale_status: 'open',
      image_url: 'https://guiapbev.cloud/car-images/denza-bao-3.jpg',
    }]);
    expect(html).toContain('DENZA BAO 3');
    expect(html).toContain('Preço a divulgar');
    expect(html).toContain('Pré-venda aberta; preço oficial pendente');
    expect(html).not.toContain('Pré-venda prevista');
    expect(html).not.toMatch(/R\$ 0|InStock|"offers"|homologad/);
  });

  it('generates one pre-rendered page per catalog car with crawler metadata', () => {
    generatedHtml = runTool(fixtureCars);

    expect(generatedHtml).toContain('<title>BYD Dolphin GS — R$ 119.800 | 335 km PBEV | Guia PBEV Brasil</title>');
    expect(generatedHtml).toContain('rel="canonical" href="https://guiapbev.cloud/carro/byd-dolphin-gs"');
    expect(generatedHtml).not.toContain('101 modelos');
  });

  it('mirrors the CarDetailPage metadata contract', () => {
    expect(generatedHtml).toContain(
      '<meta name="description" content="BYD Dolphin GS: autonomia PBEV 335 km, compacto elétrico, 95 cv, bateria 44.9 kWh. Preço estimado R$ 119.800. Compare com outros elétricos no Guia PBEV Brasil.">',
    );
    expect(generatedHtml).toContain('<meta property="og:type" content="product">');
    expect(generatedHtml).toContain('<meta property="og:image" content="https://guiapbev.cloud/car-images/dolphin-gs.jpg">');
    expect(generatedHtml).toContain('<meta name="twitter:image" content="https://guiapbev.cloud/car-images/dolphin-gs.jpg">');
    expect(generatedHtml).toContain('<meta property="og:url" content="https://guiapbev.cloud/carro/byd-dolphin-gs">');
  });

  it('omits the battery segment when the car has no battery_kwh', () => {
    const withoutBattery = fixtureCars.find(car => !car.battery_kwh);
    expect(withoutBattery).toBeDefined();

    const workdir = mkdtempSync(join(tmpdir(), 'pbev-static-routes-'));
    const distDir = join(workdir, 'dist');
    mkdirSync(join(distDir, 'data'), { recursive: true });
    writeFileSync(join(distDir, 'index.html'), FIXTURE_INDEX_HTML, 'utf8');
    writeFileSync(
      join(distDir, 'data', 'cars.json'),
      JSON.stringify({ total: 1, cars: [withoutBattery] }),
      'utf8',
    );

    try {
      execFileSync(process.execPath, [TOOL_PATH], { cwd: workdir, stdio: 'pipe' });
      const html = readFileSync(join(distDir, 'carro', 'renault-kwid-e-tech', 'index.html'), 'utf8');
      expect(html).toContain('urbano elétrico, 65 cv.');
      expect(html).not.toContain('bateria');
    } finally {
      rmSync(workdir, { recursive: true, force: true });
    }
  });

  it('identifies the DENZA B5 as a plug-in hybrid in static search and social metadata', () => {
    const b5: FixtureCar = {
      slug: 'denza-b5-gl', brand: 'DENZA', model: 'B5 GL', price: 405000,
      range_km: 81, category: 'SUV', power_cv: 687, battery_kwh: 31.8,
      powertrain: 'PHEV', image_url: 'https://guiapbev.cloud/car-images/denza-b5-gl.jpg',
    };
    const html = runTool([b5], b5.slug);
    expect(html).toContain('81 km elétricos PBEV');
    expect(html.match(/suv híbrido plug-in/g)).toHaveLength(3);
    expect(html).toContain('autonomia elétrica PBEV 81 km');
    expect(html).not.toContain('suv elétrico');
    expect(html).toContain('Compare com outros eletrificados');
  });

  it('uses fuel economy rather than zero electric range for a non-plug-in hybrid', () => {
    const hev: FixtureCar = {
      ...fixtureCars[0], powertrain: 'HEV', range_km: 0, fuel_consumption_kml: 17.5,
    };
    const html = runTool([hev]);
    expect(html).toContain('17,5 km/l Inmetro');
    expect(html).toContain('híbrido sem tomada');
    expect(html).not.toContain('0 km PBEV');
  });

  it('qualifica os 184 cv Honda como elétricos nos metadados estáticos', () => {
    const car: FixtureCar = {
      ...fixtureCars[0], brand: 'Honda', model: 'CR-V Advanced Hybrid',
      powertrain: 'HEV', range_km: 0, fuel_consumption_kml: 14.2,
      power_cv: 184, power_basis: 'electric_motor', combustion_power_cv: 147,
      electric_motor_power_cv: 184, combined_power_cv: null,
    };
    const html = runTool([car]);
    expect(html).toContain('motor elétrico de tração: 184 cv');
    expect(html).toContain('motor a combustão: 147 cv');
    expect(html).toContain('potência combinada não confirmada');
    expect(html).not.toMatch(/331 cv|207 cv|184 cv combinados/);
  });

  it('pre-renders same-category comparisons and explicit cross-category queue pairs', () => {
    const comparisonHtml = runTool(
      fixtureCars,
      'byd-dolphin-gs',
      [],
      'comparar/byd-dolphin-gs-vs-mg-motor-mg4-urban/index.html',
    );
    expect(comparisonHtml).toContain(
      '<title>BYD Dolphin GS vs MG Motor MG4 Urban: preço, autonomia e custo de uso | Guia PBEV Brasil</title>',
    );
    expect(comparisonHtml).toContain(
      'rel="canonical" href="https://guiapbev.cloud/comparar/byd-dolphin-gs-vs-mg-motor-mg4-urban"',
    );
    expect(comparisonHtml).toContain('Dados oficiais INMETRO.');

    const crossCategoryHtml = runTool(
      fixtureCars,
      'byd-dolphin-gs',
      [],
      'comparar/byd-dolphin-gs-vs-renault-kwid-e-tech/index.html',
    );
    expect(crossCategoryHtml).toBeNull();

    const toolSource = readFileSync(TOOL_PATH, "utf8");
    expect(toolSource).toContain('geely-ex2-pro');
    expect(toolSource).toContain('gwm-ora-5-bev45');
  });
});

afterEach(() => {
  // generatedHtml is intentionally reused across assertions within the suite;
  // nothing to clean between tests because each runTool() call cleans itself.
});
