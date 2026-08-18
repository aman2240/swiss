const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;

// Replace with your actual Render URL after first deploy, or set as env var on Render
// e.g. SELF_URL=https://dr-swiss.onrender.com
const SELF_URL = process.env.SELF_URL || '';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

const server = http.createServer((req, res) => {
  // Health check endpoint for self-ping
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('OK');
  }

  // Serve static files
  let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
  const ext = path.extname(filePath).toLowerCase();

  fs.readFile(filePath, (err, data) => {
    if (err) {
      // Fallback to index.html for SPA-style routing
      fs.readFile(path.join(__dirname, 'index.html'), (err2, data2) => {
        if (err2) {
          res.writeHead(500);
          return res.end('Server Error');
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(data2);
      });
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);

  // Self-ping every 10 minutes to prevent Render free tier from sleeping
  if (SELF_URL) {
    const pingInterval = setInterval(() => {
      http.get(`${SELF_URL}/health`, (r) => {
        console.log(`[ping] ${SELF_URL}/health -> ${r.statusCode}`);
      }).on('error', (e) => {
        console.error(`[ping] failed: ${e.message}`);
      });
    }, 10 * 60 * 1000);

    // Keep the process alive even if there are no active connections
    pingInterval.unref();
  }
});
