const http = require('node:http');
const { URL } = require('node:url');

const hostname = '127.0.0.1';
const port = 3000;
const users = [
    { id: 1, first_name: 'Jeremias', last_name: 'Toledo', email: "jeremias.toledo@outlook.com", password: 'password' },
    { id: 2, first_name: 'John', last_name: 'Doe', email: "john.doe@example.com", password: 'securepassword' },
    { id: 3, first_name: 'Solid', last_name: 'Snake', email: "solid.snake@fox.com", password: 'foxdie' }
];

const server = http.createServer((req, res) => {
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
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(users));
            return;
        }
        
        // GET /users/:id
        if (method === 'GET' && pathname.startsWith('/users/')) {
            const id = parseInt(pathname.split('/')[2]);
            if (isNaN(id)) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid user ID' }));
                return;
            }
            
            const user = users.find(u => u.id === id);
            if (user) {
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(user));
            } else {
                res.writeHead(404, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'User not found' }));
            }
            return;
        }
        
        // POST /users
        if (method === 'POST' && pathname === '/users') {
            let body = '';
            req.on('data', chunk => { body += chunk.toString(); });
            req.on('end', () => {
                try {
                    const newUser = JSON.parse(body);
                    
                    // Validación básica
                    if (!newUser.first_name || !newUser.last_name || !newUser.email) {
                        res.writeHead(400, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ error: 'Missing required fields' }));
                        return;
                    }
                    
                    // Generar ID único
                    const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
                    newUser.id = newId;
                    
                    users.push(newUser);
                    res.writeHead(201, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify(newUser));
                } catch (error) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Invalid JSON format' }));
                }
            });
            return;
        }
        
        // PUT /users/:id
        if (method === 'PUT' && pathname.startsWith('/users/')) {
            const id = parseInt(pathname.split('/')[2]);
            if (isNaN(id)) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid user ID' }));
                return;
            }
            
            let body = '';
            req.on('data', chunk => body += chunk.toString());
            req.on('end', () => {
                try {
                    const updatedData = JSON.parse(body);
                    const index = users.findIndex(u => u.id === id);
                    
                    if (index === -1) {
                        res.writeHead(404, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ error: 'User not found' }));
                        return;
                    }
                    
                    // Actualizar solo campos permitidos (no el ID)
                    const { id: _, ...safeUpdates } = updatedData;
                    users[index] = { ...users[index], ...safeUpdates };
                    
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify(users[index]));
                } catch (error) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Invalid JSON' }));
                }
            });
            return;
        }
        
        // DELETE /users/:id
        if (method === 'DELETE' && pathname.startsWith('/users/')) {
            const id = parseInt(pathname.split('/')[2]);
            if (isNaN(id)) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid user ID' }));
                return;
            }
            
            const index = users.findIndex(u => u.id === id);
            if (index === -1) {
                res.writeHead(404, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'User not found' }));
                return;
            }
            
            const deletedUser = users.splice(index, 1)[0];
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'User deleted', user: deletedUser }));
            return;
        }
        
        // Ruta no encontrada
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Route not found' }));
        
    } catch (error) {
        console.error('Server error:', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Internal server error' }));
    }
});

server.listen(port, hostname, () => {
    console.log(`Server running at http://${hostname}:${port}/`);
});