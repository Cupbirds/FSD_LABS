// Lab 3 e-commerce API with JSON-file persistence.
// Run: node server.js -> http://localhost:3004

const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const dataFile = path.join(__dirname, 'products.json');
const port = 3004;

async function readProducts() {
  return JSON.parse(await fs.readFile(dataFile, 'utf8'));
}

async function saveProducts(products) {
  await fs.writeFile(dataFile, `${JSON.stringify(products, null, 2)}\n`);
}

function reply(res, code, body) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let text = '';
    req.on('data', (chunk) => (text += chunk));
    req.on('end', () => {
      try {
        resolve(JSON.parse(text));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
  });
}

function isValidProduct(product) {
  return (
    typeof product.name === 'string' &&
    product.name.trim() !== '' &&
    typeof product.category === 'string' &&
    product.category.trim() !== '' &&
    Number.isFinite(product.price) &&
    product.price >= 0
  );
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const match = url.pathname.match(/^\/products(?:\/(\d+))?$/);
  if (!match) return reply(res, 404, { error: 'Route not found' });

  const id = match[1] ? Number(match[1]) : null;

  try {
    const products = await readProducts();

    if (req.method === 'GET' && id === null) {
      return reply(res, 200, products);
    }

    if (req.method === 'GET' && id !== null) {
      const product = products.find((item) => item.id === id);
      return product
        ? reply(res, 200, product)
        : reply(res, 404, { error: 'Product not found' });
    }

    if (req.method === 'POST' && id === null) {
      const data = await readBody(req);
      if (!isValidProduct(data)) {
        return reply(res, 400, { error: 'Name, category, and non-negative price are required' });
      }

      const product = {
        id: products.reduce((highest, item) => Math.max(highest, item.id), 0) + 1,
        name: data.name.trim(),
        category: data.category.trim(),
        price: data.price,
      };
      products.push(product);
      await saveProducts(products);
      return reply(res, 201, product);
    }

    if (req.method === 'PUT' && id !== null) {
      const data = await readBody(req);
      if (!isValidProduct(data)) {
        return reply(res, 400, { error: 'Name, category, and non-negative price are required' });
      }

      const index = products.findIndex((item) => item.id === id);
      if (index === -1) return reply(res, 404, { error: 'Product not found' });

      products[index] = {
        id,
        name: data.name.trim(),
        category: data.category.trim(),
        price: data.price,
      };
      await saveProducts(products);
      return reply(res, 200, products[index]);
    }

    if (req.method === 'DELETE' && id !== null) {
      const index = products.findIndex((item) => item.id === id);
      if (index === -1) return reply(res, 404, { error: 'Product not found' });

      const [deleted] = products.splice(index, 1);
      await saveProducts(products);
      return reply(res, 200, deleted);
    }

    return reply(res, 405, { error: 'Method not allowed' });
  } catch (error) {
    if (error.message === 'Invalid JSON') {
      return reply(res, 400, { error: error.message });
    }
    console.error(error);
    return reply(res, 500, { error: 'Could not read or save products' });
  }
});

server.listen(port, () => console.log(`E-commerce API running at http://localhost:${port}`));
