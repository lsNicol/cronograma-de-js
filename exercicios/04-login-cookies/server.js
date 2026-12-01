import http from "node:http";
import fs from "node:fs";

const sessoes = {};
let proximoToken = 1000;

function lerCookies(req) {
  const cookies = {};
  const header = req.headers.cookie;
  if (!header) return cookies;
  for (const par of header.split("; ")) {
    const [nome, valor] = par.split("=");
    cookies[nome] = valor;
  }
  return cookies;
}

function usuarioLogado(req) {
  const { sessao } = lerCookies(req);
  return sessao ? sessoes[sessao] : undefined;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (req.method === "GET"){
    if (url.pathname === '/'){
      const rota = usuarioLogado(req) ? "/painel" : "/login";
      res.writeHead(302, { Location: rota });
      res.end();
    }
    else if (url.pathname === '/painel' || url.pathname === '/login'){
      if (url.pathname === '/painel' && !usuarioLogado(req)){
        res.writeHead(302, { Location: "/login" });
        res.end();
        return;
      }
      const arquivo = url.pathname === '/painel'? 'painel.html' : 'login.html';
      const conteudo = await fs.promises.readFile(arquivo);
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(conteudo);
    }
    else if (url.pathname === '/api/eu'){
      const sessao = usuarioLogado(req);
      res.writeHead(sessao ? 200 : 401, { "Content-Type": "application/json" });
      res.end(JSON.stringify(sessao ? { usuario: sessao.usuario } : { erro: "nao autenticado" }));
    }
    else {
      res.writeHead(404);
      res.end("Não encontrado");
    }
  } else if (req.method === "POST"){
    req.setEncoding("utf8");
    if (url.pathname === '/login'){
      let body = "";
      for await (const chunck of req)
        body+=chunck;
      const params = new URLSearchParams(body);
      const user = params.get("usuario");
      const senha = params.get("senha");
      const loginValido = user === "admin" && senha === "1234";
      if (!loginValido){
        res.writeHead(302, { Location: "/login?erro=1" });
        res.end();
        return;
      }

      const token = proximoToken++;
      sessoes[token] = {usuario: user};
      res.writeHead(302, { Location: "/painel", "Set-Cookie": `sessao=${token}; HttpOnly; Path=/; SameSite=Lax` });
      res.end();
    }
    else if (url.pathname === "/logout"){
      delete sessoes[lerCookies(req).sessao];
      res.writeHead(302, { Location: "/login", "Set-Cookie": "sessao=; Max-Age=0; Path=/" });
      res.end();
    }
    else {
      res.writeHead(404);
      res.end("Não encontrado");
    }
  } else {
    res.writeHead(405);
    res.end();
  }
});
server.listen(8080, "localhost", () => console.log("Server hospedado em http://localhost:8080"));
