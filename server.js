"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "127.0.0.1";
const CSV_PATH = process.env.CSV_PATH || "C:\\Users\\Prince\\Downloads\\Transacta Banking Behavior Analytics and Insights.csv";
const ROOT = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png"
};

let cachedRows = null;

function parseCsvLine(line) {
  const values = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const next = line[i + 1];

    if (char === "\"") {
      if (inQuotes && next === "\"") {
        current += "\"";
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      values.push(current);
      current = "";
    } else {
      current += char;
    }
  }

  values.push(current);
  return values;
}

async function loadData() {
  if (cachedRows) {
    return cachedRows;
  }

  const csv = await fs.promises.readFile(CSV_PATH, "utf8");
  const lines = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean);
  const headers = parseCsvLine(lines[0]);

  cachedRows = lines.slice(1).map((line) => {
    const values = parseCsvLine(line);
    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index] || "";
    });
    return row;
  });

  return cachedRows;
}

async function sendJson(res, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(200, { "Content-Type": MIME_TYPES[".json"] });
  res.end(body);
}

async function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME_TYPES[ext] || "application/octet-stream";
  const data = await fs.promises.readFile(filePath);
  res.writeHead(200, { "Content-Type": type });
  res.end(data);
}

function notFound(res) {
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found");
}

function serverError(res, error) {
  res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({ error: error.message }));
}

function createServer() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host}`);

      if (url.pathname === "/api/transactions") {
        const rows = await loadData();
        return sendJson(res, rows);
      }

      const relativePath = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
      const safePath = path.normalize(relativePath);
      const filePath = path.join(ROOT, safePath);

      if (!filePath.startsWith(ROOT)) {
        return notFound(res);
      }

      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        return notFound(res);
      }

      return sendFile(res, filePath);
    } catch (error) {
      return serverError(res, error);
    }
  });
}

if (require.main === module) {
  createServer().listen(PORT, HOST, () => {
    console.log(`Dashboard running at http://${HOST}:${PORT}`);
    console.log(`Reading data from: ${CSV_PATH}`);
  });
}

module.exports = { createServer, loadData, CSV_PATH };
