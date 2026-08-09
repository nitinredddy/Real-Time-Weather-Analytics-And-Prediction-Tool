import { jest } from "@jest/globals";

// 1️⃣ Mock the Weather model BEFORE importing
jest.unstable_mockModule("../../src/models/Weather.js", () => ({
  default: {
    find: jest.fn()
  }
}));

// 2️⃣ Dynamic imports AFTER mock
const Weather = (await import("../../src/models/Weather.js")).default;
const { predictNextDayWeather } = await import("../../src/utils/predictWeather.js");

describe("predictNextDayWeather()", () => {

  test("should compute moving-average prediction", async () => {

    const mockData = [
      { temperature: 20, humidity: 60, recordedAt: new Date() },
      { temperature: 22, humidity: 65, recordedAt: new Date() },
      { temperature: 24, humidity: 70, recordedAt: new Date() },
      { temperature: 26, humidity: 75, recordedAt: new Date() },
      { temperature: 28, humidity: 80, recordedAt: new Date() }
    ];

    // 3️⃣ Mock the chain: find().sort().limit()
    Weather.find.mockReturnValue({
      sort: jest.fn().mockReturnValue({
        limit: jest.fn().mockResolvedValue(mockData)
      })
    });

    const result = await predictNextDayWeather("bengaluru", {
      method: "moving-average",
      days: 5
    });

    expect(result.predictedTemperature).toBe(24);
    expect(result.predictedHumidity).toBe(70);
    expect(result.usedRecordsCount).toBe(5);
  });

});
