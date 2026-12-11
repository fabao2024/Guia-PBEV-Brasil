import { CATALOG_EVIDENCE } from "../constants/catalogEvidence";
import { LATEST_PRICE_SNAPSHOT_MONTH, PRICE_HISTORY } from "../constants/priceHistory";

describe("atualização da base exibida no hero", () => {
  it("mantém o snapshot de preço mais recente derivado dos dados", () => {
    const expected = Object.values(PRICE_HISTORY)
      .flat()
      .map(snapshot => snapshot.date)
      .sort()
      .at(-1);
    expect(LATEST_PRICE_SNAPSHOT_MONTH).toBe(expected);
    expect(LATEST_PRICE_SNAPSHOT_MONTH).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
  });

  it("usa um mês válido, não anterior ao último snapshot nem futuro", () => {
    const updatedMonth = CATALOG_EVIDENCE.databaseUpdatedMonth;
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    expect(updatedMonth).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/);
    expect(updatedMonth >= LATEST_PRICE_SNAPSHOT_MONTH).toBe(true);
    expect(updatedMonth <= currentMonth).toBe(true);
  });
});
