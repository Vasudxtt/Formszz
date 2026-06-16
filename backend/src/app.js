import express from 'express';
import cors from 'cors';
import studentRoutes from './routes/studentRoutes.js';
import { UPLOAD_DIR } from './middleware/upload.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded photos statically at /uploads/<filename>
app.use('/uploads', express.static(UPLOAD_DIR));

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// API
app.use('/api/students', studentRoutes);

// 404 + error handling (must be last)
app.use(notFound);
app.use(errorHandler);

export default app;
