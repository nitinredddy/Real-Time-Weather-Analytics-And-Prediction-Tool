import express from 'express';
import morgan from 'morgan';
import cors from 'cors';
import weatherRoutes from './routes/weather.js';

export const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Routes
app.use('/api/weather', weatherRoutes);

export default app;
