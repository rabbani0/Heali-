// dev-api.js
// ----------------------------------------------------
// A lightweight native HTTP server to run the Vercel serverless function locally
// on port 3001.

import http from "http";
import * as dotenv from "dotenv";
import handler from "./api/watsonx.js";

// Load local environmental variables
dotenv.config();

const PORT = 3001;

const server = http.createServer(async (req, res) => {
  // CORS Headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(200);
    res.end("OK");
    return;
  }

  if (req.method === "POST" && req.url === "/api/watsonx") {
    let body = "";
    req.on("data", chunk => {
      body += chunk.toString();
    });

    req.on("end", async () => {
      try {
        const parsedBody = body ? JSON.parse(body) : {};

        // Construct mock VercelRequest
        const vercelReq = {
          method: req.method,
          headers: req.headers,
          body: parsedBody,
          query: {} // Mock query parameters if needed
        };

        // Construct mock VercelResponse
        const vercelRes = {
          statusCode: 200,
          headers: {},
          setHeader(name, value) {
            this.headers[name] = value;
            res.setHeader(name, value);
            return this;
          },
          status(code) {
            this.statusCode = code;
            res.statusCode = code;
            return this;
          },
          json(data) {
            res.writeHead(this.statusCode, {
              "Content-Type": "application/json",
              ...this.headers
            });
            res.end(JSON.stringify(data));
            return this;
          },
          send(data) {
            res.writeHead(this.statusCode, {
              "Content-Type": "text/plain",
              ...this.headers
            });
            res.end(data);
            return this;
          }
        };

        // Call the serverless function handler
        await handler(vercelReq, vercelRes);
      } catch (err) {
        console.error("Local Dev Server Error:", err);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: `Local Dev Server Error: ${err.message}` }));
      }
    });
  } else {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not Found");
  }
});

server.listen(PORT, () => {
  console.log(`\x1b[32m✔ Local watsonx.ai Dev API running at http://localhost:${PORT}/api/watsonx\x1b[0m`);
});
