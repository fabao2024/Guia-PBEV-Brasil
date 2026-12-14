import { CAR_DB } from '../constants';
import { calcTCO, COMB_DEPR_ANNUAL, EV_DEPR_ANNUAL, EV_INS_RATE } from '../utils/tco';
import { fipeObservedAnnualDepreciation, getFipeEntry } from '../utils/fipe';

const params = {
  kms: 1500, gasPrice: 6, gasolinePrice: 6, blendedKwhPrice: 1,
  fuelType: 'gasoline' as const, selectedState: 'SP',
};

const byModel = (model: string) => CAR_DB.find(car => car.model === model)!;

describe('TCO depreciation from FIPE', () => {
  it('uses the observed FIPE rate when retention exists (Dolphin Mini GS)', () => {
    const car = byModel('Dolphin Mini GS');
    const expectedRate = fipeObservedAnnualDepreciation(getFipeEntry(car)!)!;
    expect(expectedRate).toBeCloseTo(1 - 108823 / 120722, 10);

    const result = calcTCO(car, params);
    expect(result.evDepreciationSource).toBe('fipe');
    expect(result.evDepreciationRate).toBe(expectedRate);
    expect(result.fipeReferenceLabel).toBe('dez/2026');

    // evValue, insurance, IPVA base and residual all follow the same rate.
    for (const [index, year] of result.years.entries()) {
      const expectedValue = Math.round(car.price * (1 - expectedRate * index));
      expect(year.evValue).toBe(expectedValue);
      expect(year.insuranceEV).toBe(Math.round(expectedValue * EV_INS_RATE));
      expect(year.ipvaEstimate.baseValue).toBeCloseTo(car.price * (1 - expectedRate * index), 6);
      // Combustion side is untouched.
      expect(year.combValue).toBe(Math.round(car.price * (1 - COMB_DEPR_ANNUAL * index)));
    }
    expect(result.residualValueEV).toBe(Math.round(car.price * (1 - expectedRate * 4)));
    expect(result.residualValueComb).toBe(Math.round(car.price * (1 - COMB_DEPR_ANNUAL * 4)));
    expect(result.netAdvantageEV).toBe(
      result.totalSavings4y - (result.residualValueComb - result.residualValueEV),
    );
  });

  it('applies the higher observed rate of a PHEV best seller (Haval H6 PHEV35)', () => {
    const car = byModel('Haval H6 PHEV35');
    const result = calcTCO(car, params);
    expect(result.evDepreciationSource).toBe('fipe');
    expect(result.evDepreciationRate).toBeCloseTo(1 - 239687 / 290178, 10);
    expect(result.evDepreciationRate).toBeGreaterThan(EV_DEPR_ANNUAL);
    expect(result.residualValueEV).toBeLessThan(
      Math.round(car.price * (1 - EV_DEPR_ANNUAL * 4)),
    );
  });

  it('keeps the default premise when FIPE has no previous model year (Atto 2 GS)', () => {
    const car = byModel('Atto 2 GS');
    const result = calcTCO(car, params);
    expect(result.evDepreciationSource).toBe('default');
    expect(result.evDepreciationRate).toBe(EV_DEPR_ANNUAL);
    expect(result.fipeReferenceLabel).toBeNull();
    expect(result.residualValueEV).toBe(Math.round(car.price * (1 - EV_DEPR_ANNUAL * 4)));
  });

  it('is unchanged for cars without FIPE data (regression)', () => {
    const car = byModel('Kwid E-Tech');
    const result = calcTCO(car, params);
    expect(result.evDepreciationSource).toBe('default');
    expect(result.evDepreciationRate).toBe(EV_DEPR_ANNUAL);
    expect(result.fipeReferenceLabel).toBeNull();
    for (const [index, year] of result.years.entries()) {
      expect(year.evValue).toBe(Math.round(car.price * (1 - EV_DEPR_ANNUAL * index)));
      expect(year.insuranceEV).toBe(Math.round(year.evValue * EV_INS_RATE));
      expect(year.ipvaEstimate.baseValue).toBeCloseTo(car.price * (1 - EV_DEPR_ANNUAL * index), 6);
    }
    expect(result.residualValueEV).toBe(Math.round(car.price * (1 - EV_DEPR_ANNUAL * 4)));
    expect(result.totalEV4y).toBe(result.years.reduce((total, year) => total + year.totalEV, 0));
    expect(result.netAdvantageEV).toBe(
      result.totalSavings4y - (result.residualValueComb - result.residualValueEV),
    );
  });
});
