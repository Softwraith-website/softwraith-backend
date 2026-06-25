import request from "supertest";
import app from "../server.js";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Lecture from "../models/Lecture.js";
import Enrollment from "../models/Enrollment.js";
import { generateToken } from "../utils/generateToken.js";

describe("Enrollment & Progress API — 10 integration tests", () => {
  let token;
  let user;
  let course;
  let paidCourse;
  let lecture1;
  let lecture2;

  beforeEach(async () => {
    user = await User.create({
      name: "Student", email: "stu@example.com", password: "pass1234", role: "user",
    });
    token = generateToken(user);

    course = await Course.create({
      title: "JS Course", description: "Learn JS", price: 0, isPublished: true,
    });

    paidCourse = await Course.create({
      title: "Paid Course", description: "Premium content", price: 999, isPublished: true,
    });

    lecture1 = await Lecture.create({ courseId: course._id, title: "Variables", videoUrl: "http://x.com/1", order: 1 });
    lecture2 = await Lecture.create({ courseId: course._id, title: "Functions", videoUrl: "http://x.com/2", order: 2 });
  });

  // E1 — Enroll in free course
  test("POST /api/enroll - enrolls user in free course", async () => {
    const res = await request(app)
      .post("/api/enroll")
      .set("Authorization", `Bearer ${token}`)
      .send({ courseId: course._id.toString() });
    expect(res.statusCode).toBe(201);
    expect(res.body.courseId.toString()).toBe(course._id.toString());
  });

  // E2 — Prevent duplicate enrollment
  test("POST /api/enroll - rejects duplicate enrollment with 400", async () => {
    await request(app).post("/api/enroll").set("Authorization", `Bearer ${token}`).send({ courseId: course._id.toString() });
    const res = await request(app).post("/api/enroll").set("Authorization", `Bearer ${token}`).send({ courseId: course._id.toString() });
    expect(res.statusCode).toBe(400);
  });

  // E3 — Block enrollment in paid course
  test("POST /api/enroll - blocks enrollment in paid course with 400", async () => {
    const res = await request(app)
      .post("/api/enroll")
      .set("Authorization", `Bearer ${token}`)
      .send({ courseId: paidCourse._id.toString() });
    expect(res.statusCode).toBe(400);
  });

  // E4 — Unauthenticated cannot enroll
  test("POST /api/enroll - unauthenticated gets 401", async () => {
    const res = await request(app).post("/api/enroll").send({ courseId: course._id.toString() });
    expect(res.statusCode).toBe(401);
  });

  // E5 — Get my courses
  test("GET /api/enroll/mycourses - returns enrolled courses", async () => {
    await Enrollment.create({ userId: user._id, courseId: course._id });
    const res = await request(app)
      .get("/api/enroll/mycourses")
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body[0]).toHaveProperty("courseId");
  });

  // E6 — Mark lecture complete (50% progress)
  test("POST /api/enroll/progress/:eid/complete/:lid - marks lecture done, progress 50%", async () => {
    const { body: enrollment } = await request(app)
      .post("/api/enroll").set("Authorization", `Bearer ${token}`).send({ courseId: course._id.toString() });

    const res = await request(app)
      .post(`/api/enroll/progress/${enrollment._id}/complete/${lecture1._id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.progress).toBe(50);
    expect(res.body.completedLectures).toContain(lecture1._id.toString());
  });

  // E7 — Mark both lectures complete (100%)
  test("POST complete twice - progress reaches 100% and sets completedAt", async () => {
    const { body: enrollment } = await request(app)
      .post("/api/enroll").set("Authorization", `Bearer ${token}`).send({ courseId: course._id.toString() });

    await request(app)
      .post(`/api/enroll/progress/${enrollment._id}/complete/${lecture1._id}`)
      .set("Authorization", `Bearer ${token}`);
    const res = await request(app)
      .post(`/api/enroll/progress/${enrollment._id}/complete/${lecture2._id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.body.progress).toBe(100);
    expect(res.body.completedAt).toBeTruthy();
  });

  // E8 — Idempotent complete (double-mark same lecture)
  test("POST complete same lecture twice - progress stays the same", async () => {
    const { body: enrollment } = await request(app)
      .post("/api/enroll").set("Authorization", `Bearer ${token}`).send({ courseId: course._id.toString() });

    await request(app).post(`/api/enroll/progress/${enrollment._id}/complete/${lecture1._id}`).set("Authorization", `Bearer ${token}`);
    const res = await request(app).post(`/api/enroll/progress/${enrollment._id}/complete/${lecture1._id}`).set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.progress).toBe(50);
  });

  // E9 — Mark lecture incomplete
  test("DELETE complete/:lid - marks lecture incomplete and drops progress", async () => {
    const { body: enrollment } = await request(app)
      .post("/api/enroll").set("Authorization", `Bearer ${token}`).send({ courseId: course._id.toString() });

    await request(app).post(`/api/enroll/progress/${enrollment._id}/complete/${lecture1._id}`).set("Authorization", `Bearer ${token}`);
    const res = await request(app)
      .delete(`/api/enroll/progress/${enrollment._id}/complete/${lecture1._id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.progress).toBe(0);
    expect(res.body.completedLectures).not.toContain(lecture1._id.toString());
  });

  // E10 — Get progress detail
  test("GET /api/enroll/progress/:eid - returns full progress detail", async () => {
    const { body: enrollment } = await request(app)
      .post("/api/enroll").set("Authorization", `Bearer ${token}`).send({ courseId: course._id.toString() });

    const res = await request(app)
      .get(`/api/enroll/progress/${enrollment._id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("totalLectures", 2);
    expect(res.body).toHaveProperty("progress", 0);
    expect(res.body.enrollment).toHaveProperty("courseId");
  });
});
