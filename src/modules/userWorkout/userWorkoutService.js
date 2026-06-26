import UserWorkout from './userWorkoutModel.js';
import Workout from '../workout/workoutModel.js';
import Category from '../categoria/categoryModel.js';

export const logWorkout = async (userId, workoutId, completedAt = new Date()) => {
    const workout = await Workout.findByPk(workoutId);
    
    if (!workout) {
        throw new Error("Treino não encontrado.");
    }

    const log = await UserWorkout.create({
        user_id: userId,
        workout_id: workoutId,
        completed_at: completedAt
    });

    return log;
};

export const getUserWorkouts = async (userId) => {
    const logs = await UserWorkout.findAll({
        where: { user_id: userId },
        include: [{
            model: Workout,
            as: "workout",
            include: [{
                model: Category,
                as: "category"
            }]
        }],
        order: [['completed_at', 'DESC']]
    });
    return logs;
};

export const getUserProgress = async (userId) => {
    const logs = await UserWorkout.findAll({
        where: { user_id: userId },
        include: [{
            model: Workout,
            as: "workout",
            include: [{
                model: Category,
                as: "category"
            }]
        }]
    });

    const totalWorkouts = logs.length;
    
    const categoryBreakdown = {};
    let weeklyFrequency = 0;
    
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    logs.forEach(log => {
        // Category breakdown
        const categoryName = log.workout?.category?.name || 'Sem Categoria';
        categoryBreakdown[categoryName] = (categoryBreakdown[categoryName] || 0) + 1;

        // Weekly frequency
        if (new Date(log.completed_at) >= sevenDaysAgo) {
            weeklyFrequency++;
        }
    });

    return {
        totalWorkouts,
        categoryBreakdown,
        weeklyFrequency
    };
};

export const deleteLoggedWorkout = async (userId, logId) => {
    const log = await UserWorkout.findOne({
        where: { id: logId, user_id: userId }
    });

    if (!log) {
        throw new Error("Registro de treino não encontrado ou você não tem permissão.");
    }

    await log.destroy();
    return true;
};
