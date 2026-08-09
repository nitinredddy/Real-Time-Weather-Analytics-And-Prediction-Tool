import { api } from "../Helper/requestHelper.js";
import { connectTestDB, disconnectTestDB } from "../Setup/dbSetup.js";
import { clearDatabase } from "../Setup/clearDatabase.js";

beforeAll(async () => await connectTestDB());
afterAll(async () => await disconnectTestDB());
afterEach(async () => await clearDatabase());

describe("GET /api/weather/live/:city", () => {

  test("should fetch live weather for valid city", async () => {
    const res = await api().get("/api/weather/live/Bengaluru");
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveProperty("temperature");
  });

  test("should return 404 for invalid city", async () => {
    const res = await api().get("/api/weather/live/UnknownCityXYZ");
    expect(res.statusCode).toBe(404);
  });

});