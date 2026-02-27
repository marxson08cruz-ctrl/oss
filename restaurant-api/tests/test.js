const http = require('http');
const assert = require('assert');
const { startServer, stopServer, DATA_FILE } = require('../index');
const fs = require('fs');

async function request(options, body) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, res => {
      let data = '';
      res.on('data', c => (data += c));
      res.on('end', () => {
        try {
          const json = data ? JSON.parse(data) : null;
          resolve({ status: res.statusCode, body: json });
        } catch (err) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

(async () => {
  // make sure data file is clean
  if (fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', 'utf8');

  const { server, port } = await startServer(0); // 0 => random free port

  try {
    // GET empty
    let res = await request({ hostname: '127.0.0.1', port, path: '/restaurants', method: 'GET' });
    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual(res.body, []);

    // POST create
    res = await request({ hostname: '127.0.0.1', port, path: '/restaurants', method: 'POST', headers: { 'Content-Type': 'application/json' } }, { name: 'T1', address: 'A1' });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.id, 1);

    // GET list
    res = await request({ hostname: '127.0.0.1', port, path: '/restaurants', method: 'GET' });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.length, 1);

    // PUT update
    res = await request({ hostname: '127.0.0.1', port, path: '/restaurants/1', method: 'PUT', headers: { 'Content-Type': 'application/json' } }, { name: 'T1-upd' });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.name, 'T1-upd');

    // DELETE
    res = await request({ hostname: '127.0.0.1', port, path: '/restaurants/1', method: 'DELETE' });
    assert.strictEqual(res.status, 200);

    // GET empty again
    res = await request({ hostname: '127.0.0.1', port, path: '/restaurants', method: 'GET' });
    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual(res.body, []);

    console.log('All tests passed');
  } catch (err) {
    console.error('Test failed:', err);
    process.exitCode = 1;
  } finally {
    await stopServer(server);
  }
})();
