import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const devUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/softwraith";
let testMongoUri = process.env.TEST_MONGO_URI;

if (!testMongoUri) {
  if (devUri.includes("mongodb+srv://")) {
    const parts = devUri.split(".net/");
    if (parts.length === 2) {
      const optionsIndex = parts[1].indexOf("?");
      const options = optionsIndex !== -1 ? parts[1].slice(optionsIndex) : "";
      testMongoUri = `${parts[0]}.net/softwraith_test${options}`;
    } else {
      testMongoUri = devUri;
    }
  } else {
    testMongoUri = "mongodb://127.0.0.1:27017/softwraith_test";
  }
}

beforeAll(async () => {
  if (!process.env.JWT_SECRET) {
    process.env.JWT_SECRET = "test-jwt-secret-key-that-is-long-enough-for-testing-purposes";
  }
  
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(testMongoUri);
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
});

beforeEach(async () => {
  if (mongoose.connection.readyState !== 0) {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany({});
    }
  }
});
