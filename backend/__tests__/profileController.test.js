const request = require("supertest");
const app = require("../app"); // Ensure your Express app is correctly imported
const { User } = require("../config/database");
const { Achievement } = require("../config/database");
const s3 = require("../config/awsConfig");


jest.mock("../config/database", () => ({
  User: {
    findOne: jest.fn(),
    findByPk: jest.fn(),
    update: jest.fn(),
  },
  Achievement: {
    create: jest.fn(),
    findAll: jest.fn(),
  },
}));

jest.mock("../config/awsConfig", () => ({
  send: jest.fn(),
}));

describe("Profile Controller", () => {
  // ✅ Test Profile Update
  test("Update user profile successfully", async () => {
    User.findOne.mockResolvedValue({ user_id: 1 });
    User.update.mockResolvedValue([1]);

    const response = await request(app)
      .put("/api/profile")
      .send({ userId: 1, fullName: "John Doe", department: "CSE" });

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("✅ User profile updated successfully");
  });

  test("Fail update with invalid name", async () => {
    const response = await request(app)
      .put("/api/profile")
      .send({ userId: 1, fullName: "John123" });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Invalid name. Name should contain only alphabets and spaces.");
  });

  // ✅ Test Get Profile
  test("Get user profile successfully", async () => {
    User.findByPk.mockResolvedValue({ user_id: 1, name: "John Doe", email: "john@example.com", date_of_birth: "2000-01-01", branch: "CSE", semester: "6" });

    const response = await request(app).get("/api/profile/1");

    expect(response.status).toBe(200);
    expect(response.body.fullName).toBe("John Doe");
  });

  test("Handle user not found", async () => {
    User.findByPk.mockResolvedValue(null);

    const response = await request(app).get("/api/profile/99");

    expect(response.status).toBe(404);
    expect(response.body.error).toBe("User not found");
  });

  // ✅ Test Certificate Upload
  test("Upload certificate successfully", async () => {
    User.findOne.mockResolvedValue({ user_id: 1 });
    s3.send.mockResolvedValue({});

    Achievement.create.mockResolvedValue({
      user_id: 1,
      image_url: "https://s3.amazonaws.com/bucket/achievement.jpg",
    });

    const response = await request(app)
      .post("/api/profile/certificate")
      .attach("file", Buffer.from("dummy file data"), { filename: "certificate.jpg", contentType: "image/jpeg" })
      .field("user_id", "1");

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("✅ Uploaded successfully");
  });

  test("Fail upload with invalid user ID", async () => {
    const response = await request(app)
      .post("/api/profile/certificate")
      .field("user_id", "abc");

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Invalid user ID");
  });

  // ✅ Test Get Certificates
  test("Fetch certificates successfully", async () => {
    Achievement.findAll.mockResolvedValue([{ id: 1, user_id: 1, image_url: "https://s3.amazonaws.com/bucket/certificate.jpg" }]);

    const response = await request(app).get("/api/profile/certificates/1");

    expect(response.status).toBe(200);
    expect(response.body.achievements).toHaveLength(1);
  });

  test("Handle no certificates found", async () => {
    Achievement.findAll.mockResolvedValue([]);

    const response = await request(app).get("/api/profile/certificates/99");

    expect(response.status).toBe(404);
    expect(response.body.message).toBe("No certificates found for this user.");
  });
});
