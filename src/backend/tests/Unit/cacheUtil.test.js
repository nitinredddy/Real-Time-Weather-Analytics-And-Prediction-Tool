import { weatherCache } from "../../src/utils/cache.js";

describe("Cache Util", () => {

  test("should store and retrieve values", () => {
    weatherCache.set("city", { temp: 25 });
    const value = weatherCache.get("city");
    expect(value.temp).toBe(25);
  });

  test("should return undefined for expired/missing values", () => {
    const value = weatherCache.get("unknown");
    expect(value).toBeUndefined();
  });

});
