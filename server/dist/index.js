"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const routes_1 = __importDefault(require("./routes"));
const pool_1 = require("./db/pool");
const app = (0, express_1.default)(), port = Number(process.env.PORT ?? 4000);
const origins = (process.env.CLIENT_ORIGIN ?? '').split(',').map(x => x.trim()).filter(Boolean);
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({ origin(origin, cb) { if (!origin || !origins.length || origins.includes(origin))
        return cb(null, true); cb(new Error('Origin not allowed')); } }));
app.use(express_1.default.json({ limit: '1mb' }));
app.use('/api', (0, express_rate_limit_1.default)({ windowMs: 900000, limit: 200 }));
app.get('/api/health', async (_req, res) => { try {
    await pool_1.pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
}
catch {
    res.status(503).json({ status: 'error', database: 'unavailable' });
} });
app.use('/api', routes_1.default);
app.use((err, _req, res, _next) => { console.error(err); res.status(500).json({ error: 'Internal server error' }); });
app.listen(port, () => console.log(`FitFuel API listening on ${port}`));
process.on('SIGTERM', async () => { await pool_1.pool.end(); process.exit(0); });
