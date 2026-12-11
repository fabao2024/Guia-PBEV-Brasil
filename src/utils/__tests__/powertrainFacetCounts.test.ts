import { countPowertrainFacets } from '../powertrainFacetCounts';

describe('countPowertrainFacets', () => {
  it('counts each powertrain and the total, defaulting legacy cars to BEV', () => {
    const counts = countPowertrainFacets([
      { powertrain: 'BEV' },
      {},
      { powertrain: 'PHEV' },
      { powertrain: 'HEV' },
      { powertrain: 'HEV' },
    ]);
    expect(counts).toEqual({ BEV: 2, PHEV: 1, HEV: 2, REEV: 0, total: 5 });
  });

  it('returns zeros for an empty facet base', () => {
    expect(countPowertrainFacets([])).toEqual({
      BEV: 0, PHEV: 0, HEV: 0, REEV: 0, total: 0,
    });
  });
});
