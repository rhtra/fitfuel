"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pool = void 0;
const pg_1 = require("pg");
if (!process.env.DATABASE_URL)
    throw new Error('DATABASE_URL is required');
exports.pool = new pg_1.Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_URL.includes('sslmode=require') ? { rejectUnauthorized: false } : undefined, max: 10 });
