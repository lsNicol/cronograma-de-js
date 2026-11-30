import fs from "node:fs";
import http from "node:http";

const produtos = JSON.parse(fs.readFileSync("produtos.json"));
const montarDados = (pg = 1, lm = 5) => {
  const inicio = ( pg-1 ) * lm;
  return {
    "total": produtos.length,
    "page": pg,
    "limit": lm,
    "itens": produtos.slice(inicio, inicio+lm)
  }
}

const toInt = (valor, padrao, min, max) => {
  if (valor === null) return padrao; // parâmetro não veio

  const num = Number(valor);
  if (!Number.isInteger(num) || num < min || num > max)
    return null;

  return num;
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (req.method === "GET"){
    if (url.pathname === '/'){
      const conteudo = await fs.promises.readFile("index.html");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(conteudo);
    } 
    else if (url.pathname === "/api/produtos") {
      const page = toInt(url.searchParams.get("page"), 1, 1, Infinity);
      const limit = toInt(url.searchParams.get("limit"), 5, 1, 20);
      if (page === null || limit === null){
        res.writeHead(400, {"Content-type": "application/json; charset=utf-8"});
        res.end(JSON.stringify({"erro": "parametro inválido!"}));
        return;
      }

      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      const conteudo = montarDados(page, limit);
      res.end(JSON.stringify(conteudo));
    }
  }
});
server.listen(8080, "localhost", () =>
  console.log(`Servidor está ativo em http://localhost:8080`),
);
