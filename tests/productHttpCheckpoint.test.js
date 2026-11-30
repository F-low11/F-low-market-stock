const request = require("supertest");
const database = require("../src/db");
const { createPasswordHash } = require("../src/middleware/auth");

describe("Week 7 owner PATCH checkpoint", () => {
  let db;
  let app;

  beforeAll(() => {
    db = database.openDatabase(":memory:");
    jest.spyOn(database, "openDatabase").mockReturnValue(db);
    app = require("../src/app");
    db.prepare("INSERT INTO users (id, name, password_hash, role) VALUES (1, ?, ?, ?)")
      .run("Checkpoint owner", createPasswordHash("checkpoint-demo"), "owner");
    db.prepare("INSERT INTO products (id, name, buy_price, selling_price) VALUES (1, ?, ?, ?)")
      .run("Sugar", 750, 900);
  });

  afterAll(() => {
    jest.restoreAllMocks();
    db.close();
  });

  test("an authenticated PATCH with a nonnumeric price returns 400 and preserves the price", async () => {
    const login = await request(app).post("/api/auth/login")
      .send({ id: 1, password: "checkpoint-demo" }).expect(200);

    const response = await request(app).patch("/api/products/1")
      .set("Authorization", "Bearer " + login.body.token)
      .send({ sellPrice: "abc" }).expect(400);

    expect(response.body.error).toMatch(/sellPrice/);
    expect(db.prepare("SELECT selling_price FROM products WHERE id = 1").get().selling_price).toBe(900);
  });
});
