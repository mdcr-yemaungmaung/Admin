const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT_DIR = __dirname;

// Serve static assets from repository root (includes /css, /js, /shared, /shop, /design-systems)
app.use(
  express.static(ROOT_DIR, {
    index: 'index.html',
    extensions: ['html'],
    dotfiles: 'ignore',
  })
);

app.get('/favicon.ico', (_req, res) => res.status(204).end());

// SPA fallback for client-side routes without file extensions
app.get('*', (req, res) => {
  if (path.extname(req.path)) {
    return res.status(404).end();
  }
  return res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

const server = app.listen(PORT, HOST, () => {
  console.log(`EzBookNow Admin Console listening on http://${HOST}:${PORT}`);
});

function shutdown() {
  server.close(() => process.exit(0));
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
