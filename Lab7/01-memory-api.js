// Student management API with in-memory CRUD for each module.
// Run: node 01-memory-api.js -> http://localhost:3004
// Routes: /students, /teachers, /attendance, /marks
const http = require('node:http');

const db = {
  students: [],
  teachers: [],
  attendance: [],
  marks: [],
};
const nextId = { students: 1, teachers: 1, attendance: 1, marks: 1 };

const server = http.createServer(async (req, res) => {
  const send = (status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
  };

  const match = req.url.match(/^\/(students|teachers|attendance|marks)(?:\/(\d+))?$/);
  if (!match) return send(404, { error: 'Not found' });

  const moduleName = match[1];
  const id = match[2] ? Number(match[2]) : null;
  const items = db[moduleName];

  if (req.method === 'GET' && id === null) return send(200, items);

  if (req.method === 'GET' && id !== null) {
    const item = items.find((entry) => entry.id === id);
    return item ? send(200, item) : send(404, { error: 'Not found' });
  }

  if (req.method === 'POST' || req.method === 'PUT') {
    if ((req.method === 'POST' && id !== null) || (req.method === 'PUT' && id === null)) {
      return send(405, { error: 'Method not allowed' });
    }

    let data;
    try {
      let raw = '';
      for await (const chunk of req) {
        raw += chunk;
        if (Buffer.byteLength(raw) > 65536) return send(413, { error: 'Too large' });
      }
      data = JSON.parse(raw);
    } catch (error) {
      if (error instanceof SyntaxError) return send(400, { error: 'Invalid JSON' });
      console.error(error);
      return send(500, { error: 'Server error' });
    }

    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return send(400, { error: 'Request body must be a JSON object' });
    }
    if ((moduleName === 'students' || moduleName === 'teachers') &&
        (typeof data.name !== 'string' || !data.name.trim())) {
      return send(400, { error: 'name required' });
    }

    if (req.method === 'POST') {
      const item = { ...data, id: nextId[moduleName]++ };
      items.push(item);
      return send(201, item);
    }

    const item = items.find((entry) => entry.id === id);
    if (!item) return send(404, { error: 'Not found' });
    Object.assign(item, data, { id });
    return send(200, item);
  }

  if (req.method === 'DELETE' && id !== null) {
    const index = items.findIndex((entry) => entry.id === id);
    if (index === -1) return send(404, { error: 'Not found' });
    return send(200, items.splice(index, 1)[0]);
  }

  send(405, { error: 'Method not allowed' });
});

server.listen(3004, () => console.log('Student management API: http://localhost:3004'));
