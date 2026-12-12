const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = __dirname;
const port = Number(process.env.PORT || 4173);
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
function send(res, status, body) { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type' }); res.end(JSON.stringify(body)); }
function git(args) { return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); }
function productImages(product) { return Array.isArray(product.images) && product.images.length ? product.images : (product.image ? [product.image] : []); }
function imagePath(product, index, source) {
  if (typeof source !== 'string' || !source.startsWith('data:')) return source;
  const match = source.match(/^data:image\/(webp|png|jpeg|jpg);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) throw Error(`Unsupported image format for ${product.name || product.id || 'product'}.`);
  const extension = match[1] === 'jpg' ? 'jpg' : match[1];
  const safeId = String(product.id || product.name || 'product').replace(/[^a-z0-9_-]/gi, '-');
  const directory = path.join(root, 'assets', 'products');
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, `${safeId}-${index + 1}.${extension}`), Buffer.from(match[2], 'base64'));
  return `assets/products/${safeId}-${index + 1}.${extension}`;
}
function externalizeImages(products) {
  return products.map(product => {
    const images = productImages(product).map((source, index) => imagePath(product, index, source));
    return { ...product, images, image: images[0] || '' };
  });
}
function existingCatalogue() {
  const file = path.join(root, 'data', 'products.json');
  try { const products = JSON.parse(fs.readFileSync(file, 'utf8')); return Array.isArray(products) ? products : []; }
  catch { return []; }
}
function mergeCatalogue(incoming) {
  const merged = existingCatalogue();
  for (const product of incoming) {
    const index = merged.findIndex(existing => String(existing.id) === String(product.id));
    if (index >= 0) merged[index] = product;
    else merged.push(product);
  }
  return merged;
}
function publish(products) {
  if (!Array.isArray(products)) throw Error('The request must contain a product array.');
  const publishedProducts = externalizeImages(products);
  const catalogue = mergeCatalogue(publishedProducts);
  const file = path.join(root, 'data', 'products.json');
  const temp = file + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(catalogue, null, 2) + '\n', 'utf8');
  try {
    fs.copyFileSync(temp, file);
    fs.unlinkSync(temp);
    git(['add', '--', 'data/products.json', 'assets/products']);
    try { execFileSync('git', ['diff', '--cached', '--quiet', '--', 'data/products.json', 'assets/products'], { cwd: root, stdio: 'ignore' }); return { committed: false, commit: null, products: publishedProducts }; }
    catch (error) { if (error.status !== 1) throw error; }
    git(['commit', '--only', '-m', `Update catalogue: ${new Date().toISOString().slice(0, 10)}`, '--', 'data/products.json', 'assets/products']);
    return { committed: true, commit: git(['rev-parse', 'HEAD']), products: publishedProducts };
  } finally { if (fs.existsSync(temp)) fs.unlinkSync(temp); }
}
const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS' && req.url === '/api/publish') { res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' }); return res.end(); }
  if (req.method === 'POST' && req.url === '/api/publish') {
    let data = '';
    req.on('data', chunk => { data += chunk; if (data.length > 25 * 1024 * 1024) req.destroy(); });
    req.on('end', () => { try { send(res, 200, publish(JSON.parse(data))); } catch (error) { send(res, 500, { error: error.message || 'Publishing failed.' }); } });
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Method not allowed.' });
  const requested = decodeURIComponent((req.url || '/').split('?')[0]);
  const file = path.resolve(root, requested === '/' ? 'index.html' : requested.replace(/^\/+/, ''));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return send(res, 404, { error: 'Not found.' });
  res.writeHead(200, { 'Content-Type': mime[path.extname(file).toLowerCase()] || 'application/octet-stream' });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file).pipe(res);
});
server.listen(port, '127.0.0.1', () => console.log(`The Gifting Lamp admin: http://127.0.0.1:${port}/admin.html`));
