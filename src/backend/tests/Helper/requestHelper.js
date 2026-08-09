import request from "supertest";
import app from "../../src/app.js"; // Your express() instance

export const api = () => request(app);