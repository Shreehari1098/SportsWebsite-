const request = require("supertest");
const app = require("../app")
const User = require("../models/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

jest.mock("../models/user");

describe("User Authentication", () => {
  test("Successful login", async () => {
    const mockUser = { id: 1, email: "test@example.com", password: await bcrypt.hash("password123", 10) };
    User.findByPk.mockResolvedValue(mockUser);

    const response = await request(app).post("/api/login").send({ id: 1, password: "password123" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("token");
  });

  test("Login with incorrect password", async () => {
    const mockUser = { id: 1, email: "test@example.com", password: await bcrypt.hash("password123", 10) };
    User.findByPk.mockResolvedValue(mockUser);

    const response = await request(app).post("/api/login").send({ id: 1, password: "wrongpassword" });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Password incorrect");
  });

  test("Login with non-existing user", async () => {
    User.findByPk.mockResolvedValue(null);

    const response = await request(app).post("/api/login").send({ id: 99, password: "password123" });

    expect(response.status).toBe(404);
    expect(response.body.message).toBe("User not found");
  });
});
