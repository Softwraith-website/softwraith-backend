import request from "supertest";
import app from "../server.js";
import User from "../models/User.js";
import Course from "../models/Course.js";
import { generateToken } from "../utils/generateToken.js";

describe("Admin API — 15 integration tests", () => {
  let adminToken;
  let superadminToken;
  let studentToken;
  let studentUser;
  let adminUser;

  beforeEach(async () => {
    adminUser = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: "password123",
      role: "admin",
    });
    adminToken = generateToken(adminUser);

    const superadmin = await User.create({
      name: "Super Admin",
      email: "superadmin@example.com",
      password: "password123",
      role: "superadmin",
    });
    superadminToken = generateToken(superadmin);

    studentUser = await User.create({
      name: "Student User",
      email: "student@example.com",
      password: "password123",
      role: "user",
    });
    studentToken = generateToken(studentUser);

    await Course.create({
      title: "React Course",
      description: "Learn React",
      price: 0,
      isPublished: true,
    });
  });

  // T1 — Stats accessible by admin
  test("GET /api/admin/stats - admin receives stats", async () => {
    const res = await request(app)
      .get("/api/admin/stats")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("users");
    expect(res.body).toHaveProperty("courses", 1);
    expect(res.body).toHaveProperty("revenue");
  });

  // T2 — Stats blocked for student
  test("GET /api/admin/stats - student gets 403", async () => {
    const res = await request(app)
      .get("/api/admin/stats")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(res.statusCode).toBe(403);
  });

  // T3 — Stats blocked for unauthenticated
  test("GET /api/admin/stats - unauthenticated gets 401", async () => {
    const res = await request(app).get("/api/admin/stats");
    expect(res.statusCode).toBe(401);
  });

  // T4 — List all users
  test("GET /api/admin/users - returns array of users", async () => {
    const res = await request(app)
      .get("/api/admin/users")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(2);
  });

  // T5 — User list excludes password
  test("GET /api/admin/users - response does not contain password", async () => {
    const res = await request(app)
      .get("/api/admin/users")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    res.body.forEach((u) => expect(u).not.toHaveProperty("password"));
  });

  // T6 — Toggle role: student → admin
  test("PUT /api/admin/users/:id/role - promotes student to admin", async () => {
    const res = await request(app)
      .put(`/api/admin/users/${studentUser._id}/role`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.role).toBe("admin");
    const db = await User.findById(studentUser._id);
    expect(db.role).toBe("admin");
  });

  // T7 — Toggle role: admin → student
  test("PUT /api/admin/users/:id/role - demotes admin to user", async () => {
    const extraAdmin = await User.create({
      name: "Extra Admin",
      email: "extra@example.com",
      password: "password123",
      role: "admin",
    });
    const res = await request(app)
      .put(`/api/admin/users/${extraAdmin._id}/role`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.role).toBe("user");
  });

  // T8 — Cannot change own role
  test("PUT /api/admin/users/:id/role - cannot change own role", async () => {
    const res = await request(app)
      .put(`/api/admin/users/${adminUser._id}/role`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(400);
  });

  // T9 — Toggle status: active → suspended
  test("PUT /api/admin/users/:id/status - suspends active user", async () => {
    const res = await request(app)
      .put(`/api/admin/users/${studentUser._id}/status`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("suspended");
  });

  // T10 — Toggle status: suspended → active
  test("PUT /api/admin/users/:id/status - reactivates suspended user", async () => {
    await User.findByIdAndUpdate(studentUser._id, { status: "suspended" });
    const res = await request(app)
      .put(`/api/admin/users/${studentUser._id}/status`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("active");
  });

  // T11 — Cannot suspend own account
  test("PUT /api/admin/users/:id/status - cannot suspend own account", async () => {
    const res = await request(app)
      .put(`/api/admin/users/${adminUser._id}/status`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(400);
  });

  // T12 — Delete user
  test("DELETE /api/admin/users/:id - admin deletes a student", async () => {
    const res = await request(app)
      .delete(`/api/admin/users/${studentUser._id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    const db = await User.findById(studentUser._id);
    expect(db).toBeNull();
  });

  // T13 — Cannot delete own account
  test("DELETE /api/admin/users/:id - cannot delete own account", async () => {
    const res = await request(app)
      .delete(`/api/admin/users/${adminUser._id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(400);
  });

  // T14 — Get all courses (admin)
  test("GET /api/admin/courses - returns all courses including unpublished", async () => {
    await Course.create({ title: "Draft Course", description: "Draft", price: 0, isPublished: false });
    const res = await request(app)
      .get("/api/admin/courses")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
  });

  // T15 — Activity feed
  test("GET /api/admin/activity - returns recent activity objects", async () => {
    const res = await request(app)
      .get("/api/admin/activity")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("users");
    expect(res.body).toHaveProperty("courses");
    expect(Array.isArray(res.body.users)).toBe(true);
  });
});

describe("User Profile API — 5 integration tests", () => {
  let userToken;
  let testUser;

  beforeEach(async () => {
    testUser = await User.create({
      name: "Test User",
      email: "testuser@example.com",
      password: "password123",
    });
    userToken = generateToken(testUser);
  });

  // P1 — Get profile
  test("GET /api/users/me - returns own profile", async () => {
    const res = await request(app)
      .get("/api/users/me")
      .set("Authorization", `Bearer ${userToken}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.user.email).toBe("testuser@example.com");
    expect(res.body.user).not.toHaveProperty("password");
  });

  // P2 — Get profile unauthenticated
  test("GET /api/users/me - 401 without token", async () => {
    const res = await request(app).get("/api/users/me");
    expect(res.statusCode).toBe(401);
  });

  // P3 — Update profile name
  test("PUT /api/users/me - updates name", async () => {
    const res = await request(app)
      .put("/api/users/me")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ name: "Updated Name" });
    expect(res.statusCode).toBe(200);
    expect(res.body.user.name).toBe("Updated Name");
  });

  // P4 — Rejects too-short name
  test("PUT /api/users/me - rejects name shorter than 2 chars", async () => {
    const res = await request(app)
      .put("/api/users/me")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ name: "X" });
    expect(res.statusCode).toBe(400);
  });

  // P5 — Avatar upload (local fallback)
  test("POST /api/users/me/avatar - uploads avatar and returns URL", async () => {
    const pngBase64 =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    const res = await request(app)
      .post("/api/users/me/avatar")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ file: pngBase64, fileName: "avatar.png" });
    expect(res.statusCode).toBe(200);
    expect(res.body.user).toHaveProperty("avatar");
    expect(typeof res.body.user.avatar).toBe("string");
  });
});
