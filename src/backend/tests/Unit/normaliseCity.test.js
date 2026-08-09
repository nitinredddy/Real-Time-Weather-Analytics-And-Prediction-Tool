import { normaliseCity } from "../../src/utils/normaliseCity.js";

describe("normaliseCity()", () => {

  test("should convert names to lowercase", () => {
    expect(normaliseCity("BENGALURU")).toBe("bengaluru");
  });

  test("should remove country codes", () => {
    expect(normaliseCity("Delhi, IN")).toBe("delhi");
  });

  test("should map synonyms", () => {
    expect(normaliseCity("Bangalore")).toBe("bengaluru");
  });

});
