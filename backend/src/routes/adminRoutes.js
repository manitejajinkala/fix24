import express from 'express';
import { getKPIs, assignWorker, getWorkers, getHeatmapData, triggerSLACheck } from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/kpis', protect, authorize('admin', 'supervisor'), getKPIs);
router.get('/workers', protect, authorize('admin', 'supervisor'), getWorkers);
router.get('/heatmap', protect, authorize('admin', 'supervisor'), getHeatmapData);
router.post('/assign', protect, authorize('admin', 'supervisor'), assignWorker);
router.post('/trigger-sla-check', protect, authorize('admin', 'supervisor'), triggerSLACheck);

export default router;
