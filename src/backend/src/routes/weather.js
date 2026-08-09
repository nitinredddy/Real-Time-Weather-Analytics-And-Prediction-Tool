import express from 'express';
import { createWeather, listWeather, getWeather, deleteWeather, fetchLiveWeather, getWeatherHistory, predictWeather } from '../controllers/weatherController.js';

const router = express.Router();

router.post('/', createWeather);
router.get('/', listWeather);
router.get('/:id', getWeather);
router.delete('/:id', deleteWeather);
router.get("/live/:city", fetchLiveWeather);
router.get("/history/:city", getWeatherHistory);
router.get("/predict/:city", predictWeather);

export default router;
