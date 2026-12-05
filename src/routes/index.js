import { Router } from 'express';
import { query } from '../config/db.js';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import healthRoutes from './healthRoutes.js';
import trackingRoutes from './trackingRoutes.js';
import reminderRoutes from './reminderRoutes.js';
import donorRoutes from './donorRoutes.js';
import { sendError, sendSuccess } from '../utils/respond.js';

const router = Router();

// GET /api/v1/health: is the server up, and can it reach the database?
router.get('/health', async (req, res) => {
  let database = 'connected';
  try {
    await query('SELECT 1');
  } catch {
    database = 'unreachable';
  }
  if (database !== 'connected') {
    return sendError(res, 503, 'DATABASE_UNREACHABLE', 'The server cannot reach the database');
  }
  sendSuccess(res, { data: { status: 'ok', database, time: new Date().toISOString() } });
});

// Each file sets its full paths (e.g. /auth/login), so they're all mounted at the root
router.use(authRoutes);
router.use(userRoutes);
router.use(healthRoutes);
router.use(trackingRoutes);
router.use(reminderRoutes);
router.use(donorRoutes);

export default router;
