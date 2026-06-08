import request from "supertest";
import app from "../server.js";
import User from "../models/User.js";
import Course from "../models/Course.js";
import { generateToken } from "../utils/generateToken.js";

describe("Course API Endpoints", () => {
  let adminToken;
  let studentToken;
  let sampleCourseId;

  beforeEach(async () => {
    const student = await User.create({
      name: "Student User",
      email: "student@example.com",
      password: "password123",
      role: "user",
    });
    studentToken = generateToken(student);

    const admin = await User.create({
      name: "Admin User",
      email: "admin@example.com",
      password: "password123",
      role: "admin",
    });
    adminToken = generateToken(admin);

    const course = await Course.create({
      title: "React Basics",
      description: "Learn React from scratch",
      price: 0,
      category: "Development",
      isPublished: true,
    });
    sampleCourseId = course._id.toString();
  });

  test("GET /api/courses - Should list published courses", async () => {
    const res = await request(app).get("/api/courses");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
    expect(res.body[0].title).toBe("React Basics");
  });

  test("POST /api/courses - Should prevent student from creating a course", async () => {
    const res = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        title: "Advanced Vue",
        description: "Vue courses",
        price: 0,
      });
    expect(res.statusCode).toBe(403);
  });

  test("POST /api/courses - Should allow admin to create a course", async () => {
    const res = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "Node.js Complete Guide",
        description: "Everything about Node",
        price: 499,
        category: "Development",
        isPublished: true,
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe("Node.js Complete Guide");

    const count = await Course.countDocuments();
    expect(count).toBe(2);
  });

  test("GET /api/courses/:id - Should return course details", async () => {
    const res = await request(app).get(`/api/courses/${sampleCourseId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body._id).toBe(sampleCourseId);
    expect(res.body.title).toBe("React Basics");
  });

  test("PUT /api/courses/:id - Should allow admin to update course", async () => {
    const res = await request(app)
      .put(`/api/courses/${sampleCourseId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        title: "React Fundamentals",
        description: "Learn React from scratch (Updated)",
        price: 99,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe("React Fundamentals");
    expect(res.body.price).toBe(99);
  });

  test("DELETE /api/courses/:id - Should allow admin to delete course", async () => {
    const res = await request(app)
      .delete(`/api/courses/${sampleCourseId}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    
    const count = await Course.countDocuments();
    expect(count).toBe(0);
  });
});
