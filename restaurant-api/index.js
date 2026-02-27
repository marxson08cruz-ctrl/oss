const http = require('http');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'restaurants.json');

// Ensure data directory and file
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', 'utf8');

function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (err) {
    return [];
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function sendJSON(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

function collectRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

function createServerHandler() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const segments = url.pathname.split('/').filter(Boolean);

    // CORS preflight
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      });
      return res.end();
    }

    res.setHeader('Access-Control-Allow-Origin', '*');

    if (segments[0] !== 'restaurants') {
      return sendJSON(res, 404, { error: 'Not found' });
    }

    const id = segments[1] ? Number(segments[1]) : null;

    if (req.method === 'GET' && segments.length === 1) {
      const data = readData();
      return sendJSON(res, 200, data);
    }

    if (req.method === 'GET' && segments.length === 2) {
      const data = readData();
      const item = data.find(r => r.id === id);
      if (!item) return sendJSON(res, 404, { error: 'Not found' });
      return sendJSON(res, 200, item);
    }

    if (req.method === 'POST' && segments.length === 1) {
      const body = await collectRequestBody(req);
      let payload;
      try {
        payload = JSON.parse(body);
      } catch (err) {
        return sendJSON(res, 400, { error: 'Invalid JSON' });
      }
      if (!payload.name || !payload.address) {
        return sendJSON(res, 400, { error: 'Missing fields: name and address required' });
      }
      const data = readData();
      const nextId = data.length ? Math.max(...data.map(d => d.id)) + 1 : 1;
      const item = { id: nextId, name: payload.name, address: payload.address };
      data.push(item);
      writeData(data);
      return sendJSON(res, 201, item);
    }

    if (req.method === 'PUT' && segments.length === 2) {
      const body = await collectRequestBody(req);
      let payload;
      try {
        payload = JSON.parse(body);
      } catch (err) {
        return sendJSON(res, 400, { error: 'Invalid JSON' });
      }
      const data = readData();
      const idx = data.findIndex(r => r.id === id);
      if (idx === -1) return sendJSON(res, 404, { error: 'Not found' });
      data[idx] = { id, name: payload.name || data[idx].name, address: payload.address || data[idx].address };
      writeData(data);
      return sendJSON(res, 200, data[idx]);
    }

    if (req.method === 'DELETE' && segments.length === 2) {
      const data = readData();
      const idx = data.findIndex(r => r.id === id);
      if (idx === -1) return sendJSON(res, 404, { error: 'Not found' });
      const removed = data.splice(idx, 1)[0];
      writeData(data);
      return sendJSON(res, 200, removed);
    }

    return sendJSON(res, 405, { error: 'Method not allowed' });
  });
}

function startServer(port = 3000) {
  const server = createServerHandler();
  return new Promise((resolve, reject) => {
    server.listen(port, () => {
      const actualPort = server.address().port;
      console.log(`Server running on port ${actualPort}`);
      resolve({ server, port: actualPort });
    });
    server.on('error', reject);
  });
}

function stopServer(server) {
  return new Promise((resolve, reject) => {
    server.close(err => (err ? reject(err) : resolve()));
  });
}

module.exports = { startServer, stopServer, DATA_FILE };

// If run directly, start on default port
if (require.main === module) {
  startServer(process.env.PORT || 3000).catch(err => {
    console.error(err);
    process.exit(1);
  });
}
