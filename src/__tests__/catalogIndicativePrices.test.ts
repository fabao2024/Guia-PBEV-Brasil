import { CAR_DB } from '../constants';

/**
 * Regression tests for catalog values verified against official manufacturer sites.
 * Scope: Blocos 4 and 5 of the catalog review cycle (docs/CATALOG_REVIEW_HANDOFF.md).
 * Only unambiguous version-matched values are pinned here.
 */
describe('CAR_DB indicative prices per official manufacturer sites', () => {
  const byModel = (model: string) => {
    const car = CAR_DB.find(c => c.model === model);
    expect(car).toBeDefined();
    return car!;
  };

  it('BMW i7 xDrive60 M Sport should use the official table price (R$ 1.373.950)', () => {
    // bmw.com.br i7 page (checked 2026-08-24): i7 xDrive60 M Sport, ano/modelo 2025/2026,
    // from R$ 1.373.950 à vista, pintura sólida, frete incluso.
    expect(byModel('i7 xDrive60').price).toBe(1373950);
  });

  it('Volvo EX30 line should use the current official landing prices (aug/2026)', () => {
    // volvocars.com/br ex30-electric landing (checked 2026-08-25): Plus from R$ 249.950,
    // Ultra Twin Motor from R$ 319.950, offers valid through 31/08/2026.
    expect(byModel('EX30 Plus').price).toBe(249950);
    expect(byModel('EX30 Ultra').price).toBe(319950);
  });

  it('Volvo EX40 and EC40 Single Motor should use the official specification prices', () => {
    // volvocars.com/br specifications pages (checked 2026-08-25):
    // EX40 Single Motor from R$ 329.950; EC40 Single Motor from R$ 334.950.
    expect(byModel('EX40 (XC40)').price).toBe(329950);
    expect(byModel('EC40 (C40)').price).toBe(334950);
  });

  it('Volvo EX90 Twin Motor Performance should match the official Brazilian specification', () => {
    // volvocars.com/br ex90-electric specifications (checked 2026-08-25):
    // Twin Motor Performance from R$ 849.950, 380 kW / 517 cv, 910 Nm.
    const ex90 = byModel('EX90 Twin');
    expect(ex90.price).toBe(849950);
    expect(ex90.power).toBe(517);
    expect(ex90.torque).toBe(92.8);
  });

  it('Chevrolet Blazer EV RS should use the official listed price', () => {
    // chevrolet.com.br home (checked 2026-08-25): Blazer EV RS a partir de R$ 503.190.
    expect(byModel('Blazer EV RS').price).toBe(503190);
  });

  it('Mercedes-Benz EQA 250 should use the official Inmetro range of the current line', () => {
    // imprensa.mercedes-benz.com.br EQA/EQB release: EQA 250 up to 321 km (INMETRO), 190 cv.
    expect(byModel('EQA 250').range).toBe(321);
  });

  it('Mercedes-Benz EQE 350 should match the current 350+ drivetrain figures', () => {
    // Official 350+ drivetrain data reported from the July/2024 launch release:
    // 292 hp rear motor and up to 22 kW AC onboard charging.
    const eqe = byModel('EQE 350');
    expect(eqe.power).toBe(292);
    expect(eqe.chargeAC).toBe(22);
  });

  it('BYD prices should match the official August/2026 commercial conditions', () => {
    // byd.com/br/condicoes (checked 2026-08-25): SEAL 2026/2027 suggested price R$ 299.990;
    // YUAN PRO suggested price R$ 182.990. Dolphin Plus per converging market sources: R$ 184.800.
    expect(byModel('Seal AWD').price).toBe(299990);
    expect(byModel('Yuan Pro').price).toBe(182990);
    expect(byModel('Dolphin Plus').price).toBe(184800);
    // Same official document: DOLPHIN MINI GL 2025/2026 and 2026/2027 suggested
    // price R$ 109.990 à vista; DOLPHIN MINI GS confirmed at R$ 119.990.
    expect(byModel('Dolphin Mini GL').price).toBe(109990);
    expect(byModel('Dolphin Mini GS').price).toBe(119990);
  });

  it('BYD Song Pro Flex and Shark PHEV should match official pages and Sept/2026 conditions', () => {
    // byd.com/br/car/song-pro-flex (checked 2026-09-15): FAQ oficial — modo 100%
    // elétrico PBEV até 57 km na GL e 72 km na GS; combinada NEDC até 1.075/1.105 km.
    // byd.com/br/condicoes (atualizado 11/09/2026): SONG PRO GL R$ 179.990;
    // SHARK GS R$ 344.990; SONG PLUS R$ 249.990; SONG PLUS PREMIUM R$ 299.800.
    // Song Pro GS R$ 199.990 no release oficial de Camaçari (04/08/2026).
    const gl = byModel('Song Pro GL');
    expect(gl.powertrain).toBe('PHEV');
    expect(gl.price).toBe(179990);
    expect(gl.range).toBe(57);
    expect(gl.electricRangeKm).toBe(57);
    // PBEV 14/08/2026 (linha SONG PRO GL DM FLEX): etanol 12,1/10,7/11,4,
    // gasolina 16,0/13,9/15,0, 0,53 MJ/km, elétrica 57 km.
    expect(gl.fuelConsumptionKml).toBe(16.0);
    expect(gl.fuelConsumptionKmlEthanol).toBe(12.1);
    expect(gl.energyMJkm).toBeCloseTo(0.53, 5);
    const gs = byModel('Song Pro GS');
    expect(gs.powertrain).toBe('PHEV');
    expect(gs.price).toBe(199990);
    expect(gs.range).toBe(72);
    expect(gs.electricRangeKm).toBe(72);
    // PBEV 14/08/2026 (linha SONG PRO GS DM FLEX): etanol 11,7/10,5/11,1,
    // gasolina 15,9/13,5/14,7, 0,55 MJ/km, elétrica 72 km. Rejeitado o "16,0"
    // da imprensa (Estadão/Autoesporte) — prevalece o PBEV.
    expect(gs.fuelConsumptionKml).toBe(15.9);
    expect(gs.fuelConsumptionKmlEthanol).toBe(11.7);
    expect(gs.energyMJkm).toBeCloseTo(0.55, 5);
    // byd.com/br/car/shark (checked 2026-09-15): 437 cv, 0–100 em 5,7 s,
    // tração nas 4 rodas, reboque 2.500 kg.
    // Ficha técnica oficial BYD_Shark_V2 (rev. 09/07/2026): bateria 29,6 kWh,
    // elétrica PBEV 68 km (a página cita 57 km — prevalece a ficha),
    // AC 6,6 / DC 55 kW, 650 N.m, 0,91 MJ/km, 5.460/1.970/1.930 mm, 2.710 kg.
    // PBEV 14/08/2026 (linha SHARK GS DM) confirma: 8,7 cidade, 0,91 MJ/km, 68 km.
    const shark = byModel('Shark');
    expect(shark.powertrain).toBe('PHEV');
    expect(shark.price).toBe(344990);
    expect(shark.range).toBe(68);
    expect(shark.electricRangeKm).toBe(68);
    expect(shark.battery).toBe(29.6);
    expect(shark.power).toBe(437);
    expect(shark.traction).toBe('AWD');
    expect(shark.fuelConsumptionKml).toBe(8.7);
    expect(shark.energyMJkm).toBeCloseTo(0.91, 5);
  });

  it('BYD Song Plus, Premium and King GL should match official V2 fichas (jul/2026)', () => {
    // Fichas oficiais BYD_SongPlus1.5T_V2, BYD_SongPremium_V2 e BYD_King_V2
    // (rev. 09/07/2026) + byd.com/br/condicoes (11/09/2026) para preços.
    const plus = byModel('Song Plus');
    expect(plus.powertrain).toBe('PHEV');
    expect(plus.price).toBe(249990);
    expect(plus.range).toBe(99);
    expect(plus.battery).toBe(26.6);
    expect(plus.power).toBe(240);
    expect(plus.chargeDC).toBe(18);
    // Sustain 15,0 mantido: a linha SONG PLUS GS DM da PBEV 14/08 (15,0/0,58/63 km)
    // é da homologação anterior (18,3 kWh — 63 km a 290 Wh/km fecha; 63 km na
    // bateria 26,6 daria 422 Wh/km, implausível). Vale a ficha V2 (99 km); sem MJ novo.
    expect(plus.fuelConsumptionKml).toBe(15.0);
    expect(plus.energyMJkm).toBeUndefined();
    const premium = byModel('Song Plus Premium');
    expect(premium.powertrain).toBe('PHEV');
    expect(premium.price).toBe(299800);
    expect(premium.range).toBe(87);
    expect(premium.power).toBe(324);
    expect(premium.traction).toBe('AWD');
    expect(premium.energyMJkm).toBe(0.67);
    // PBEV 14/08/2026 (linha SONG PLUS PREM DM): 12,2 cidade, 0,67 MJ/km, 87 km.
    expect(premium.fuelConsumptionKml).toBe(12.2);
    const king = byModel('King GL');
    expect(king.powertrain).toBe('PHEV');
    expect(king.price).toBe(147990);
    expect(king.range).toBe(35);
    expect(king.battery).toBe(8.3);
    expect(king.power).toBe(209);
    expect(king.energyMJkm).toBe(0.53);
    // PBEV 14/08/2026 (linha KING GL DM): 17,1 cidade, 0,53 MJ/km, 35 km.
    // Rejeitado o "16,8" do texto da página oficial — prevalece o PBEV.
    expect(king.fuelConsumptionKml).toBe(17.1);
  });

  it('BYD King GS, Atto 2 GS and Atto 8 should match official fichas and PBEV table', () => {
    // Fichas oficiais BYD_King_V2, BYD_Atto2_v1 e BYD_Atto8_V2 (rev. 09/07/2026)
    // + tabela PBEV 14/08/2026 (King GS 78 km/0,49; Atto 2 GS Flex 75 km/0,51;
    // Atto 8 GS 111 km/0,71). Preços: King GS R$ 175.990 (varejo "de" no site
    // oficial; PcD/venda direta jamais usados), Atto 2 GS R$ 169.990 (release
    // 10/06/2026) e Atto 8 R$ 399.990 (condições 11/09/2026).
    // Divergência: página Atto 2 cita 110 km (NEDC da ficha) — prevalece o PBEV (75 km).
    const gs = byModel('King GS');
    expect(gs.powertrain).toBe('PHEV');
    expect(gs.price).toBe(175990);
    expect(gs.range).toBe(78);
    expect(gs.battery).toBe(18.3);
    expect(gs.power).toBe(235);
    // PBEV 14/08/2026 (linha KING GS DM): 16,4 cidade, 0,49 MJ/km, 78 km.
    expect(gs.fuelConsumptionKml).toBe(16.4);
    expect(gs.energyMJkm).toBeCloseTo(0.49, 5);
    const atto2 = byModel('Atto 2 GS');
    expect(atto2.powertrain).toBe('PHEV');
    expect(atto2.price).toBe(169990);
    expect(atto2.range).toBe(75);
    expect(atto2.battery).toBe(18.03);
    expect(atto2.power).toBe(197);
    expect(atto2.fuelConsumptionKml).toBe(15.5);
    const atto8 = byModel('Atto 8');
    expect(atto8.powertrain).toBe('PHEV');
    expect(atto8.price).toBe(399990);
    expect(atto8.range).toBe(111);
    expect(atto8.battery).toBe(35.6);
    expect(atto8.power).toBe(488);
    expect(atto8.chargeDC).toBe(72);
  });

  it('GWM Haval H6 Flex line, Tank 300 and Wey 07 should match official release and PBEV table', () => {
    // GWM release 09/06/2026 (linha 2027 Flex Iracemápolis): ONE R$ 199.900,
    // HEV2 R$ 225.000, PHEV19 R$ 250.000, PHEV35 R$ 290.000, GT R$ 326.000;
    // HEV 248 cv, PHEV19 326 cv, PHEV35/GT 393 cv; baterias 1,53/19/35 kWh.
    // Tabela PBEV 14/08/2026 (linhas FF): PHEV19 77 km/0,60; PHEV35 e GT 126 km/0,70;
    // Tank Flex 74 km/1,07; HEV Flex 15,8 km/l cidade (gasolina); Wey 07 128 km/0,83.
    // Tank 300 R$ 342.000 (release Salão de Pequim); Wey 07 R$ 429.000 (lançamento).
    const one = byModel('Haval H6 HEV ONE');
    expect(one.powertrain).toBe('HEV');
    expect(one.price).toBe(199900);
    expect(one.range).toBe(0);
    expect(one.fuelConsumptionKml).toBe(15.8);
    const hev2 = byModel('Haval H6 HEV2');
    expect(hev2.powertrain).toBe('HEV');
    expect(hev2.price).toBe(225000);
    expect(hev2.fuelConsumptionKml).toBe(15.8);
    const p19 = byModel('Haval H6 PHEV19');
    expect(p19.powertrain).toBe('PHEV');
    expect(p19.price).toBe(250000);
    expect(p19.range).toBe(77);
    expect(p19.battery).toBe(19);
    expect(p19.power).toBe(326);
    expect(p19.chargeAC).toBe(6.6);
    expect(p19.chargeDC).toBe(33);
    const p35 = byModel('Haval H6 PHEV35');
    expect(p35.range).toBe(126);
    expect(p35.power).toBe(393);
    expect(p35.chargeAC).toBe(6.6);
    expect(p35.chargeDC).toBe(48);
    const gt = byModel('Haval H6 GT');
    expect(gt.price).toBe(326000);
    expect(gt.range).toBe(126);
    expect(gt.chargeAC).toBe(6.6);
    expect(gt.chargeDC).toBe(48);
    const tank = byModel('Tank 300');
    expect(tank.powertrain).toBe('PHEV');
    expect(tank.price).toBe(342000);
    expect(tank.range).toBe(74);
    expect(tank.traction).toBe('AWD');
    expect(tank.fuelConsumptionKml).toBe(7.5);
    expect(tank.chargeAC).toBe(6.6);
    expect(tank.chargeDC).toBe(50);
    const wey = byModel('Wey 07');
    expect(wey.powertrain).toBe('PHEV');
    expect(wey.price).toBe(429000);
    expect(wey.range).toBe(128);
    expect(wey.energyMJkm).toBe(0.83);
    // Catálogo oficial GWM (catalogo-wey07-gwm.pdf): 517 cv, 820 Nm (83,6 kgfm),
    // bateria 42,5 kWh, tração 4WD, 0–100 em 4,9 s, 5156/1980/1805 mm, 3050 mm,
    // 2545 kg, porta-malas 239 L. Prevalece sobre os 95,1 kgfm/4,5 s de terceiros.
    expect(wey.power).toBe(517);
    expect(wey.torque).toBe(83.6);
    expect(wey.battery).toBe(42.5);
    expect(wey.traction).toBe('AWD');
    expect(wey.lengthMm).toBe(5156);
    expect(wey.weightKg).toBe(2545);
    expect(wey.trunkLiters).toBe(239);
    expect(wey.chargeAC).toBe(6.6);
    expect(wey.chargeDC).toBe(60);
  });

  it('Omoda 7 and Jaecoo 7 PHEV should match official Omoda & Jaecoo release and PBEV table', () => {
    // Release oficial Omoda & Jaecoo Brasil (out/2025): Omoda 7 SHS-P Luxury
    // R$ 254.990, Prestige R$ 279.990 — 1.5 TGDI 99 kW + elétrico 150 kW/310 Nm,
    // 205 kW (279 cv) no total, 0–100 em 8,4 s, 60 km Inmetro, 1DHT, FWD.
    // Torque combinado 365 Nm (37,2 kgfm, Omoda Espanha); bateria 18,4 kWh;
    // 14,0 km/l cidade; tabela PBEV: 60 km/0,66.
    // Jaecoo 7 (página oficial + rede): Elite R$ 189.990, Luxury R$ 234.990,
    // Prestige R$ 256.990 — 1.5 TGDI 135 cv + elétrico 204 cv, bateria LFP
    // 18,3 kWh, 79 km Inmetro, 15,1 km/l cidade; combinados 339 cv / 52 kgfm
    // divulgados pela rede oficial e G1; tabela PBEV: 79 km/0,60.
    const o7l = byModel('Omoda 7 Luxury');
    expect(o7l.powertrain).toBe('PHEV');
    expect(o7l.price).toBe(254990);
    expect(o7l.range).toBe(60);
    expect(o7l.power).toBe(279);
    expect(o7l.torque).toBe(37.2);
    expect(o7l.battery).toBe(18.4);
    expect(o7l.traction).toBe('FWD');
    expect(o7l.energyMJkm).toBe(0.66);
    expect(o7l.fuelConsumptionKml).toBe(14.0);
    expect(o7l.chargeAC).toBe(6.6);
    expect(o7l.chargeDC).toBe(40);
    const o7p = byModel('Omoda 7 Prestige');
    expect(o7p.price).toBe(279990);
    expect(o7p.range).toBe(60);
    expect(o7p.power).toBe(279);
    const j7e = byModel('Jaecoo 7 Elite');
    expect(j7e.powertrain).toBe('PHEV');
    expect(j7e.price).toBe(189990);
    expect(j7e.range).toBe(79);
    expect(j7e.power).toBe(339);
    expect(j7e.torque).toBe(52.0);
    expect(j7e.battery).toBe(18.3);
    expect(j7e.traction).toBe('FWD');
    expect(j7e.energyMJkm).toBe(0.60);
    expect(j7e.fuelConsumptionKml).toBe(15.1);
    expect(j7e.lengthMm).toBe(4500);
    expect(j7e.weightKg).toBe(1795);
    expect(j7e.trunkLiters).toBe(500);
    expect(j7e.chargeDC).toBe(40);
    const j7l = byModel('Jaecoo 7 Luxury');
    expect(j7l.price).toBe(234990);
    expect(j7l.range).toBe(79);
    expect(j7l.power).toBe(339);
    const j7p = byModel('Jaecoo 7 Prestige');
    expect(j7p.price).toBe(256990);
    expect(j7p.range).toBe(79);
    expect(j7p.power).toBe(339);
  });

  it('should flag versions removed from official lineups as discontinued', () => {
    // BMW press release (Apr/2025): renewed i4 line offers only eDrive40 M Sport and M50;
    // Mercedes-Benz launch (Jul/2024): EQE 300 SUV replaced by EQE 350+ SUV.
    expect(byModel('i4 eDrive35').discontinued).toBe(true);
    expect(byModel('EQE 300 SUV').discontinued).toBe(true);
    // byd.com/br model menu (checked 2026-08-25): eT3 absent from the official lineup;
    // FIPE lists only the 2022 model year.
    expect(byModel('eT3').discontinued).toBe(true);
    // Revisão fora de linha 16/12/2026 (confirmados, fontes no relatório):
    for (const m of ['Ora 03 Skin BEV58','Omoda E5','E-JS4','E-J7','Yuan Plus','EQB 250+','001 Premium','001 Flagship','X Premium','X Flagship','iX xDrive40','i5 M60','Equinox EV','ID.Buzz','e-Expert','e-Jumpy','ES 300h']) {
      expect(byModel(m).discontinued, m).toBe(true);
    }
    // Prováveis sem anúncio formal seguem em linha:
    for (const m of ['500e Icon','E-JS1','Aya Luxury']) {
      expect(byModel(m).discontinued ?? false, m).toBe(false);
    }
  });

  it('Audi Q6 line should match the official 2026 launch release', () => {
    // audi-imprensa.com.br (24/04/2026): Q6 e-tron S Line R$ 695.990 and
    // Q6 Sportback e-tron S Line R$ 710.990, both 315 kW / 428 cv;
    // SQ6 Sportback e-tron R$ 790.990 with 517 cv.
    const q6 = byModel('Q6 e-tron');
    const sportback = byModel('Q6 Sportback e-tron');
    const sq6 = byModel('SQ6 Sportback e-tron');
    expect(q6.price).toBe(695990);
    expect(q6.power).toBe(428);
    expect(sportback.price).toBe(710990);
    expect(sportback.power).toBe(428);
    expect(sq6.price).toBe(790990);
    expect(sq6.power).toBe(517);
  });

  it('BYD Yuan Plus AWD should match the official PBEV range and drivetrain of the current page', () => {
    // byd.com/br/car/yuan-plus (checked 2026-08-25): footnote "autonomia de até
    // 378 km conforme medição PBEV (Inmetro)"; DC 205 kW (20-80% em 20 min) and
    // optional 11 kW wallbox confirmed on the same page.
    const yuan = byModel('Yuan Plus AWD');
    expect(yuan.range).toBe(378);
    expect(yuan.power).toBe(449);
    expect(yuan.chargeDC).toBe(205);
    expect(yuan.chargeAC).toBe(11);
  });

  it('Mercedes-Benz EQB entry should reflect the current EQB 250+ nomenclature', () => {
    // imprensa.mercedes-benz.com.br EQB 250+ release + www2.mercedes-benz.com.br
    // (checked 2026-08-25): 190 cv, 70,5 kWh, up to 376 km (INMETRO), 11 kW AC /
    // 100 kW DC, suggested price R$ 399.900 - identical to the catalog entry.
    const eqb = byModel('EQB 250+');
    expect(eqb.price).toBe(399900);
    expect(eqb.range).toBe(376);
    expect(eqb.power).toBe(190);
    expect(eqb.battery).toBe(70.5);
    expect(eqb.chargeAC).toBe(11);
    expect(eqb.chargeDC).toBe(100);
  });

  it('Hyundai Ioniq 5 should use the officially published battery capacity and Signature table price', () => {
    // hyundai.com.br/veiculos/ioniq-5 + official digital catalog PDF (checked
    // 2026-08-25): lithium-ion battery 84 kWh, 325 cv, up to 374 km (INMETRO).
    // Price R$ 409.990 per the Signature version announced in the Hyundai press
    // conference (Salão do Automóvel 2025), converging across independent sources.
    const ioniq = byModel('Ioniq 5');
    expect(ioniq.battery).toBe(84);
    expect(ioniq.price).toBe(409990);
  });

  it('GAC Aion ES and Aion V Elite should match the official Brazilian specification pages', () => {
    // gacgroup.com/pt-br configuration pages + model landings (checked 2026-08-25):
    // AION ES: LFP 55,2 kWh, DC 68 kW, AC 6,6 kW, from R$ 170.990;
    // AION V Elite: LFP 75,3 kWh, DC 180 kW, AC 6,6 kW, landing "A partir de R$ 219.990".
    const es = byModel('Aion ES');
    expect(es.price).toBe(170990);
    expect(es.battery).toBe(55.2);
    expect(es.chargeDC).toBe(68);
    expect(es.chargeAC).toBe(6.6);
    const v = byModel('Aion V Elite');
    expect(v.price).toBe(219990);
    expect(v.battery).toBe(75.3);
    expect(v.chargeAC).toBe(6.6);
    expect(v.chargeDC).toBe(180);
  });

  it('GAC Hyptec HT should match the official current-line Elite entry point', () => {
    // gacgroup.com/pt-br hyptec-ht landing (checked 2026-08-25): "A partir de
    // R$ 314.990"; official configuration page: 250 kW (340 cv), LFP 83 kWh,
    // AC 6,6 kW / DC 280 kW, rear-wheel drive.
    const ht = byModel('Hyptec HT');
    expect(ht.price).toBe(314990);
    expect(ht.battery).toBe(83);
    expect(ht.chargeAC).toBe(6.6);
    expect(ht.chargeDC).toBe(280);
    expect(ht.power).toBe(340);
  });

  it('Geely EX5 should match the official table prices and specification sheet', () => {
    // geelybrasil.com.br release (jul/2025) + current official offers (checked
    // 2026-08-25): EX5 Pro R$ 205.800 and EX5 Max R$ 225.800 table prices; the
    // advertised R$ 195.800 for the Pro includes the promotional bonus.
    // Official spec sheet: LFP Short Blade 60,22 kWh, AC 11 kW / DC 100 kW.
    const pro = byModel('EX5 Pro');
    expect(pro.price).toBe(205800);
    expect(pro.battery).toBe(60.2);
    expect(pro.chargeDC).toBe(100);
    const max = byModel('EX5 Max');
    expect(max.price).toBe(225800);
    expect(max.battery).toBe(60.22);
    expect(max.chargeDC).toBe(100);
  });

  it('Geely EX2 versions should match the official specification sheet', () => {
    // Official Geely Brasil EX2 spec sheet and model page (checked 2026-08-25):
    // LFP 39,4 kWh in both versions, AC 6,6 kW / DC 70 kW, up to 289 km (INMETRO).
    const pro = byModel('EX2 Pro');
    expect(pro.battery).toBe(39.4);
    expect(pro.chargeAC).toBe(6.6);
    expect(pro.chargeDC).toBe(70);
    const max = byModel('EX2 Max');
    expect(max.battery).toBe(39.4);
    expect(max.chargeAC).toBe(6.6);
  });

  it('JAC E-JS1 and E-JS4 should match the official Brazilian model pages', () => {
    // jacmotors.com.br model pages (checked 2026-08-25): E-JS1 with LFP
    // 31,4 kWh battery, 62 cv, from R$ 119.900; E-JS4 with 147 kW (200 cv),
    // 55 kWh, R$ 254.900 and up to 307 km (INMETRO).
    const js1 = byModel('E-JS1');
    expect(js1.price).toBe(119900);
    expect(js1.battery).toBe(31.4);
    expect(js1.power).toBe(62);
    const js4 = byModel('E-JS4');
    expect(js4.price).toBe(254900);
    expect(js4.power).toBe(200);
    expect(js4.battery).toBe(55);
  });

  it('Kia EV5 Land and EV9 GT-Line should match the official Kia Brasil specification sheets', () => {
    // kia.com.br specification pages and official spec sheets (checked 2026-08-25):
    // EV5 Land R$ 389.990 with LFP Blade 88,16 kWh; EV9 GT-Line R$ 749.990 with
    // NCM 99,8 kWh and combined output of 283 kW (385 cv).
    const ev5 = byModel('EV5 Land');
    expect(ev5.price).toBe(389990);
    expect(ev5.battery).toBe(88.16);
    expect(ev5.power).toBe(217);
    const ev9 = byModel('EV9 GT-Line');
    expect(ev9.price).toBe(749990);
    expect(ev9.power).toBe(385);
    expect(ev9.battery).toBe(99.8);
    expect(ev9.range).toBe(434);
  });

  it('Lexus RZ 500e should carry the manufacturer battery and AC charging figures', () => {
    // Manufacturer data announced at the Brazilian launch (May/2026), converged
    // across specialist coverage of the official press material: lithium-ion
    // battery 77 kWh and 22 kW AC onboard charging; DC up to 150 kW.
    const rz = byModel('RZ 500e');
    expect(rz.price).toBe(499990);
    expect(rz.battery).toBe(77);
    expect(rz.chargeAC).toBe(22);
    expect(rz.chargeDC).toBe(150);
    expect(rz.power).toBe(381);
  });

  it('Renault entries should match the official Brazilian prices page', () => {
    // renault.com.br versions-and-prices pages (checked 2026-08-25): Megane
    // E-Tech from R$ 279.990; Kwid E-Tech actively offered from R$ 99.990.
    // PBEV table homologates the Kwid at 185 km (catalog carried 180).
    const megane = byModel('Megane E-Tech');
    expect(megane.price).toBe(279990);
    const kwid = byModel('Kwid E-Tech');
    expect(kwid.price).toBe(99990);
    expect(kwid.range).toBe(185);
    // Renault confirmed discontinuation (May/2026); marked 16/12/2026.
    expect(kwid.discontinued).toBe(true);
  });

  it('Peugeot e-2008 should carry the facelift powertrain of the sold version', () => {
    // Official Stellantis/Peugeot launch release (Oct/2024): new e-2008 with
    // 158 cv, battery increased from 50 to 54 kWh, up to 261 km PBEV (INMETRO).
    const e2008 = byModel('e-2008');
    expect(e2008.power).toBe(158);
    expect(e2008.battery).toBe(54);
    expect(e2008.range).toBe(261);
  });

  it('Audi Q8 e-tron should be flagged as discontinued after end of production', () => {
    // Global production of the Q8 e-tron family ended in Brussels in Feb/2025;
    // the Audi Brazil 2026 lineup releases no longer include the model.
    expect(byModel('Q8 e-tron').discontinued).toBe(true);
  });

  it('PBEV table 2026_14_AGOd alignment for consumption and range', () => {
    // Final PBEV lot (checked 2026-08-25 against the official Inmetro PDF,
    // SHA-256 confirmed): values extracted row by row and manually paired.
    const pbev: Array<[string, number | null, number]> = [
      // pacote B - consumption corrections
      ['Dolphin Mini GS', 0.41, 280],
      ['Dolphin GS', 0.42, 291],
      ['Ora 03 Skin BEV48', 0.52, 232],
      ['Ora 03 GT BEV63', 0.54, 295],
      ['MG4 Comfort', 0.5, 364],
      ['MG4 Luxury', 0.5, 364],
      ['X Premium', 0.55, 332],
      ['EX30 Plus', 0.55, 250],
      ['EX40 (XC40)', 0.55, 364],
      // pacote C - fills
      ['Dolphin Mini GL', 0.39, 224],
      ['Dolphin Special Edition', 0.49, 272],
      ['Yuan Plus AWD', 0.58, 378],
      ['EX2 Pro', 0.39, 289],
      ['B10 BEV', 0.55, 288],
      ['iEV330P', 0.75, 226],
      // pacote D - range corrections + fills
      ['iX xDrive40', 0.59, 327],
      ['Blazer EV RS', 0.63, 481],
      ['Q8 e-tron', 0.61, 424],
    ];
    for (const [model, mj, range] of pbev) {
      const car = byModel(model);
      expect(car.energyMJkm ?? null).toBe(mj);
      expect(car.range).toBe(range);
    }
    // pacote A - identical values now pinned as verified
    expect(byModel('Equinox EV').energyMJkm).toBeCloseTo(0.56, 5);
    expect(byModel('Cayenne EV').range).toBe(493);
    expect(byModel('Taycan 4S').energyMJkm).toBeCloseTo(0.69, 5);
    expect(byModel('Kwid E-Tech').energyMJkm).toBeCloseTo(0.44, 5);
    expect(byModel('Yuan Plus').energyMJkm).toBeCloseTo(0.56, 5);
    expect(byModel('Dolphin Plus').energyMJkm).toBeCloseTo(0.51, 5);
  });

  it('BYD corrections should match the official specification sheets (jul/2026)', () => {
    // Official BYD Brasil spec sheet PDFs "Revisado em: 09/07/2026", linked from
    // each model page on byd.com/br (checked 2026-08-25):
    // - Dolphin Mini GS: LFP Blade 38,88 kWh, AC 6,6 kW / DC 40 kW;
    // - Dolphin GS: AC 6,6 kW / DC 60 kW;
    // - Dolphin Plus: LFP Blade 60,48 kWh;
    // - Han: AC 6,6 kW / DC 120 kW;
    // - Seal AWD: LFP Blade 82,56 kWh, AC 6,6 kW / DC 150 kW;
    // - Tan: AC 11 kW / DC 170 kW;
    // - Yuan Pro: LFP Blade 45,12 kWh, AC 6,6 kW / DC 65 kW.
    const miniGs = byModel('Dolphin Mini GS');
    expect(miniGs.battery).toBe(38.88);
    expect(miniGs.chargeAC).toBe(6.6);
    expect(miniGs.chargeDC).toBe(40);
    expect(byModel('Dolphin GS').chargeAC).toBe(6.6);
    expect(byModel('Dolphin Plus').battery).toBe(60.48);
    const han = byModel('Han EV');
    expect(han.chargeAC).toBe(6.6);
    expect(han.chargeDC).toBe(120);
    const seal = byModel('Seal AWD');
    expect(seal.battery).toBe(82.56);
    expect(seal.chargeAC).toBe(6.6);
    expect(seal.chargeDC).toBe(150);
    expect(byModel('Tan EV').chargeDC).toBe(170);
    const yuanPro = byModel('Yuan Pro');
    expect(yuanPro.battery).toBe(45.12);
    expect(yuanPro.chargeAC).toBe(6.6);
    expect(yuanPro.chargeDC).toBe(65);
  });

  it('BYD identical specification-sheet values should stay pinned', () => {
    // Same official spec sheets (checked 2026-08-25): values below already matched
    // the catalog exactly and are now pinned against regressions.
    const gl = byModel('Dolphin Mini GL');
    expect(gl.range).toBe(224);
    expect(gl.battery).toBe(30.08);
    expect(gl.chargeAC).toBe(6.6);
    expect(gl.chargeDC).toBe(30);
    const gs = byModel('Dolphin GS');
    expect(gs.power).toBe(95);
    expect(gs.battery).toBe(44.9);
    expect(gs.chargeDC).toBe(60);
    const plus = byModel('Dolphin Plus');
    expect(plus.power).toBe(204);
    expect(plus.chargeAC).toBe(11);
    expect(plus.chargeDC).toBe(80);
    const se = byModel('Dolphin Special Edition');
    expect(se.range).toBe(272);
    expect(se.power).toBe(177);
    expect(se.battery).toBe(45.12);
    expect(se.chargeAC).toBe(6.6);
    expect(se.chargeDC).toBe(80);
    const han = byModel('Han EV');
    expect(han.power).toBe(517);
    expect(han.battery).toBe(85.4);
    expect(byModel('Seal AWD').power).toBe(531);
    const sealion = byModel('Sealion 7');
    expect(sealion.power).toBe(531);
    expect(sealion.battery).toBe(82.5);
    expect(sealion.chargeAC).toBe(11);
    expect(sealion.chargeDC).toBe(150);
    const tan = byModel('Tan EV');
    expect(tan.power).toBe(517);
    expect(tan.battery).toBe(108.8);
    expect(tan.chargeAC).toBe(11);
    expect(byModel('Yuan Pro').power).toBe(177);
  });

  it('MG Motor line should match the official specification sheets and table prices', () => {
    // Official MG Motor Brasil spec sheet PDFs linked from each model page and
    // /oferta MY 26/27 pages on mgmotoroficial.com.br (checked 2026-08-25):
    // - MG4 (Comfort/Luxury/XPower): AC 11 kW; Comfort DC 140 kW; nominal 64 kWh;
    // - MG4 Urban: AC 11 kW; DC 82 kW (43 kWh versions); nominal 42,8/53,9 kWh;
    // - MGS5: 205 cv, AC 7 kW / DC 150 kW, nominal 64 kWh;
    // - Cyberster: AC 11 kW / DC 150 kW;
    // - Table prices: MG4 Comfort R$ 184.600, MG4 Luxury R$ 199.800,
    //   MGS5 Comfort R$ 218.800, MGS5 Luxury R$ 238.800.
    const urban = byModel('MG4 Urban Comfort');
    expect(urban.battery).toBe(42.8);
    expect(urban.chargeAC).toBe(11);
    expect(urban.chargeDC).toBe(82);
    const urban54 = byModel('MG4 Urban Luxury 54kWh');
    expect(urban54.battery).toBe(53.9);
    expect(urban54.chargeAC).toBe(11);
    expect(urban54.chargeDC).toBe(87);
    const comfort = byModel('MG4 Comfort');
    expect(comfort.price).toBe(184600);
    expect(comfort.chargeAC).toBe(11);
    expect(comfort.chargeDC).toBe(140);
    const luxury = byModel('MG4 Luxury');
    expect(luxury.price).toBe(199800);
    expect(luxury.chargeAC).toBe(11);
    expect(luxury.chargeDC).toBe(140);
    expect(byModel('MG4 XPower').chargeAC).toBe(11);
    const s5c = byModel('MGS5 Comfort');
    expect(s5c.price).toBe(218800);
    expect(s5c.power).toBe(205);
    expect(s5c.chargeAC).toBe(7);
    expect(s5c.chargeDC).toBe(150);
    const s5l = byModel('MGS5 Luxury');
    expect(s5l.price).toBe(238800);
    expect(s5l.power).toBe(205);
    expect(s5l.chargeAC).toBe(7);
    expect(s5l.chargeDC).toBe(150);
    const cyberster = byModel('Cyberster');
    expect(cyberster.chargeAC).toBe(11);
    expect(cyberster.chargeDC).toBe(150);
  });

  it('MG Motor identical specification-sheet values should stay pinned', () => {
    // Same official spec sheets (checked 2026-08-25): values below already matched
    // the catalog exactly and are now pinned against regressions.
    const comfort = byModel('MG4 Comfort');
    expect(comfort.range).toBe(364);
    expect(comfort.power).toBe(190);
    expect(comfort.battery).toBe(64);
    const luxury = byModel('MG4 Luxury');
    expect(luxury.range).toBe(364);
    expect(luxury.power).toBe(190);
    expect(luxury.battery).toBe(64);
    const xpower = byModel('MG4 XPower');
    expect(xpower.range).toBe(279);
    expect(xpower.power).toBe(435);
    expect(xpower.battery).toBe(64);
    expect(xpower.chargeDC).toBe(140);
    const urban = byModel('MG4 Urban Comfort');
    expect(urban.range).toBe(299);
    expect(urban.power).toBe(150);
    const urbanL = byModel('MG4 Urban Luxury');
    expect(urbanL.range).toBe(299);
    expect(urbanL.power).toBe(150);
    expect(byModel('MG4 Urban Luxury 54kWh').range).toBe(358);
    expect(byModel('MG4 Urban Luxury 54kWh').power).toBe(160);
    const s5 = byModel('MGS5 Comfort');
    expect(s5.range).toBe(351);
    expect(s5.battery).toBe(64);
    expect(byModel('MGS5 Luxury').range).toBe(351);
    expect(byModel('MGS5 Luxury').battery).toBe(64);
    const cyberster = byModel('Cyberster');
    expect(cyberster.range).toBe(342);
    expect(cyberster.power).toBe(510);
    expect(cyberster.battery).toBe(77);
  });

  it('Mini electric line should match the official Brazilian sources', () => {
    // mini.com.br official pages, MINI Brasil price list (aug/2026) and BMW Group
    // Brazil press releases (checked 2026-08-25):
    // - Cooper E: PBEV range 239 km / 0.46 MJ/km per the current Inmetro table and
    //   the official performance page; table price R$ 264.990;
    // - JCW E: 0.48 MJ/km per the Inmetro row "MINI JCW-E 3P"; table price R$ 349.990;
    // - Aceman SE: table price R$ 325.990;
    // - Countryman SE ALL4: battery 66.45 kWh gross per the official launch release,
    //   current model page price R$ 409.990.
    const cooper = byModel('Cooper E');
    expect(cooper.range).toBe(239);
    expect(cooper.energyMJkm).toBeCloseTo(0.46, 5);
    expect(cooper.price).toBe(264990);
    const jcw = byModel('JCW-E');
    expect(jcw.energyMJkm).toBeCloseTo(0.48, 5);
    expect(jcw.price).toBe(349990);
    expect(byModel('Aceman SE').price).toBe(325990);
    const countryman = byModel('Countryman SE');
    expect(countryman.battery).toBe(66.45);
    expect(countryman.price).toBe(409990);
  });

  it('Mini identical official values should stay pinned', () => {
    // Same official sources (checked 2026-08-25): values below already matched
    // the catalog exactly and are now pinned against regressions.
    const cooper = byModel('Cooper E');
    expect(cooper.power).toBe(184);
    expect(cooper.battery).toBe(40.7);
    expect(cooper.chargeAC).toBe(11);
    const jcw = byModel('JCW-E');
    expect(jcw.power).toBe(258);
    expect(jcw.battery).toBe(54.2);
    expect(jcw.chargeAC).toBe(11);
    expect(jcw.range).toBe(306);
    const aceman = byModel('Aceman SE');
    expect(aceman.power).toBe(218);
    expect(aceman.battery).toBe(54.2);
    expect(aceman.range).toBe(270);
    const countryman = byModel('Countryman SE');
    expect(countryman.power).toBe(306);
    expect(countryman.range).toBe(320);
    expect(countryman.chargeDC).toBe(130);
  });

  it('GWM, Porsche and Neta corrections should match official Brazilian sources', () => {
    // gwmmotors.com.br model page and commercial conditions (checked 2026-08-25):
    // ORA 5 single version currently R$ 163.990; ORA 03 Skin BEV48 and GT BEV63
    // removed from the official site menu (redirect/404).
    expect(byModel('Ora 5 BEV58').price).toBe(163990);
    // porsche.com/brazil model pages, configurator and newsroom (checked 2026-08-25):
    // - Cayenne Electric: 442 cv Overboost, 113 kWh gross battery, DC up to 390 kW;
    // - Macan 4: PBEV row MACAN E4 = 443 km / 0.60 MJ/km, from R$ 690.000;
    // - Taycan 4S Cross Turismo MY2027: R$ 1.080.000.
    const cayenne = byModel('Cayenne EV');
    expect(cayenne.power).toBe(442);
    expect(cayenne.battery).toBe(113);
    expect(cayenne.chargeDC).toBe(390);
    const macan = byModel('Macan EV');
    expect(macan.energyMJkm).toBeCloseTo(0.6, 5);
    expect(macan.price).toBe(690000);
    expect(byModel('Taycan 4S').price).toBe(1080000);
    // netaauto.com.br official page/post: NETA X 500 carries the CATL LFP 64.1 kWh pack.
    expect(byModel('Neta X 500').battery).toBe(64.1);
    // Official GWM site triage: both ORA 03 variants below left the current lineup.
    expect(byModel('Ora 03 Skin BEV48').discontinued).toBe(true);
    expect(byModel('Ora 03 GT BEV63').discontinued).toBe(true);
  });

  it('GWM, Porsche, Zeekr and Neta identical official values should stay pinned', () => {
    // Same official sources (checked 2026-08-25): values below already matched
    // the catalog exactly and are now pinned against regressions.
    const skin48 = byModel('Ora 03 Skin BEV48');
    expect(skin48.power).toBe(171);
    expect(skin48.battery).toBe(48);
    expect(skin48.chargeAC).toBe(11);
    expect(skin48.chargeDC).toBe(64);
    const gt = byModel('Ora 03 GT BEV63');
    expect(gt.power).toBe(171);
    expect(gt.battery).toBe(63);
    expect(gt.chargeAC).toBe(11);
    expect(gt.chargeDC).toBe(67);
    const skin58 = byModel('Ora 03 Skin BEV58');
    expect(skin58.price).toBe(169000);
    expect(skin58.power).toBe(171);
    expect(skin58.battery).toBe(58);
    const ora5 = byModel('Ora 5 BEV58');
    expect(ora5.power).toBe(204);
    expect(ora5.battery).toBe(58.3);
    const cayenne = byModel('Cayenne EV');
    expect(cayenne.price).toBe(900000);
    expect(cayenne.range).toBe(493);
    const macan = byModel('Macan EV');
    expect(macan.power).toBe(408);
    expect(macan.battery).toBe(100);
    expect(macan.range).toBe(443);
    const taycan = byModel('Taycan 4S');
    expect(taycan.power).toBe(598);
    expect(taycan.battery).toBe(105);
    expect(taycan.chargeAC).toBe(11);
    expect(taycan.chargeDC).toBe(320);
    const zeekr001 = byModel('001 Premium');
    expect(zeekr001.power).toBe(544);
    expect(zeekr001.battery).toBe(100);
    expect(zeekr001.range).toBe(426);
    const zeekr7x = byModel('7X Flagship');
    expect(zeekr7x.power).toBe(646);
    expect(zeekr7x.battery).toBe(100);
    expect(zeekr7x.range).toBe(423);
    const zeekrX = byModel('X Premium');
    expect(zeekrX.power).toBe(272);
    expect(zeekrX.battery).toBe(66);
    expect(zeekrX.range).toBe(332);
    expect(byModel('Aya Luxury').power).toBe(95);
    expect(byModel('Neta X 500').power).toBe(163);
  });

  it('Lote A corrections should match official Brazilian sources', () => {
    // vw.com.br official ID.Buzz page (checked 2026-08-26): "Bateria com 77 kWh
    // (82 kWh brutos), suficiente para uma autonomia de 337 Km (INMETRO)".
    expect(byModel('ID.Buzz').range).toBe(337);
    // ford.com.br E-Transit pages: "E-Motor 198 kW com 269cv" and wallbox
    // charging of 11.5 kW (catalog had misread kW as cv).
    const etransit = byModel('e-Transit');
    expect(etransit.power).toBe(269);
    expect(etransit.chargeAC).toBe(11.5);
    // omodajaecoo.com.br official spec sheet (rev. 07/05/2025): LFP 61,1 kWh.
    expect(byModel('Omoda E5').battery).toBe(61.1);
    // avatr.caoachangan.com.br official page: combined output 578 cv.
    expect(byModel('Avatr 11').power).toBe(578);
    // caochery.com.br lineup (checked 2026-08-26): iCar removed; sales
    // suspended since March/2026.
    expect(byModel('iCar EQ').discontinued).toBe(true);
  });

  it('Lote A identical official values should stay pinned', () => {
    // Same official sources (checked 2026-08-26).
    const buzz = byModel('ID.Buzz');
    expect(buzz.power).toBe(204);
    expect(buzz.battery).toBe(77);
    const machE = byModel('Mustang Mach-E');
    // Official Ford BR spec sheet: GT Performance AWD Extended Range.
    expect(machE.range).toBe(379);
    expect(machE.power).toBe(487);
    expect(machE.battery).toBe(91);
    expect(machE.chargeAC).toBe(11);
    expect(machE.chargeDC).toBe(150);
    const etransit = byModel('e-Transit');
    expect(etransit.battery).toBe(68);
    expect(etransit.chargeDC).toBe(115);
    expect(etransit.range).toBe(203);
    const omoda = byModel('Omoda E5');
    expect(omoda.price).toBe(209990);
    expect(omoda.power).toBe(204);
    expect(omoda.range).toBe(345);
    const evitara = byModel('e-Vitara');
    expect(evitara.price).toBe(269990);
    expect(evitara.power).toBe(184);
    expect(evitara.range).toBe(293);
    const avatr = byModel('Avatr 11');
    expect(avatr.price).toBe(599990);
    expect(avatr.range).toBe(497);
    expect(avatr.battery).toBe(116);
  });

  it('Lote B corrections should match official Brazilian sources', () => {
    // Tabela PBEV 2026_14_AGOd rows: E-JUMPY CARGO = 0.75 MJ/km / 258 km;
    // EVIEW GRAND77 = 1.00 MJ/km / 187 km (the version actually sold today).
    const jumpy = byModel('e-Jumpy');
    expect(jumpy.range).toBe(258);
    expect(jumpy.energyMJkm).toBeCloseTo(0.75, 5);
    // Stellantis official C10 spec sheet: AC 11 kW / DC 84 kW.
    expect(byModel('C10 BEV').chargeDC).toBe(84);
    // farizontimber.com.br official site and spec sheets.
    expect(byModel('SuperVan SV').battery).toBe(82.33);
    const v6e = byModel('V6E');
    expect(v6e.battery).toBe(41.86);
    expect(v6e.chargeAC).toBe(6.6);
    expect(v6e.chargeDC).toBe(41);
    // fotondobrasil.com.br official offers (aug/2026) and spec sheets Ed4 07/2026
    // / Ed3 03/2026.
    const eview = byModel('eView Grand');
    expect(eview.range).toBe(187);
    expect(eview.energyMJkm).toBeCloseTo(1.0, 5);
    expect(eview.price).toBe(329900);
    expect(eview.chargeAC).toBe(6.6);
    expect(eview.chargeDC).toBe(77);
    const ewonder = byModel('eWonder');
    expect(ewonder.chargeAC).toBe(6.6);
    expect(ewonder.chargeDC).toBe(41.8);
    // fiat.com.br lineup: e-Scudo reduced to an "avise-me" page; removed from the
    // current PBEV table.
    expect(byModel('e-Scudo').discontinued).toBe(true);
  });

  it('Lote B identical official values should stay pinned', () => {
    // Same official sources (checked 2026-08-26).
    const jumpy = byModel('e-Jumpy');
    expect(jumpy.power).toBe(136);
    expect(jumpy.battery).toBe(75);
    expect(jumpy.chargeAC).toBe(11);
    expect(jumpy.chargeDC).toBe(100);
    const b10 = byModel('B10 BEV');
    expect(b10.price).toBe(182990);
    expect(b10.power).toBe(218);
    expect(b10.battery).toBe(56.2);
    expect(b10.range).toBe(288);
    const c10 = byModel('C10 BEV');
    expect(c10.price).toBe(204990);
    expect(c10.power).toBe(218);
    expect(c10.battery).toBe(69.9);
    expect(c10.range).toBe(338);
    const sv = byModel('SuperVan SV');
    expect(sv.price).toBe(425000);
    expect(sv.power).toBe(231);
    expect(sv.range).toBe(239);
    const v6e = byModel('V6E');
    expect(v6e.price).toBe(260000);
    expect(v6e.power).toBe(136);
    expect(v6e.range).toBe(156);
    const eview = byModel('eView Grand');
    expect(eview.power).toBe(184);
    expect(eview.battery).toBe(77.28);
    const ewonder = byModel('eWonder');
    expect(ewonder.price).toBe(235900);
    expect(ewonder.power).toBe(102);
    expect(ewonder.battery).toBe(41.86);
    expect(ewonder.range).toBe(189);
  });

  it('Geely EX5 EM-i should match geelybrasil.com.br and PBEV table (jan/2026)', () => {
    // geelybrasil.com.br release/model page + PBEV jan/2026 rows:
    // MAX/PRO 65 km/0,55 MJ/14,6 cidade; ULTRA 112 km/0,59 MJ/14,8 cidade.
    // Tabela prices 199990/219990/244990 (promo 189990/209990/234990 até 30/09).
    const pro = byModel('EX5 EM-i Pro');
    expect(pro.powertrain).toBe('PHEV');
    expect(pro.price).toBe(199990);
    expect(pro.range).toBe(65);
    expect(pro.energyMJkm).toBeCloseTo(0.55, 5);
    expect(pro.fuelConsumptionKml).toBe(14.6);
    expect(pro.chargeDC).toBe(30);
    const max = byModel('EX5 EM-i Max');
    expect(max.price).toBe(219990);
    expect(max.range).toBe(65);
    expect(max.energyMJkm).toBeCloseTo(0.55, 5);
    const ultra = byModel('EX5 EM-i Ultra');
    expect(ultra.price).toBe(244990);
    expect(ultra.range).toBe(112);
    expect(ultra.energyMJkm).toBeCloseTo(0.59, 5);
    expect(ultra.fuelConsumptionKml).toBe(14.8);
    expect(ultra.chargeDC).toBe(60);
  });

  it('Lote D coverage gaps should match official BR sources and PBEV jan/2026', () => {
    // GAC spec table + PBEV: GS4 14,1/1,64 MJ/A nos dois; preços dealer oficial.
    const gs4p = byModel('GS4 Premium');
    expect(gs4p.powertrain).toBe('HEV');
    expect(gs4p.price).toBe(191990);
    expect(gs4p.fuelConsumptionKml).toBe(14.1);
    expect(gs4p.energyMJkm).toBeCloseTo(1.64, 5);
    expect(byModel('GS4 Elite').price).toBe(209990);
    // Honda press + PBEV: Accord 17,5/1,26/B.
    const accord = byModel('Accord Advanced Hybrid');
    expect(accord.price).toBe(333000);
    expect(accord.fuelConsumptionKml).toBe(17.5);
    expect(accord.energyMJkm).toBeCloseTo(1.26, 5);
    // Toyota Comunica + PBEV flex: Yaris 17,9 gas/13,2 etanol/1,23/A.
    const yxre = byModel('Yaris Cross XRE Hybrid');
    expect(yxre.price).toBe(172390);
    expect(yxre.fuelConsumptionKml).toBe(17.9);
    expect(yxre.fuelConsumptionKmlEthanol).toBe(13.2);
    expect(yxre.energyMJkm).toBeCloseTo(1.23, 5);
    expect(byModel('Yaris Cross XRX Hybrid').price).toBe(189990);
    // Kia oficial + PBEV: Niro 18,3/1,21/A; Carnival 11,9/1,95/D.
    const nexo = byModel('Niro EX');
    expect(nexo.price).toBe(194990);
    expect(nexo.fuelConsumptionKml).toBe(18.3);
    expect(nexo.energyMJkm).toBeCloseTo(1.21, 5);
    expect(byModel('Niro SX Prestige').price).toBe(219990);
    const carnaval = byModel('Carnival EX');
    expect(carnaval.price).toBe(684990);
    expect(carnaval.fuelConsumptionKml).toBe(11.9);
    expect(carnaval.energyMJkm).toBeCloseTo(1.95, 5);
    // BMW oficial + PBEV: 530e 70 km/0,76/10,9; X5 76 km/0,88/9,2.
    const s530 = byModel('530e M Sport');
    expect(s530.price).toBe(643950);
    expect(s530.range).toBe(70);
    expect(s530.energyMJkm).toBeCloseTo(0.76, 5);
    expect(s530.fuelConsumptionKml).toBe(10.9);
    const x5 = byModel('X5 xDrive50e');
    expect(x5.price).toBe(864950);
    expect(x5.range).toBe(76);
    expect(x5.energyMJkm).toBeCloseTo(0.88, 5);
    // JLR oficial + PBEV: Velar 40 km/0,92/8,3; RR 71 km/1,12/7,5.
    const velar = byModel('Velar P400e');
    expect(velar.price).toBe(773069);
    expect(velar.range).toBe(40);
    expect(velar.energyMJkm).toBeCloseTo(0.92, 5);
    const rr = byModel('Range Rover P550e');
    expect(rr.price).toBe(1773950);
    expect(rr.range).toBe(71);
    expect(rr.energyMJkm).toBeCloseTo(1.12, 5);
    // BEVs: Cooper SE 312 km/0,48/A; F3E 314 km WLTP sem PBEV.
    const cse = byModel('Cooper SE');
    expect(cse.price).toBe(295000);
    expect(cse.range).toBe(312);
    expect(cse.energyMJkm).toBeCloseTo(0.48, 5);
    const f3e = byModel('F3E');
    expect(f3e.powertrain).toBe('BEV');
    expect(f3e.price).toBe(240000);
    expect(f3e.range).toBe(251); // PBEV dez/2026 (antes: 314 km WLTP)
  });

  it('Lote B hybrids should match official Brazilian sources (set/2026)', () => {
    // omodajaecoo.com.br official news: Omoda 5 SHS-H Luxury from R$ 159.990,
    // Prestige R$ 184.990; HEV 224 cv / 30,1 kgfm, battery 1,83 kWh.
    // Inmetro city 15,1 km/l (PBEV label cited by press).
    const o5l = byModel('Omoda 5 SHS-H Luxury');
    expect(o5l.powertrain).toBe('HEV');
    expect(o5l.price).toBe(159990);
    expect(o5l.power).toBe(224);
    expect(o5l.fuelConsumptionKml).toBe(15.1);
    const o5p = byModel('Omoda 5 SHS-H Prestige');
    expect(o5p.price).toBe(184990);
    expect(o5p.power).toBe(224);
    // Ford dealer network (ford.com.br blocks bots): Maverick Lariat Hybrid
    // AWD R$ 239.900, 194 cv, 15,4 km/l cidade (PBEV via press).
    const mav = byModel('Maverick Hybrid Lariat');
    expect(mav.powertrain).toBe('HEV');
    expect(mav.price).toBe(239900);
    expect(mav.power).toBe(194);
    expect(mav.fuelConsumptionKml).toBe(15.4);
    expect(mav.traction).toBe('AWD');
    // volvocars.com/br official pages: XC60 T8 Plus R$ 459.950 (48 km,
    // 18,8 kWh, 462 cv); XC90 T8 Plus R$ 679.950 (47 km). Sustain km/L
    // and combined totals via market fichas (flagged in DEVLOG).
    const xc60 = byModel('XC60 T8 Plus');
    expect(xc60.powertrain).toBe('PHEV');
    expect(xc60.price).toBe(459950);
    expect(xc60.range).toBe(48);
    expect(xc60.power).toBe(462);
    expect(xc60.battery).toBe(18.8);
    const xc90 = byModel('XC90 T8 Plus');
    expect(xc90.powertrain).toBe('PHEV');
    expect(xc90.price).toBe(679950);
    expect(xc90.range).toBe(47);
    expect(xc90.power).toBe(462);
    expect(xc90.battery).toBe(18.8);
  });

  it('Lote C hybrids should match official Brazilian sources (set/2026)', () => {
    // PBEV table (parsed jan/2026 rev01 PDF): 330e 9,2 km/l (20,6 é km/l equivalente) / 0,92 MJ/km /
    // 61 km; NX450h+ 14,5 / 0,61 / 56 km; RX500h 10,8; UX 17,3; NX350h 15,7;
    // Outlander 11,6 / 0,77 / 58 km; Cayenne PHEV 3.0 7,7 / 1,04 / 52 km;
    // RR Sport PHEV 7,5 / 1,12 / 71 km. Prices from official brand pages.
    const bmw330e = byModel('330e M Sport');
    expect(bmw330e.powertrain).toBe('PHEV');
    expect(bmw330e.price).toBe(465950);
    expect(bmw330e.range).toBe(61);
    expect(bmw330e.energyMJkm).toBeCloseTo(0.92, 5);
    expect(bmw330e.fuelConsumptionKml).toBe(9.2);
    expect(byModel('UX 300h').fuelConsumptionKml).toBe(17.3);
    expect(byModel('NX 350h Dynamic').fuelConsumptionKml).toBe(15.7);
    expect(byModel('RX 500h F-Sport').fuelConsumptionKml).toBe(10.8);
    const nx450 = byModel('NX 450h+');
    expect(nx450.range).toBe(56);
    expect(nx450.energyMJkm).toBeCloseTo(0.61, 5);
    const rx450 = byModel('RX 450h+');
    expect(rx450.range).toBe(54); // PBEV dez/2026
    expect(rx450.fuelConsumptionKml).toBe(14.1); // PBEV dez/2026
    const cayenne = byModel('Cayenne E-Hybrid');
    expect(cayenne.range).toBe(52);
    expect(cayenne.energyMJkm).toBeCloseTo(1.04, 5);
    expect(cayenne.fuelConsumptionKml).toBe(7.7);
    const rr = byModel('Range Rover Sport P550e');
    expect(rr.range).toBe(71);
    expect(rr.energyMJkm).toBeCloseTo(1.12, 5);
    expect(rr.fuelConsumptionKml).toBe(7.5);
    const outlander = byModel('Outlander HPE-S PHEV');
    expect(outlander.energyMJkm).toBeCloseTo(0.77, 5);
  });

  it('Jetour S06, T1 and T2 should match official jetourbr.com and PBEV table', () => {
    // jetourbr.com model pages + PBEV table parsed locally: S06 70 km/0,62 MJ;
    // T1 88 km/0,66 MJ; T2 75 km/0,80 MJ; T2 4x4 106 km/0,84 MJ;
    // sustain 14,0/13,6/11,4/10,5 km/l cidade.
    const s06a = byModel('S06 Advance');
    expect(s06a.powertrain).toBe('PHEV');
    expect(s06a.price).toBe(199990);
    expect(s06a.range).toBe(70);
    expect(s06a.energyMJkm).toBeCloseTo(0.62, 5);
    expect(s06a.fuelConsumptionKml).toBe(14.0);
    expect(byModel('S06 Premium').price).toBe(229900);
    const t1a = byModel('T1 Advance');
    expect(t1a.range).toBe(88);
    expect(t1a.energyMJkm).toBeCloseTo(0.66, 5);
    expect(t1a.fuelConsumptionKml).toBe(13.6);
    expect(byModel('T1 Premium').price).toBe(264900);
    const t2a = byModel('T2 Advance');
    expect(t2a.range).toBe(75);
    expect(t2a.energyMJkm).toBeCloseTo(0.80, 5);
    expect(t2a.fuelConsumptionKml).toBe(11.4);
    expect(t2a.power).toBe(320);
    expect(t2a.chargeAC).toBe(7);
    expect(t2a.chargeDC).toBe(40);
    expect(byModel('T2 Premium').price).toBe(299900);
    const t24 = byModel('T2 4x4');
    expect(t24.powertrain).toBe('PHEV');
    expect(t24.price).toBe(349900);
    expect(t24.range).toBe(106);
    expect(t24.energyMJkm).toBeCloseTo(0.84, 5);
    expect(t24.fuelConsumptionKml).toBe(10.5);
    expect(t24.traction).toBe('AWD');
  });

  it('Jetour S08 Premium should match official jetourbr.com page and spec sheet', () => {
    // jetourbr.com/carro/s08/ (checked 2026-10-13): S08 Premium R$ 259.900,
    // PHEV 1.5 turbo + elétrico, 339 cv / 52 kgfm, LFP 18,4 kWh, 1.200 km
    // combinados, 4810x1930x1705 mm, wb 2820, vão livre 180 mm.
    // Ficha https://jetourbr.com/ficha-tecnica/s08.pdf: 11,5 km/l gasolina
    // (PBEV), 28,7 km/l-e elétrico, PBE A, AC 6,6 kW / DC 40 kW, garantia
    // 7 anos (bateria 8), peso 1998 kg, porta-malas 70–658 L (máx 1.708 L).
    // Electric-only 62 km is Inmetro-homologated per launch-day specialist
    // press (ficha lists combined range only); confirm on next PBEV table.
    const s08 = byModel('S08 Premium');
    expect(s08.powertrain).toBe('PHEV');
    expect(s08.price).toBe(259900);
    expect(s08.range).toBe(62);
    expect(s08.electricRangeKm).toBe(62);
    expect(s08.combinedRangeKm).toBe(1200);
    expect(s08.power).toBe(339);
    expect(s08.torque).toBe(52);
    expect(s08.traction).toBe('FWD');
    expect(s08.battery).toBe(18.4);
    expect(s08.fuelConsumptionKml).toBe(11.5);
    expect(s08.pbeRating).toBe('A');
    expect(s08.chargeAC).toBe(6.6);
    expect(s08.chargeDC).toBe(40);
    expect(s08.lengthMm).toBe(4810);
    expect(s08.wheelbaseMm).toBe(2820);
    expect(s08.groundClearanceMm).toBe(180);
    expect(s08.weightKg).toBe(1998);
    expect(s08.trunkLiters).toBe(658);
  });

  it('MG IM6 Signature/Performance should match MG Motor Brasil ficha (out/2026)', () => {
    // Ficha MG Motor Brasil à imprensa (out/2026, via motor1.uol.com.br 16/10 e
    // uol.com.br/carros 20/10): IM6 estreia a divisão IM no Brasil.
    // Signature: LFP 75 kWh 400 V, RWD 295 cv / 45,9 kgfm, 348 km Inmetro
    // (450 WLTP), 6,4 s, 210 km/h. Performance Signature: NMC 100 kWh 800 V,
    // AWD 752 cv / 81,7 kgfm, 400 km Inmetro (505 WLTP), 3,5 s, 239 km/h,
    // pneumática + aro 21. Comuns: 4904x1988x1669 mm, wb 2950, 665 L (+32 L
    // frunk), eixo traseiro esterçante 12°, tela 26,3" + 10,5", 20 alto-falantes,
    // 7 airbags, 5* Euro NCAP, DC 10-80% em 18 min (Performance).
    // DC 153 kW (Signature) e 396 kW (Performance): mgmotor.com.au/vehicles/im6
    // (checked 2026-10-22; potência DC não divulgada no Brasil). Peso, vão livre
    // e AC ainda não divulgados.
    // Preços confirmados em mgmotoroficial.com.br/oferta/im6 em 23/10/2026.
    const sig = byModel('IM6 Signature');
    expect(sig.powertrain).toBeUndefined(); // BEV
    expect(sig.price).toBe(368990);
    expect(sig.range).toBe(348);
    expect(sig.power).toBe(295);
    expect(sig.torque).toBe(45.9);
    expect(sig.traction).toBe('RWD');
    expect(sig.battery).toBe(75);
    expect(sig.pbeRating).toBe('A');
    expect(sig.chargeDC).toBe(153);
    expect(sig.lengthMm).toBe(4904);
    expect(sig.widthMm).toBe(1988);
    expect(sig.heightMm).toBe(1669);
    expect(sig.wheelbaseMm).toBe(2950);
    expect(sig.trunkLiters).toBe(665);

    const perf = byModel('IM6 Performance Signature');
    expect(perf.powertrain).toBeUndefined(); // BEV
    expect(perf.price).toBe(439990);
    expect(perf.range).toBe(400);
    expect(perf.power).toBe(752);
    expect(perf.torque).toBe(81.7);
    expect(perf.traction).toBe('AWD');
    expect(perf.battery).toBe(100);
    expect(perf.pbeRating).toBe('A');
    expect(perf.chargeDC).toBe(396);
    expect(perf.lengthMm).toBe(4904);
    expect(perf.trunkLiters).toBe(665);
    expect(perf.img).toBe('/car-images/mg-im6-performance.webp');
    expect(sig.img).toBe('/car-images/mg-im6.jpg');
    expect(perf.img).not.toBe(sig.img);
  });

  it('CAOA Changan CS55 PHEV should match launch pricing and maker-briefed specs (set/2026)', () => {
    // caoachangan.com.br/novos/cs55-phev (checked 2026-09-26): Ultra-Hybrid PHEV
    // Flex from R$ 189.990 (launch promo, solid black; +R$ 2.000 other colors),
    // 286 cv, 525 L trunk (1.415 L folded), reserves-only, stores from Oct/2026.
    // Motor1 17/09/2026 maker briefing: LFP 18.4 kWh, 76 km PBEV electric range,
    // 47 kgfm combined, AC 6.6 kW / DC 43 kW, 1,200 km combined.
    // Revista Carro 16/09/2026: 1,676 kg curb weight.
    // Sustentação PBEV dez/2026: 15,3 gasolina / 11,9 etanol (cidade).
    const cs55 = byModel('CS55 PHEV');
    expect(cs55.powertrain).toBe('PHEV');
    expect(cs55.price).toBe(189990);
    expect(cs55.range).toBe(76);
    expect(cs55.electricRangeKm).toBe(76);
    expect(cs55.combinedRangeKm).toBe(1200);
    expect(cs55.power).toBe(286);
    expect(cs55.torque).toBe(47);
    expect(cs55.battery).toBe(18.4);
    expect(cs55.chargeAC).toBe(6.6);
    expect(cs55.chargeDC).toBe(43);
    expect(cs55.lengthMm).toBe(4550);
    expect(cs55.trunkLiters).toBe(525);
    expect(cs55.weightKg).toBe(1676);
    expect(cs55.fuelConsumptionKml).toBeCloseTo(15.3, 5);
    expect(cs55.fuelConsumptionKmlEthanol).toBeCloseTo(11.9, 5);
  });

  it('traction should match the official drivetrain of the sold versions', () => {
    // hyundai.com.br official catalog (checked 2026-08-25): Ioniq 5 Signature
    // AWD HTRAC, dual motor, 325 cv combined.
    expect(byModel('Ioniq 5').traction).toBe('AWD');
    // geelybrasil.com.br EX2 page and spec sheet (checked 2026-08-25): rear
    // electric motor, rear-wheel drive - "o único do segmento com tração traseira".
    expect(byModel('EX2 Pro').traction).toBe('RWD');
    expect(byModel('EX2 Max').traction).toBe('RWD');
  });
});
