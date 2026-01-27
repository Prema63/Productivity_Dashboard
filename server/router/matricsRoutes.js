import express from 'express';
import { getMetrics, getStationMetrics, getFactoryMetrics } from '../controller/matricsController.js';

const router = express.Router();

router.get('/', getMetrics);
router.get('/station/:stationId', getStationMetrics);
router.get('/factory', getFactoryMetrics);

export default router;