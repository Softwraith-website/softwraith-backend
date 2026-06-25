import request from "supertest";
import app from "../server.js";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Lecture from "../models/Lecture.js";
import Enrollment from "../models/Enrollment.js";
import { generateToken } from "../utils/generateToken.js";

describe("Course API — 12 integration tests", () => {
  let adminToken;
  let studentToken;
  let courseId;

  beforeEach(async () => {
    const student = await User.create({
      name: "Student", email: "student@example.com", password: "pass1234", role: "user",
    });
    studentToken = generateToken(student);

    const admin = await User.create({
      name: "Admin", email: "admin@example.com", password: "pass1234", role: "admin",
    });
    adminToken = generateToken(admin);

    const course = await Course.create({
      title: "React Basics",
      description: "Learn React from scratch",
      price: 0,
      category: "Development",
      isPublished: true,
    });
    courseId = course._id.toString();
  });

  // C1 — List published courses (public)
  test("GET /api/courses - lists published courses without auth", async () => {
    const res = await request(app).get("/api/courses");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0].title).toBe("React Basics");
  });

  // C2 — Unpublished courses not listed
  test("GET /api/courses - does not return unpublished courses", async () => {
    await Course.create({ title: "Draft", description: "Not published", price: 0, isPublished: false });
    const res = await request(app).get("/api/courses");
    expect(res.statusCode).toBe(200);
    expect(res.body.every((c) => c.isPublished)).toBe(true);
  });

  // C3 — Search filter
  test("GET /api/courses?search= - filters by title keyword", async () => {
    await Course.create({ title: "Vue Masterclass", description: "Learn Vue deeply", price: 0, isPublished: true });
    const res = await request(app).get("/api/courses?search=Vue");
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].title).toBe("Vue Masterclass");
  });

  // C4 — Get single course (public)
  test("GET /api/courses/:id - returns course by ID", async () => {
    const res = await request(app).get(`/api/courses/${courseId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body._id).toBe(courseId);
  });

  // C5 — 404 for unknown ID
  test("GET /api/courses/:id - returns 404 for unknown ID", async () => {
    const res = await request(app).get("/api/courses/000000000000000000000000");
    expect(res.statusCode).toBe(404);
  });

  // C6 — Student cannot create course
  test("POST /api/courses - student gets 403", async () => {
    const res = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({ title: "Hacked", description: "Should fail", price: 0 });
    expect(res.statusCode).toBe(403);
  });

  // C7 — Admin creates course
  test("POST /api/courses - admin creates course with 201", async () => {
    const res = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Node.js Guide", description: "Learn Node in depth", price: 499, isPublished: true });
    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe("Node.js Guide");
    expect(res.body).toHaveProperty("slug");
  });

  // C8 — Slug auto-generated
  test("POST /api/courses - slug is auto-generated from title", async () => {
    const res = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Intro to TypeScript", description: "TypeScript from zero", price: 0 });
    expect(res.statusCode).toBe(201);
    expect(res.body.slug).toMatch(/intro.*typescript/i);
  });

  // C9 — Create requires title + description
  test("POST /api/courses - rejects missing title with 400", async () => {
    const res = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ description: "No title here", price: 0 });
    expect(res.statusCode).toBe(400);
  });

  // C10 — Admin updates course
  test("PUT /api/courses/:id - admin updates title and price", async () => {
    const res = await request(app)
      .put(`/api/courses/${courseId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "React Advanced", description: "Advanced React patterns", price: 99 });
    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe("React Advanced");
    expect(res.body.price).toBe(99);
  });

  // C11 — Student cannot update
  test("PUT /api/courses/:id - student gets 403", async () => {
    const res = await request(app)
      .put(`/api/courses/${courseId}`)
      .set("Authorization", `Bearer ${studentToken}`)
      .send({ title: "Hacked" });
    expect(res.statusCode).toBe(403);
  });

  // C12 — Admin deletes course and cascades
  test("DELETE /api/courses/:id - deletes course and its lectures", async () => {
    await Lecture.create({ courseId, title: "Intro", videoUrl: "http://x.com/1", order: 1 });
    const res = await request(app)
      .delete(`/api/courses/${courseId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(await Course.countDocuments()).toBe(0);
    expect(await Lecture.countDocuments({ courseId })).toBe(0);
  });
});

describe("Lecture API — 6 integration tests", () => {
  let adminToken;
  let studentToken;
  let student;
  let courseId;
  let lectureId;

  beforeEach(async () => {
    student = await User.create({
      name: "Student", email: "stu@example.com", password: "pass1234", role: "user",
    });
    studentToken = generateToken(student);

    const admin = await User.create({
      name: "Admin", email: "adm@example.com", password: "pass1234", role: "admin",
    });
    adminToken = generateToken(admin);

    const course = await Course.create({
      title: "JS Course", description: "Learn JS", price: 0, isPublished: true,
    });
    courseId = course._id.toString();

    const lecture = await Lecture.create({
      courseId, title: "Variables", videoUrl: "http://x.com/1", order: 1,
    });
    lectureId = lecture._id.toString();
  });

  // L1 — Enrolled student can view lectures
  test("GET /api/lectures/:courseId - enrolled student gets lectures", async () => {
    await Enrollment.create({ userId: student._id, courseId });
    const res = await request(app)
      .get(`/api/lectures/${courseId}`)
      .set("Authorization", `Bearer ${studentToken}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0].title).toBe("Variables");
  });

  // L2 — Non-enrolled student blocked
  test("GET /api/lectures/:courseId - unenrolled student gets 403", async () => {
    const res = await request(app)
      .get(`/api/lectures/${courseId}`)
      .set("Authorization", `Bearer ${studentToken}`);
    expect(res.statusCode).toBe(403);
  });

  // L3 — Admin can view lectures without enrollment
  test("GET /api/lectures/:courseId - admin bypasses enrollment check", async () => {
    const res = await request(app)
      .get(`/api/lectures/${courseId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
  });

  // L4 — Admin adds lecture
  test("POST /api/lectures - admin creates lecture", async () => {
    const res = await request(app)
      .post("/api/lectures")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ courseId, title: "Functions", videoUrl: "http://x.com/2", order: 2 });
    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe("Functions");
  });

  // L5 — Admin updates lecture
  test("PUT /api/lectures/:id - admin updates lecture title", async () => {
    const res = await request(app)
      .put(`/api/lectures/${lectureId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ title: "Variables & Types" });
    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe("Variables & Types");
  });

  // L6 — Admin deletes lecture
  test("DELETE /api/lectures/:id - admin deletes lecture", async () => {
    const res = await request(app)
      .delete(`/api/lectures/${lectureId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(res.statusCode).toBe(200);
    expect(await Lecture.countDocuments()).toBe(0);
  });
});
