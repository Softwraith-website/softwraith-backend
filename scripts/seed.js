import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Lecture from "../models/Lecture.js";
import connectDB from "../config/db.js";

dotenv.config();

const seed = async () => {
  try {
    await connectDB();

    console.log("Cleaning database...");
    await User.deleteMany({});
    await Course.deleteMany({});
    await Lecture.deleteMany({});

    console.log("Creating users...");
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("password123", salt);

    // Admin User
    await User.create({
      name: "Softwraith Admin",
      email: "admin@softwraith.com",
      password: hashedPassword,
      role: "admin",
    });

    // Student User
    await User.create({
      name: "Jane Student",
      email: "student@softwraith.com",
      password: hashedPassword,
      role: "user",
    });

    console.log("Creating courses...");
    // Free course
    const course1 = await Course.create({
      title: "Foundations of Web Design",
      description: "Learn the core basics of HTML, CSS, Responsive Web Design, and TailwindCSS from industry experts.",
      thumbnail: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?q=80&w=600",
      price: 0,
      category: "Design",
      isPublished: true,
      syllabusUrl: "https://softwraith.com/syllabus/web-design.pdf",
    });

    // Paid course 1
    const course2 = await Course.create({
      title: "Full-Stack Web Development with React & Node",
      description: "An intensive cohort-based program covering MongoDB, Express, React, Node.js, and API architecture with live projects.",
      thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=600",
      price: 2999,
      category: "Development",
      isPublished: true,
      syllabusUrl: "https://softwraith.com/syllabus/mern-stack.pdf",
    });

    // Paid course 2
    const course3 = await Course.create({
      title: "AI and Robotics Automation Masterclass",
      description: "Deep dive into artificial intelligence integration, machine learning pipelines, and automating industrial system workflows.",
      thumbnail: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?q=80&w=600",
      price: 4999,
      category: "AI & Consulting",
      isPublished: true,
      syllabusUrl: "https://softwraith.com/syllabus/ai-automation.pdf",
    });

    console.log("Creating lectures...");
    // Lectures for course 1
    await Lecture.create([
      {
        courseId: course1._id,
        title: "Introduction to HTML5 Semantic Tags",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        description: "Understanding semantic elements and layout design fundamentals.",
        order: 1,
      },
      {
        courseId: course1._id,
        title: "CSS Layouts: Flexbox and Grid",
        videoUrl: "https://www.w3schools.com/html/movie.mp4",
        description: "Mastering responsive CSS properties and alignment mechanics.",
        order: 2,
      },
    ]);

    // Lectures for course 2
    await Lecture.create([
      {
        courseId: course2._id,
        title: "RESTful API Design & Express Routing",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        description: "Designing professional API endpoints, path params, queries, and middleware integrations.",
        order: 1,
      },
      {
        courseId: course2._id,
        title: "Mongoose ODM & MongoDB Relationships",
        videoUrl: "https://www.w3schools.com/html/movie.mp4",
        description: "Configuring models, schemas, validations, and reference collections.",
        order: 2,
      },
    ]);

    // Lectures for course 3
    await Lecture.create([
      {
        courseId: course3._id,
        title: "Neural Networks Fundamentals",
        videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
        description: "Introduction to neuron weights, activations, and backpropagation models.",
        order: 1,
      },
    ]);

    console.log("✅ Database successfully seeded!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

seed();
