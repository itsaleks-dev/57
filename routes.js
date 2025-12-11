const { generatePage, handlePostSubmit } = require("./utils");

function router(req, res, url) {
  try {
    const method = req.method;
    const path = url.pathname;

    if (method === "GET") {
      switch (path) {
        case "/":
          return send(
            res,
            200,
            generatePage("Home", "Welcome to the Home Page")
          );
        case "/about":
          return send(res, 200, generatePage("About", "Learn more about us"));
        case "/contact":
          return send(res, 200, generatePage("Contact", "Get in touch"));
        case "/cause-error":
          throw new Error("Simulated failure");
        default:
          return send(res, 404, generatePage("404", "Page Not Found"));
      }
    }

    if (method === "POST") {
      if (path === "/submit") {
        return handlePostSubmit(req, res);
      }
      return send(res, 404, generatePage("404", "Page Not Found"));
    }

    return send(res, 405, generatePage("405", "Method Not Allowed"));
  } catch (err) {
    return send(res, 500, "<h1>Server Error</h1>");
  }
}

function send(res, statusCode, html) {
  res.writeHead(statusCode, {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Length": Buffer.byteLength(html),
    "X-Content-Type-Options": "nosniff",
  });
  res.end(html);
}

module.exports = { router };
