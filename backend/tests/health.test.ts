import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";

const app = createApp();

describe("GET /api/health", () => {
  it("returns the service health contract", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
    expect(response.body.service).toBe("cryptoscope-backend");
    expect(response.body.version).toBeTypeOf("string");
    expect(response.body.timestamp).toBeTypeOf("string");
    expect(response.body.uptimeSeconds).toBeTypeOf("number");
  });
});

describe("unknown routes", () => {
  it("returns a structured JSON 404", async () => {
    const response = await request(app).get("/api/does-not-exist");

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("NOT_FOUND");
    expect(response.body.error.message).toBeTypeOf("string");
  });
});

describe("request validation", () => {
  it("returns a structured 400 for malformed JSON", async () => {
    const response = await request(app)
      .post("/api/health")
      .set("Content-Type", "application/json")
      .send('{"broken":');

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("INVALID_JSON");
  });
});
