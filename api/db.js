const path = require("path");
const dotenv = require("dotenv");

// Load private settings from .env.local
dotenv.config({
    path: path.join(process.cwd(), ".env.local")
});

const mysql = require("mysql2/promise");
const fs = require("fs");

// Create database connection
const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    ssl: {
        ca: fs.readFileSync(
            path.join(process.cwd(), "ca.pem")
        )
    }
});

module.exports = db;