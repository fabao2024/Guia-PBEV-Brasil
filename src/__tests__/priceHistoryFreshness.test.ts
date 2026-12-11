import { LATEST_PRICE_SNAPSHOT_MONTH, PRICE_HISTORY } from "../constants/priceHistory";

describe("LATEST_PRICE_SNAPSHOT_MONTH (estatística de atualização do hero)", () => {
  it("é derivada do snapshot de preço mais recente registrado nos dados", () => {
    const expected = Object.values(PRICE_HISTORY)
      .flat()
      .map(snapshot => snapshot.date)
      .sort()
      .at(-1);
    expect(LATEST_PRICE_SNAPSHOT_MONTH).toBe(expected);
    expect(LATEST_PRICE_SNAPSHOT_MONTH).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
  });
});
