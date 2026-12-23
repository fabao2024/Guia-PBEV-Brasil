import { CAR_DB } from '../../constants';
import { BEST_SELLERS } from '../../constants/bestSellers';
import { topSellerHighlights } from '../ranking';
import { toSlug } from '../slug';

describe('topSellerHighlights', () => {
  const picks = topSellerHighlights(CAR_DB);
  it('traz uma versão por modelo, na ordem do ranking geral', () => {
    expect(picks).toHaveLength(BEST_SELLERS.length);
    picks.forEach((car, i) => expect(BEST_SELLERS[i].slugs).toContain(toSlug(car.brand, car.model)));
  });
  it('escolhe a versão em linha de menor preço', () => {
    picks.forEach((car, i) => {
      const family = CAR_DB.filter(c => !c.discontinued && BEST_SELLERS[i].slugs.includes(toSlug(c.brand, c.model)));
      expect(car.price).toBe(Math.min(...family.map(c => c.price)));
    });
  });
  it('ignora famílias sem versão no catálogo recebido', () => {
    expect(topSellerHighlights([])).toEqual([]);
  });
});
