const { DatabaseSync } = require('node:sqlite');
const database = new DatabaseSync('database.db');

database.exec(`
  CREATE TABLE IF NOT EXISTS USERS(
    id INTEGER PRIMARY KEY,
    first_name TEXT,
    last_name TEXT,
    email TEXT UNIQUE,
    password TEXT
  ) STRICT
`);


module.exports = database;