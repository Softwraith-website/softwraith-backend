import request from "supertest";
import app from "../server.js";
import User from "../models/User.js";
import Course from "../models/Course.js";
import { generateToken } from "../utils/generateToken.js";

describe("Admin Dashboard API Endpoints", () => {
  let adminToken;
  let studentToken;
  let studentUser;

  beforeEach(async () => {
    const admin = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: "password123",
      role: "admin",
    });
    adminToken = generateToken(admin);

    studentUser = await User.create({
      name: "Student User",
      email: "student@example.com",
      password: "password123",
      role: "user",
    });
    studentToken = generateToken(studentUser);

    await Course.create({
      title: "React Course",
      description: "React",
      price: 0,
      isPublished: true,
    });
  });

  test("GET /api/admin/stats - Should allow admin and return dashboard statistics", async () => {
    const res = await request(app)
      .get("/api/admin/stats")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("users", 2);
    expect(res.body).toHaveProperty("courses", 1);
    expect(res.body).toHaveProperty("enrollments", 0);
  });

  test("GET /api/admin/stats - Should block student from accessing stats", async () => {
    const res = await request(app)
      .get("/api/admin/stats")
      .set("Authorization", `Bearer ${studentToken}`);

    expect(res.statusCode).toBe(403);
  });

  test("GET /api/admin/users - Should allow admin to list all users", async () => {
    const res = await request(app)
      .get("/api/admin/users")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(2);
  });

  test("PUT /api/admin/users/:id/role - Should toggle student role to admin", async () => {
    const res = await request(app)
      .put(`/api/admin/users/${studentUser._id}/role`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.role).toBe("admin");

    const updatedUser = await User.findById(studentUser._id);
    expect(updatedUser.role).toBe("admin");
  });
});
