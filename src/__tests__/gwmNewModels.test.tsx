import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { CAR_DB, isCarNew } from '../constants';
import { ANNOUNCED_CARS } from '../constants/announcedVehicles';
import { selectAnnouncedCars } from '../utils/announcedVehicles';
import { ALL_POWERTRAINS, DEFAULT_MIN_RANGE } from '../types';
import AnnouncedCarPage from '../pages/AnnouncedCarPage';
import i18n from '../i18n';

describe('novas versões brasileiras GWM', () => {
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
    expect(car?.energyMJkm).toBeUndefined();
    expect(car?.taxProfile?.electricMotorKw).toBeUndefined();
    expect(car?.taxProfile?.voltageV).toBeUndefined();
    expect(car?.taxProfile?.regenerativeBraking).toBe(true);
  });

  it('mantém ORA 5 BEV45 separado dos cálculos, com preço anunciado e autonomia desconhecida', () => {
    const car = ANNOUNCED_CARS.find(car => car.model === 'Ora 5 BEV45');
    expect(car).toMatchObject({
      brand: 'GWM', price: 149990, priceStatus: 'announced', range: null,
      power: 177, torque: 26.5, battery: 45.3, salesStartMonth: '2027-01',
      announcedOn: '2026-11-27', reviewedOn: '2026-12-03',
      img: '/car-images/gwm-ora-5-bev45.png',
    });
    expect(car?.presaleStartsOn).toBeUndefined();
    expect(car?.chargeDC).toBeUndefined();
    expect(car?.pbeRating).toBeUndefined();
    expect(CAR_DB.some(car => car.model === 'Ora 5 BEV45')).toBe(false);
  });

  it('filtra preço conhecido sem atribuir autonomia ou recarga ainda não confirmadas', () => {
    const filters = { maxPrice: 150000, minRange: DEFAULT_MIN_RANGE, categories: [],
      brands: ['GWM'], showNew: false, fastChargeOnly: false, powertrains: [...ALL_POWERTRAINS] };
    expect(selectAnnouncedCars(ANNOUNCED_CARS, filters, 'bev45')).toHaveLength(1);
    expect(selectAnnouncedCars(ANNOUNCED_CARS, { ...filters, maxPrice: 149000 }, 'bev45')).toHaveLength(0);
    expect(selectAnnouncedCars(ANNOUNCED_CARS, { ...filters, minRange: 200 }, 'bev45')).toHaveLength(0);
    expect(selectAnnouncedCars(ANNOUNCED_CARS, { ...filters, fastChargeOnly: true }, 'bev45')).toHaveLength(0);
  });

  it('exibe preço e mês previstos sem inventar dia, autonomia ou oferta em estoque', async () => {
    await i18n.changeLanguage('pt-BR');
    const car = ANNOUNCED_CARS.find(car => car.model === 'Ora 5 BEV45');
    expect(car).toBeDefined();
    render(<HelmetProvider><MemoryRouter><AnnouncedCarPage car={car!} /></MemoryRouter></HelmetProvider>);
    expect(screen.getByText(/Preço anunciado:.*149.990/)).toBeInTheDocument();
    expect(screen.getByText('Vendas previstas para janeiro de 2027')).toBeInTheDocument();
    expect(screen.getByText('Não divulgada')).toBeInTheDocument();
    expect(screen.queryByText(/427 km|^0 km$|01\/01\/2027|354 cv/)).not.toBeInTheDocument();
    expect(screen.getByText(/^Autonomia Inmetro ainda não divulgada\. Fora de/)).toBeInTheDocument();
    expect(document.querySelector('script[type="application/ld+json"]')?.textContent).not.toMatch(/"offers"|InStock/);
  });
});
