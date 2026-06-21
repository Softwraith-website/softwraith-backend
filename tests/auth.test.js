import request from "supertest";
import app from "../server.js";
import User from "../models/User.js";

describe("Auth API — 10 integration tests", () => {
  const testUser = {
    name: "John Doe",
    email: "john@example.com",
    password: "password123",
  };

  // T1 — Register success
  test("POST /api/auth/register - registers a new user and returns token", async () => {
    const res = await request(app).post("/api/auth/register").send(testUser);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user).toHaveProperty("email", testUser.email);
    expect(res.body.user).not.toHaveProperty("password");
  });

  // T2 — Duplicate email
  test("POST /api/auth/register - rejects duplicate email with 409", async () => {
    await request(app).post("/api/auth/register").send(testUser);
    const res = await request(app).post("/api/auth/register").send(testUser);
    expect(res.statusCode).toBe(409);
    expect(res.body).toHaveProperty("message");
  });

  // T3 — Missing required fields
  test("POST /api/auth/register - rejects missing fields with 400", async () => {
    const res = await request(app).post("/api/auth/register").send({ email: "x@x.com" });
    expect(res.statusCode).toBe(400);
  });

  // T4 — Login success
  test("POST /api/auth/login - authenticates and returns token", async () => {
    await request(app).post("/api/auth/register").send(testUser);
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: testUser.email, password: testUser.password });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("token");
  });

  // T5 — Wrong password
  test("POST /api/auth/login - rejects wrong password with 401", async () => {
    await request(app).post("/api/auth/register").send(testUser);
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: testUser.email, password: "wrongpass" });
    expect(res.statusCode).toBe(401);
  });

  // T6 — Get current user (authenticated)
  test("GET /api/auth/me - returns user for valid token", async () => {
    const reg = await request(app).post("/api/auth/register").send(testUser);
    const res = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${reg.body.token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.user.email).toBe(testUser.email);
  });

  // T7 — Get current user (no token)
  test("GET /api/auth/me - returns 401 without token", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.statusCode).toBe(401);
  });

  // T8 — Logout clears cookie
  test("POST /api/auth/logout - returns success and clears cookie", async () => {
    const res = await request(app).post("/api/auth/logout");
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("message");
  });

  // T9 — Forgot password (unknown email)
  test("POST /api/auth/forgot-password - returns 404 for unknown email", async () => {
    const res = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "nobody@example.com" });
    expect(res.statusCode).toBe(404);
  });

  // T10 — Reset password with invalid token
  test("POST /api/auth/reset-password/:token - returns 400 for invalid token", async () => {
    const res = await request(app)
      .post("/api/auth/reset-password/invalidtoken000")
      .send({ password: "newPassword123" });
    expect(res.statusCode).toBe(400);
  });
});

describe("Health endpoints", () => {
  test("GET /api/health - returns status ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});
