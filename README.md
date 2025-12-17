# Node.js HTTP Server

## Project Overview
- A minimal, pure Node.js HTTP server implementing REST API for user management using native SQLite Node.js module


## Features
- **CORS Support**: Cross-origin resource sharing enabled
- **JSON API**: All requests/responses in JSON format
- **Error Handling**: Proper HTTP status codes and error messages
- **SQLite Integration**: Lightweight database for data persistence

## User Object Schema

```json
{
  "id": 1,
  "first_name": "John",
  "last_name": "Doe",
  "email": "john.doe@example.com",
  "password": "securepassword"
}
```


## Installation & Usage

1. **Clone or create the project**
   ```bash
   mkdir node-server-mvp
   cd node-server-mvp
   ```

2. **Create server.js** with the provided code

3. **Run the server**
   ```bash
   node server.js
   ```

4. **Server starts at** `http://127.0.0.1:3000/`

## Testing with cURL

### Get all users
```bash
curl http://localhost:3000/users
```

### Get specific user
```bash
curl http://localhost:3000/users/1
```

### Create new user
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"first_name":"Alice","last_name":"Smith","email":"alice@example.com","password":"pass123"}'
```

### Update user
```bash
curl -X PUT http://localhost:3000/users/1 \
  -H "Content-Type: application/json" \
  -d '{"first_name":"UpdatedName"}'
```

## Development Notes

This is a minimal viable product (MVP) demonstrating:
- HTTP server creation with native Node.js
- REST API design patterns
- Request/response handling
- CORS implementation
- Error management
- SQLite Integration with insert, update, and query operations
