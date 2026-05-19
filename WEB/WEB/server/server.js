//server.js

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

//Favoritos

let serverFavorites = [];

app.get('/api/favorites', (req, res) => {
  res.json(serverFavorites);
});

app.post('/api/favorites/:code', (req, res) => {
  const { code } = req.params;
  if (!serverFavorites.includes(code)) {
    serverFavorites.push(code);
  }
  res.json({ ok: true, favorites: serverFavorites });
});

app.delete('/api/favorites/:code', (req, res) => {
  serverFavorites = serverFavorites.filter(c => c !== req.params.code);
  res.json({ ok: true, favorites: serverFavorites });
});

//SSE pais em destaque

//Lista de factos para emitir de vez em quando
const destaques = [
  { nome: 'Portugal', facto: 'tem a maior costa da Península Ibérica.' },
  { nome: 'Japão', facto: 'é composto por mais de 6.800 ilhas.' },
  { nome: 'Brasil', facto: 'é o 5.º maior país do mundo em área.' },
  { nome: 'Canadá', facto: 'tem a maior linha costeira de qualquer país.' },
  { nome: 'Islândia', facto: 'funciona com quase 100% de energia renovável.' },
  { nome: 'Singapura', facto: 'é um dos países mais densos do mundo.' },
  { nome: 'Noruega', facto: 'tem o maior fundo soberano do mundo.' },
  { nome: 'Nova Zelândia', facto: 'foi o primeiro país a dar voto às mulheres, em 1893.' },
];

const clients = new Set();

app.get('/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  clients.add(res);
  console.log(`[SSE] Cliente ligado. Total: ${clients.size}`);

  //Envia um destaque imediatamente
  const destaque = destaques[Math.floor(Math.random() * destaques.length)];
  res.write(`event: destaque\ndata: ${JSON.stringify(destaque)}\n\n`);

  req.on('close', () => {
    clients.delete(res);
    console.log(`[SSE] Cliente desligado. Total: ${clients.size}`);
  });
});

//Manda um destaque novo a cada 30 segundos
setInterval(() => {
  if (clients.size === 0) return;
  const destaque = destaques[Math.floor(Math.random() * destaques.length)];
  const msg = `event: destaque\ndata: ${JSON.stringify(destaque)}\n\n`;
  clients.forEach(res => res.write(msg));
  console.log(`[SSE] Destaque emitido para ${clients.size} cliente(s):`, destaque.nome);
}, 30_000);

app.listen(PORT, () => {
  console.log(`✅ Servidor a correr em http://localhost:${PORT}`);
});
