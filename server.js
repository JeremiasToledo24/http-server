const http = require('node:http');
const { URL } = require('node:url');
const database = require('./database');

const hostname = '127.0.0.1';
const port = 3000;

function readJson(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => (body += chunk.toString()));
        req.on('end', () => {
            try {
                resolve(JSON.parse(body || '{}'));
            } catch {
                reject(new Error('Invalid JSON'));
            }
        });
    });
}

function sendJson(res, status, payload) {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(payload));
}

function requireFields(obj, fields) {
    return fields.every(f => obj[f] != null && obj[f] !== '');
}

const server = http.createServer(async (req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Preflight request
    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    try {
        const { method } = req;
        const parsedUrl = new URL(`http://${req.headers.host ?? hostname}${req.url}`);
        const pathname = parsedUrl.pathname;

        // GET /users
        if (method === 'GET' && pathname === '/users') {
            const query = database.prepare('SELECT * FROM users ORDER BY id');
            const users = query.all();
            return sendJson(res, 200, users);
        }

        // GET /users/:id
        if (method === 'GET' && pathname.startsWith('/users/')) {
            const id = Number(pathname.split('/')[2]);
            if (!Number.isInteger(id)) return sendJson(res, 400, { error: 'Invalid user ID' });

            const query = database.prepare('SELECT * FROM users WHERE id = ?');
            const user = query.get(id);

            if (!user) return sendJson(res, 404, { error: 'User not found' });
            return sendJson(res, 200, user);
        }

        // POST /users  
        if (method === 'POST' && pathname === '/users') {
            let newUser;
            try {
                newUser = await readJson(req);
            } catch {
                return sendJson(res, 400, { error: 'Invalid JSON format' });
            }

            if (!requireFields(newUser, ['first_name', 'last_name', 'email', 'password'])) {
                return sendJson(res, 400, { error: 'Missing required fields' });
            }

            const findByEmail = database.prepare('SELECT id FROM users WHERE email = ?');
            const existing = findByEmail.get(newUser.email);
            if (existing) {
                return sendJson(res, 409, { error: 'Email already exists' });
            }

            const insert = database.prepare(`
    INSERT INTO users (first_name, last_name, email, password)
    VALUES (?, ?, ?, ?)
  `);

            const info = insert.run(newUser.first_name, newUser.last_name, newUser.email, newUser.password);

            const getById = database.prepare('SELECT * FROM users WHERE id = ?');
            const created = getById.get(info.lastInsertRowid);

            return sendJson(res, 201, created);
        }

        // PUT /users/:id (update por id, parcial)
        if (method === 'PUT' && pathname.startsWith('/users/')) {
            const id = Number(pathname.split('/')[2]);
            if (!Number.isInteger(id)) return sendJson(res, 400, { error: 'Invalid user ID' });

            let updatedData;
            try {
                updatedData = await readJson(req);
            } catch {
                return sendJson(res, 400, { error: 'Invalid JSON' });
            }

            const getById = database.prepare('SELECT * FROM users WHERE id = ?');
            const existing = getById.get(id);
            if (!existing) return sendJson(res, 404, { error: 'User not found' });

            const { id: _ignored, ...safe } = updatedData;

            const updateById = database.prepare(`
        UPDATE users
        SET
          first_name = COALESCE(?, first_name),
          last_name  = COALESCE(?, last_name),
          email      = COALESCE(?, email),
          password   = COALESCE(?, password)
        WHERE id = ?
      `);

            updateById.run(
                safe.first_name ?? null,
                safe.last_name ?? null,
                safe.email ?? null,
                safe.password ?? null,
                id
            );

            const updated = getById.get(id);
            return sendJson(res, 200, updated);
        }

        return sendJson(res, 404, { error: 'Route not found' });
    } catch (error) {
        console.error('Server error:', error);
        return sendJson(res, 500, { error: 'Internal server error' });
    }
});

server.listen(port, hostname, () => {
    console.log(`Server running at http://${hostname}:${port}/`);
});