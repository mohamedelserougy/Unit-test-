import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

const handlers = [
  http.get("https://api.chucknorris.io/jokes/random", () => {
    return HttpResponse.json({ value: "our fake joke" });
  }),
  http.get("http://localhost:3000/heroes", () => {
    return HttpResponse.json([
      { id: 1, name: "Mohamed", strength: 80 },
      { id: 2, name: "Elserougy", strength: 95 },
    ]);
  }),
];

const server = setupServer(...handlers);

export default server;
