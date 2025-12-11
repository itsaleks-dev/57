const querystring = require("querystring");

function generatePage(title, description) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${title}</title>
</head>
<body>
<h1>${title}</h1>
<p>${description}</p>
</body>
</html>`;
}

function sanitize(str) {
  return str.replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function handlePostSubmit(req, res) {
  let body = "";
  const MAX_SIZE = 1 * 1024 * 1024;
  let aborted = false;

  req.on("data", (chunk) => {
    if (aborted) return;

    body += chunk;

    if (body.length > MAX_SIZE) {
      aborted = true;
      res.writeHead(413, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<h1>Payload Too Large</h1>");
      req.removeAllListeners("data");
      req.removeAllListeners("end");
    }
  });

  req.on("end", () => {
    if (aborted) return;

    const parsed = querystring.parse(body);
    const name = sanitize(parsed.name || "");
    const email = sanitize(parsed.email || "");

    if (!name || !email) {
      res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
      return res.end("<h1>Invalid form data</h1>");
    }

    const html = `
<h1>Form Submitted</h1>
<p>Name: ${name}</p>
<p>Email: ${email}</p>`;

    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Length": Buffer.byteLength(html),
      "X-Content-Type-Options": "nosniff",
    });

    res.end(html);
  });

  req.on("error", () => {
    res.writeHead(500, { "Content-Type": "text/html" });
    res.end("<h1>Server Error</h1>");
  });
}

module.exports = { generatePage, handlePostSubmit };
