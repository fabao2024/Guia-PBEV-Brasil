import { CAR_DB, isCarNew } from '../constants';
import { ANNOUNCED_CARS } from '../constants/announcedVehicles';
import { PRICE_HISTORY } from '../constants/priceHistory';
import { findCarBySlug, getCarUrl, toSlug } from '../utils/slug';

describe('novas versões brasileiras GWM', () => {
  it('identifica a versão de 204 cv como Ora 5 BEV58 sem perder histórico ou URL', () => {
    const car = CAR_DB.find(car => car.model === 'Ora 5 BEV58');
    expect(car).toMatchObject({
      brand: 'GWM', power: 204, battery: 58.3, price: 163990, range: 349,
    });
    expect(CAR_DB.some(car => car.model === 'Ora 5')).toBe(false);
    expect(isCarNew(car!)).toBe(true);
    expect(PRICE_HISTORY['Ora 5 BEV58']).toEqual([
      { date: '2026-06', price: 159000 },
      { date: '2026-08', price: 163990 },
    ]);
    expect(toSlug('GWM', 'Ora 5 BEV58')).toBe('gwm-ora-5');
    expect(getCarUrl(car!)).toBe('/carro/gwm-ora-5');
    expect(findCarBySlug('gwm-ora-5', CAR_DB)).toBe(car);
    expect(toSlug('GWM', 'Ora 5 BEV45')).toBe('gwm-ora-5-bev45');
  });

  it('cadastra Tank 400 com dados da ficha brasileira, sem confundir WLTP e Inmetro', () => {
    const car = CAR_DB.find(car => car.model === 'Tank 400 Hi4-T');
    expect(car).toMatchObject({
      brand: 'GWM', price: 389000, powertrain: 'PHEV', fuelType2: 'flex',
      range: 71, electricRangeKm: 71, combinedRangeKm: 568,
      power: 394, powerBasis: 'combined', torque: 76.4, battery: 37.1, traction: 'AWD',
      fuelConsumptionKml: 7.1, fuelConsumptionKmlEthanol: 4.8,
      chargeAC: 6.6, chargeDC: 50, lengthMm: 4964, widthMm: 1970,
      heightMm: 1905, wheelbaseMm: 2850, weightKg: 2780, trunkLiters: 789,
      img: '/car-images/gwm-tank-400.jpg',
    });
    expect(isCarNew(car!)).toBe(true);
    expect(car?.features?.join(' ')).toMatch(/568 km.*estimada/);
    expect(car?.energyMJkm).toBe(1.23); // Tabela PBEV dez/2026
    expect(car?.taxProfile?.electricMotorKw).toBeUndefined();
    expect(car?.taxProfile?.voltageV).toBeUndefined();
    expect(car?.taxProfile?.regenerativeBraking).toBe(true);
  });

  it('promove ORA 5 BEV45 ao catálogo com preço e autonomia Inmetro do início das vendas', () => {
    const car = CAR_DB.find(car => car.model === 'Ora 5 BEV45');
    expect(car).toMatchObject({
      brand: 'GWM', price: 149990, range: 293, powertrain: 'BEV',
      power: 177, torque: 26.5, battery: 45.3, traction: 'FWD',
      lengthMm: 4471, widthMm: 1833, heightMm: 1641, wheelbaseMm: 2720,
      groundClearanceMm: 175, weightKg: 1556, trunkLiters: 362,
      img: '/car-images/gwm-ora-5-bev45.png',
    });
    expect(isCarNew(car!)).toBe(true);
    expect(ANNOUNCED_CARS.some(car => car.model === 'Ora 5 BEV45')).toBe(false);
    expect(car?.features?.join(' ')).toMatch(/293 km.*Inmetro/);
    expect(car?.features?.join(' ')).toMatch(/07\/12\/2026/);
    expect(car?.features?.join(' ')).not.toMatch(/janeiro de 2027|autonomia.*não divulgada/i);
  });

  it('não copia recarga, consumo, garantias ou equipamentos do BEV58 para o BEV45', () => {
    const car = CAR_DB.find(car => car.model === 'Ora 5 BEV45');
    expect(car).toBeDefined();
    expect(car?.chargeAC).toBeUndefined();
    expect(car?.chargeDC).toBeUndefined();
    expect(car?.pbeRating).toBeUndefined();
    expect(car?.energyMJkm).toBeUndefined();
    expect(car?.warrantyYears).toBeUndefined();
    expect(car?.warrantyBatteryYears).toBeUndefined();
    expect(car?.features?.join(' ')).not.toMatch(/teto solar|ventilação|120 kW|80 kW/i);
  });
});
