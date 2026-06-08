import request from "supertest";
import app from "../server.js";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Lecture from "../models/Lecture.js";
import Enrollment from "../models/Enrollment.js";
import { generateToken } from "../utils/generateToken.js";

describe("Enrollment & Progress API Endpoints", () => {
  let token;
  let user;
  let course;
  let lecture1;
  let lecture2;

  beforeEach(async () => {
    user = await User.create({
      name: "Student User",
      email: "student@example.com",
      password: "password123",
      role: "user",
    });
    token = generateToken(user);

    course = await Course.create({
      title: "JS Course",
      description: "Learn JS",
      price: 0,
      isPublished: true,
    });

    lecture1 = await Lecture.create({
      courseId: course._id,
      title: "Variables",
      videoUrl: "http://example.com/1",
      order: 1,
    });

    lecture2 = await Lecture.create({
      courseId: course._id,
      title: "Functions",
      videoUrl: "http://example.com/2",
      order: 2,
    });
  });

  test("POST /api/enroll - Should enroll user in a free course", async () => {
    const res = await request(app)
      .post("/api/enroll")
      .set("Authorization", `Bearer ${token}`)
      .send({ courseId: course._id.toString() });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("_id");
    expect(res.body.courseId.toString()).toBe(course._id.toString());
    expect(res.body.userId.toString()).toBe(user._id.toString());
  });

  test("POST /api/enroll - Should prevent duplicate enrollment", async () => {
    await request(app)
      .post("/api/enroll")
      .set("Authorization", `Bearer ${token}`)
      .send({ courseId: course._id.toString() });

    const res = await request(app)
      .post("/api/enroll")
      .set("Authorization", `Bearer ${token}`)
      .send({ courseId: course._id.toString() });

    expect(res.statusCode).toBe(400);
  });

  test("POST /api/enroll/progress/:enrollmentId/complete/:lectureId - Should mark lecture complete and update progress", async () => {
    const enrollRes = await request(app)
      .post("/api/enroll")
      .set("Authorization", `Bearer ${token}`)
      .send({ courseId: course._id.toString() });
    const enrollmentId = enrollRes.body._id;

    const completeRes = await request(app)
      .post(`/api/enroll/progress/${enrollmentId}/complete/${lecture1._id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(completeRes.statusCode).toBe(200);
    expect(completeRes.body.progress).toBe(50);
    expect(completeRes.body.completedLectures).toContain(lecture1._id.toString());

    const completeRes2 = await request(app)
      .post(`/api/enroll/progress/${enrollmentId}/complete/${lecture2._id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(completeRes2.statusCode).toBe(200);
    expect(completeRes2.body.progress).toBe(100);
  });

  test("DELETE /api/enroll/progress/:enrollmentId/complete/:lectureId - Should mark lecture incomplete", async () => {
    const enrollRes = await request(app)
      .post("/api/enroll")
      .set("Authorization", `Bearer ${token}`)
      .send({ courseId: course._id.toString() });
    const enrollmentId = enrollRes.body._id;

    await request(app)
      .post(`/api/enroll/progress/${enrollmentId}/complete/${lecture1._id}`)
      .set("Authorization", `Bearer ${token}`);

    const incompleteRes = await request(app)
      .delete(`/api/enroll/progress/${enrollmentId}/complete/${lecture1._id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(incompleteRes.statusCode).toBe(200);
    expect(incompleteRes.body.progress).toBe(0);
    expect(incompleteRes.body.completedLectures).not.toContain(lecture1._id.toString());
  });
});
