const request = require("supertest");
const { clearDatabase } = require("../db.connection");
const app = require("..");
const { default: mongoose } = require("mongoose");
const testAgent = request(app);

describe("lab testing:", () => {
  afterAll(async () => {
    await clearDatabase();
  });

  let user1 = {
    name: "Mohamed",
    email: "elserougy@test.com",
    password: "1234",
  };
  let user2 = { name: "Amr", email: "Amr@test.com", password: "5678" };

  describe("users routes:", () => {
    it("POST /user/signup :should respond with 201 and the new user", async () => {
      let res = await testAgent.post("/user/signup").send(user1);
      expect(res.status).toBe(201);
      expect(res.body.data.email).toEqual(user1.email);
      expect(res.body.data.name).toEqual(user1.name);
    });

    it("GET /user/search :should respond with the correct user with the name requested", async () => {
      // Note: user name must be sent in request query not request params
      let res = await testAgent.get("/user/search").query({ name: "Mohamed" });
      expect(res.status).toBe(200);
      expect(res.body.data.name).toEqual(user1.name);
    });
    it("GET /user/search with invalid name :should respond with status 404 and the message", async () => {
      let res = await testAgent
        .get("/user/search")
        .query({ name: "eldoksh mamdoh nasralah" });
      expect(res.status).toBe(404);
      expect(res.body.message).toContain(`There is no user with name`);
    });
  });

  describe("todos routes:", () => {
    let id, token;
    beforeAll(async () => {
      await testAgent.post("/user/signup").send(user1);
      await testAgent.post("/user/signup").send(user2);
      let res = await testAgent.post("/user/login").send(user1);
      token = res.body.data;
      let todoRes = await testAgent
        .post("/todo")
        .send({ title: "sleep ya man" })
        .set({ authorization: token });
      id = todoRes.body.data._id;
    });

    it("PATCH /todo/ with id only :should respond with res status 400 and a message", async () => {
      let res = await testAgent
        .patch("/todo/" + id)
        .set({ authorization: token })
        .send({});
      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(
        /must provide title and id to edit todo/i
      );
    });
    it("PATCH /todo/ with id and title :should respond with status 200 and the new todo", async () => {
      let res = await testAgent
        .patch("/todo/" + id)
        .set({ authorization: token })
        .send({ title: "play domino" });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe("play domino");
    });

    it("GET  /todo/user :should respond with the user's all todos", async () => {
      let res = await testAgent.get("/todo/user").set({ authorization: token });
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].title).toBe("play domino");
    });
    it("GET  /todo/user for a user hasn't any todo, :should respond with status 200 and a message", async () => {
      let resLogin = await testAgent.post("/user/login").send(user2);
      let token2 = resLogin.body.data;

      let res = await testAgent
        .get("/todo/user")
        .set({ authorization: token2 });

      expect(res.status).toBe(200);
      expect(res.body.message).toMatch(/Couldn't find any todos/i);
    });
  });
});
