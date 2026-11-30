import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { createReadStream } from "node:fs";
import { pipeline } from "stream/promises";

const server = http.createServer(async (req, res) => {
  const urlClean = path.join('.', req.url);
  if (req.method === "GET"){
    if (req.url === '/'){
      const conteudo = await fs.readFile("index.html");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(conteudo);
    }
  }
});
server.listen(8080, "localhost", () =>
  console.log(`Servidor está ativo em http://localhost:8080`),
);
