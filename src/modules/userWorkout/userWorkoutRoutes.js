import express from 'express';
import * as userWorkoutController from './userWorkoutController.js';
import authMiddleware from '../../middlewares/auth.js';

const router = express.Router();

router.post('/workouts/log', authMiddleware, userWorkoutController.logWorkout);
router.get('/workouts/log', authMiddleware, userWorkoutController.getWorkoutLog);
router.get('/progress', authMiddleware, userWorkoutController.getProgress);
router.post('/workouts/log/:id/delete', authMiddleware, userWorkoutController.deleteLoggedWorkout);

export default router;
