import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import importRouter from './routes/import.js';
import authRouter from './routes/auth.js';
import { initDatabase } from './services/db.service.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Database
try {
  initDatabase();
} catch (dbErr) {
  console.error("Database initialization failed on server startup:", dbErr);
}

// 1. Enable Security Headers via Helmet
app.use(helmet());

// 2. Enable CORS with specific origin/headers configuration
app.use(cors({
  origin: '*', // Allow all origins in dev environment
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Configure body parser with larger limits for processing large CSV payloads
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// 3. Define Rate Limiters for API routes
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP. Please try again later.' }
});

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Limit each IP to 20 CSV actions per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many upload attempts. Please try again after 15 minutes.' }
});

// Health Check API
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Mount Routes
app.use('/api/auth', apiLimiter, authRouter);
app.use('/api', uploadLimiter, importRouter);

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`=============================================`);
  console.log(` GrowEasy CRM CSV Importer Backend Running   `);
  console.log(` Port: ${PORT}                               `);
  console.log(` Environment: ${process.env.NODE_ENV || 'development'} `);
  console.log(`=============================================`);
});
