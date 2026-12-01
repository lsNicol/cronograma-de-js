import http from "node:http";
import { randomUUID } from "node:crypto";

function aplicarCors(res) {
  res.setHeader("X-Request-Id", randomUUID());
  res.setHeader("Access-Control-Allow-Origin", "http://localhost:5500");
  res.setHeader("Access-Control-Expose-Headers", "X-Request-Id");
}

const server = http.createServer(async (req, res) => {
  aplicarCors(res);
  const url = new URL(req.url, "http://localhost");
  if (req.method === "OPTIONS"){
    res.writeHead(204, {
      "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-Meu-Header",
      "Access-Control-Max-Age": "600",
    });
    res.end();
    return;
  }
  if (req.method === "GET"){
    if (url.pathname === "/echo"){
      const header = {"Content-type": "application/json; charset=utf-8"};
      res.writeHead(200, header);
      res.end(JSON.stringify({
        "metodo": req.method,
        "url": url.pathname,
        "query": url.search,
        "headers": req.headers,
      }));
    }
    else{
      const header = {"Content-type": "application/json; charset=utf-8"};
      res.writeHead(404, header);
      res.end(JSON.stringify({"erro": "Caminho não encontrado"}));
      return;
    }
  }
  else if (req.method === "POST" || req.method === "PUT"){
    if (url.pathname != "/echo"){
      const header = {"Content-type": "application/json; charset=utf-8"};
      res.writeHead(404, header);
      res.end(JSON.stringify({"erro": "Caminho não encontrado"}));
      return;
    }

    let body = "";
    for await (const chunk of req)
      body += chunk;
    console.log(body);
    res.writeHead(200, { "Content-type": "application/json;charset=utf-8" });
    res.end(JSON.stringify({
      "metodo": req.method,
      "url": url.pathname,
      "query": url.search,
      "headers": req.headers,
      "body": JSON.parse(body),
    }));
  }
  else {
    const header = {"Content-type": "application/json; charset=utf-8"};
    res.writeHead(404, header);
    res.end(JSON.stringify({"erro": "Rota invalida"}));
    return;
  }
});
server.listen(3000, "localhost", () => console.log("API aberta em http://localhost:3000"));
