const http = require("http");
const { createServer } = require("../server");

let server;
const PORT = 3000;

function makeRequest(options, body) {
  return new Promise((resolve) => {
    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => resolve({ status: res.statusCode, body: data }));
    });

    if (body) req.write(body);
    req.end();
  });
}

beforeAll((done) => {
  server = createServer();
  server.listen(PORT, done);
});

afterAll((done) => {
  server.close(done);
});

describe("HTTP Server Tests", () => {
  test("GET / returns Home page", async () => {
    const res = await makeRequest({ method: "GET", port: PORT, path: "/" });
    expect(res.status).toBe(200);
    expect(res.body).toContain("Home");
  });

  test("GET /about returns About page", async () => {
    const res = await makeRequest({
      method: "GET",
      port: PORT,
      path: "/about",
    });
    expect(res.status).toBe(200);
    expect(res.body).toContain("Learn more");
  });

  test("POST /submit returns form data", async () => {
    const body = "name=Alex&email=test@mail.com";

    const res = await makeRequest(
      {
        method: "POST",
        port: PORT,
        path: "/submit",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Content-Length": Buffer.byteLength(body),
        },
      },
      body
    );

    expect(res.status).toBe(200);
    expect(res.body).toContain("Form Submitted");
  });

  test("GET /nonexistent returns 404", async () => {
    const res = await makeRequest({
      method: "GET",
      port: PORT,
      path: "/wrong",
    });

    expect(res.status).toBe(404);
  });

  test("400 Invalid form data", async () => {
    const body = "name=&email=";

    const res = await makeRequest(
      {
        method: "POST",
        port: PORT,
        path: "/submit",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Content-Length": Buffer.byteLength(body),
        },
      },
      body
    );

    expect(res.status).toBe(400);
    expect(res.body).toContain("Invalid form data");
  });

  test("413 Payload Too Large", async () => {
    const bigBody = "a".repeat(2 * 1024 * 1024);

    const res = await makeRequest(
      {
        method: "POST",
        port: PORT,
        path: "/submit",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Content-Length": Buffer.byteLength(bigBody),
        },
      },
      bigBody
    );

    expect(res.status).toBe(413);
    expect(res.body).toContain("Payload Too Large");
  });

  test("405 Method Not Allowed", async () => {
    const res = await makeRequest({
      method: "PUT",
      port: PORT,
      path: "/",
    });

    expect(res.status).toBe(405);
    expect(res.body).toContain("Method Not Allowed");
  });

  test("500 Internal Server Error (simulate)", async () => {
    const res = await makeRequest({
      method: "GET",
      port: PORT,
      path: "/cause-error",
    });

    expect(res.status).toBe(500);
    expect(res.body).toContain("Server Error");
  });
});
