/**
 * generate-sitemap.ts
 * Runs at build time (before vite build) to produce:
 *  - public/sitemap.xml  — all public static + vehicle routes
 *  - public/data/cars.json — full catalog as structured JSON (consumed by external systems)
 *  - public/data/consultor-context.json — contexto do consultor de IA no
 *    servidor (catálogo resumido + afiliados pré-computados por slug;
 *    ver src/utils/consultorContext.ts). Versionado como cars.json.
 *  - public/data/market-ranking.json — ranking mensal de emplacamentos
 *    (src/constants/bestSellers.ts)
 *
 * Usage: npx tsx generate-sitemap.ts
 */

import { writeFileSync, readFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { CAR_DB, isCarNew } from './src/constants';
import { ANNOUNCED_CARS } from './src/constants/announcedVehicles';
import { CATALOG_EVIDENCE } from './src/constants/catalogEvidence';
import { toSlug } from './src/utils/slug';
import { comparePath, popularComparePairs } from './src/utils/comparePairs';
import { buildConsultorContext } from './src/utils/consultorContext';
import { buildMarketRanking } from './src/utils/marketRanking';

const __dirname = dirname(fileURLToPath(import.meta.url));

const BASE_URL = 'https://guiapbev.cloud';
const today = new Date().toISOString().split('T')[0];
const leadCaptureEnabled = String(process.env.VITE_ENABLE_LEAD_CAPTURE ?? '').trim().toLowerCase() === 'true';

function url(loc: string, priority: string, changefreq: string, lastmod = today): string {
  return `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

const staticRoutes = [
  url(`${BASE_URL}/`, '1.0', 'weekly'),
  url(`${BASE_URL}/parceiros/`, '0.7', 'monthly'),
  url(`${BASE_URL}/metodologia/`, '0.5', 'yearly'),
  url(`${BASE_URL}/acessorios/`, '0.6', 'monthly'),
  url(`${BASE_URL}/comparar/`, '0.7', 'weekly'),
  ...(leadCaptureEnabled ? [url(`${BASE_URL}/interesse`, '0.8', 'weekly')] : []),
  url(`${BASE_URL}/privacy.html`, '0.3', 'yearly'),
];

const carRoutes = [...CAR_DB, ...ANNOUNCED_CARS].map(car =>
  url(`${BASE_URL}/carro/${toSlug(car.brand, car.model)}`, '0.8', 'monthly')
);

// Only the automatic popular matchups enter the sitemap; the full
// same-category pair set stays out (direct shared links, not discovery).
const compareRoutes = popularComparePairs(CAR_DB, 12).map(({ a, b }) =>
  url(`${BASE_URL}${comparePath(a, b)}`, '0.6', 'monthly')
);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticRoutes, ...carRoutes, ...compareRoutes].join('\n')}
</urlset>
`;

const outPath = resolve(__dirname, 'public/sitemap.xml');
writeFileSync(outPath, sitemap, 'utf-8');
console.log(`✅ sitemap.xml gerado — ${carRoutes.length} veículos + ${staticRoutes.length} estáticas + ${compareRoutes.length} comparativos → ${outPath}`);

// ── Gera public/data/cars.json ────────────────────────────────────────────────

const dataDir = resolve(__dirname, 'public/data');
mkdirSync(dataDir, { recursive: true });

const carsJson = {
  generated_at: new Date().toISOString(),
  total: CAR_DB.length,
  announced_total: ANNOUNCED_CARS.length,
  base_image_url: 'https://guiapbev.cloud/car-images',
  evidence: {
    official_source: CATALOG_EVIDENCE.officialSourceLabel,
    official_reference: CATALOG_EVIDENCE.officialReference,
    official_source_url: CATALOG_EVIDENCE.officialSourceUrl,
    market_source: CATALOG_EVIDENCE.marketSourceLabel,
    market_history_through: CATALOG_EVIDENCE.marketHistoryThrough,
    price_disclaimer: CATALOG_EVIDENCE.priceDisclaimer,
  },
  cars: CAR_DB.map(car => ({
    model:                  car.model,
    brand:                  car.brand,
    price:                  car.price,
    range_km:               car.range,
    powertrain:             car.powertrain ?? 'BEV',
    electric_range_km:      car.electricRangeKm ?? null,
    combined_range_km:      car.combinedRangeKm ?? null,
    fuel_consumption_kml:   car.fuelConsumptionKml ?? null,
    fuel_consumption_kml_ethanol: car.fuelConsumptionKmlEthanol ?? null,
    fuel_type_2:            car.fuelType2 ?? null,
    category:               car.cat,
    image_url:              car.img.startsWith('http') ? car.img : `https://guiapbev.cloud${car.img}`,
    traction:               car.traction      ?? null,
    power_cv:               car.power         ?? null,
    ...(car.powerBasis ? {
      power_basis: car.powerBasis,
      combustion_power_cv: car.combustionPowerCv ?? null,
      electric_motor_power_cv: car.electricMotorPowerCv ?? null,
      combined_power_cv: car.combinedPowerCv ?? null,
    } : {}),
    torque_kgfm:            car.torque        ?? null,
    battery_kwh:            car.battery       ?? null,
    charge_ac_kw:           car.chargeAC      ?? null,
    charge_dc_kw:           car.chargeDC      ?? null,
    warranty_years:         car.warrantyYears ?? null,
    warranty_battery_years: car.warrantyBatteryYears ?? null,
    pbe_rating:             car.pbeRating     ?? null,
    energy_mj_km:           car.energyMJkm    ?? null,
    length_mm:              car.lengthMm           ?? null,
    width_mm:               car.widthMm            ?? null,
    height_mm:              car.heightMm           ?? null,
    wheelbase_mm:           car.wheelbaseMm        ?? null,
    ground_clearance_mm:    car.groundClearanceMm  ?? null,
    weight_kg:              car.weightKg           ?? null,
    trunk_liters:           car.trunkLiters        ?? null,
    features:               car.features      ?? [],
    is_new:                 isCarNew(car),
    discontinued:           car.discontinued  ?? false,
    slug:                   toSlug(car.brand, car.model),
    detail_url:             `https://guiapbev.cloud/carro/${toSlug(car.brand, car.model)}`,
  })),
  // Contrato aditivo: não inserir null/zero no array de veículos com preço.
  announced_cars: ANNOUNCED_CARS.map(car => ({
    model: car.model, brand: car.brand, price: car.price, price_status: car.priceStatus,
    announced_on: car.announcedOn, presale_starts_on: car.presaleStartsOn,
    presale_status: car.presaleStatus,
    sales_start_month: car.salesStartMonth,
    reviewed_on: car.reviewedOn, category: car.cat, powertrain: car.powertrain,
    range_km: car.range, battery_kwh: car.battery, power_cv: car.power,
    torque_kgfm: car.torque, traction: car.traction,
    supports_dc_charging: car.supportsDcCharging ?? false,
    specification_note: car.specificationNote, sources: car.sources, features: car.features,
    image_url: car.img.startsWith('http') ? car.img : `${BASE_URL}${car.img}`,
    slug: toSlug(car.brand, car.model),
    detail_url: `${BASE_URL}/carro/${toSlug(car.brand, car.model)}`,
  })),
};

const jsonPath = resolve(dataDir, 'cars.json');
writeFileSync(jsonPath, JSON.stringify(carsJson, null, 2), 'utf-8');
console.log(`✅ cars.json gerado — ${carsJson.total} veículos → ${jsonPath}`);

// ── Gera public/data/consultor-context.json ─────────────────────────────────
// Fonte única do consultor de IA no servidor: mesmo catálogo e mesma
// seleção de afiliados da ficha/comparação (selectProductsForCar).
const consultorContext = buildConsultorContext();
const consultorPath = resolve(dataDir, 'consultor-context.json');
writeFileSync(consultorPath, JSON.stringify(consultorContext, null, 2), 'utf-8');
console.log(
  `✅ consultor-context.json gerado — ${consultorContext.totalCarros} veículos, ` +
  `hash ${consultorContext.contentHash.slice(0, 12)}… → ${consultorPath}`,
);

// ── Gera public/data/market-ranking.json ────────────────────────────────────
const marketRanking = buildMarketRanking();
writeFileSync(resolve(dataDir, 'market-ranking.json'), `${JSON.stringify(marketRanking, null, 2)}\n`, 'utf-8');
console.log(`✅ market-ranking.json gerado — ${marketRanking.ranking.length} modelos, ${marketRanking.month}`);

// ── Atualiza contagem no README.md automaticamente ────────────────────────────

const brands = new Set(CAR_DB.map(c => c.brand)).size;
const hybridCount = CAR_DB.filter(c => (c.powertrain ?? 'BEV') !== 'BEV').length;
const catalogLabel = hybridCount > 0 ? `${brands} marcas` : `${brands} marcas`;
const readmePath = resolve(__dirname, 'README.md');
const readme = readFileSync(readmePath, 'utf-8');
let updatedReadme = readme
  .replace(
    /\*\*\d+ veículos\*\*(?: BEV cadastrados| \(BEV \+ híbridos\) cadastrados) \(\d+ marcas\)/,
    hybridCount > 0
      ? `**${CAR_DB.length} veículos** (BEV + híbridos) cadastrados (${catalogLabel})`
      : `**${CAR_DB.length} veículos** BEV cadastrados (${brands} marcas)`
  )
  .replace(
    /\*\*\d+(?: BEV vehicles\*\* registered| vehicles\*\* \(BEV \+ hybrids\) registered) \(\d+ (?:brands|marcas)\)/,
    hybridCount > 0
      ? `**${CAR_DB.length} vehicles** (BEV + hybrids) registered (${brands} brands)`
      : `**${CAR_DB.length} BEV vehicles** registered (${brands} brands)`
  );
const announcedPt = `- **${ANNOUNCED_CARS.length} pré-lançamento(s)** com preço ou dados técnicos pendentes, separado(s) dos cálculos financeiros`;
const announcedEn = `- **${ANNOUNCED_CARS.length} upcoming vehicle(s)** with pending prices or technical data, excluded from financial calculations`;
updatedReadme = /- \*\*\d+ pré-lançamento\(s\)\*\*/.test(updatedReadme)
  ? updatedReadme.replace(/- \*\*\d+ pré-lançamento\(s\)\*\*[^\n]*/, announcedPt)
  : updatedReadme.replace(/(- \*\*\d+ veículos\*\*[^\n]*\n)/, `$1${announcedPt}\n`);
updatedReadme = /- \*\*\d+ upcoming vehicle\(s\)\*\*/.test(updatedReadme)
  ? updatedReadme.replace(/- \*\*\d+ upcoming vehicle\(s\)\*\*[^\n]*/, announcedEn)
  : updatedReadme.replace(/(- \*\*\d+ vehicles\*\*[^\n]*\n)/, `$1${announcedEn}\n`);
if (updatedReadme !== readme) {
  writeFileSync(readmePath, updatedReadme, 'utf-8');
  console.log(`✅ README.md atualizado — ${CAR_DB.length} veículos, ${brands} marcas`);
}
