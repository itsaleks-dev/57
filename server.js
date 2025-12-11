const http = require("http");
const { router } = require("./routes");

function createServer() {
  return http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    router(req, res, url);
  });
}

module.exports = { createServer };
