import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

// Serve the demo from its own directory, even when launched from elsewhere.
const files = new Map([
  ['index.html', 'text/html'],
  ...['studio.css', 'previews.css'].map(name => [name, 'text/css']),
  ...['studio.js', 'icons.js', 'catalog.js', 'model.js', 'previews.js', 'demo.js']
    .map(name => [name, 'text/javascript']),
]);

const server = createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  const reply = (status, body, mime = 'text/plain') => {
    response.writeHead(status, {
      'Content-Type': mime + '; charset=utf-8',
      'Content-Length': Buffer.byteLength(body),
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  };
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.setHeader('Allow', 'GET, HEAD');
    return reply(405, 'Method not allowed');
  }
  const path = request.url.split('?', 1)[0];
  const name = path === '/' ? 'index.html' : path.slice(1);
  if (!path.startsWith('/') || !files.has(name)) return reply(404, 'Not found');
  try {
    const bytes = await readFile(new URL(name, import.meta.url));
    reply(200, bytes, files.get(name));
  } catch (error) {
    if (error.code === 'ENOENT') return reply(404, 'Not found');
    reply(500, 'Could not read this demo file');
  }
});

server.listen(4173, '127.0.0.1', () => {
  console.log('Studio Lens is ready at http://127.0.0.1:4173/');
});
