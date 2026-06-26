import Workout from './workoutModel.js';
import Category from '../categoria/categoryModel.js';
import Comment from '../comentarios/commentsModel.js';
import UserWorkout from '../userWorkout/userWorkoutModel.js';
import User from '../user/userModel.js';

export const getAllCategories = async () => {
    return await Category.findAll();
};

export const createWorkout = async (workoutData, userId, file) => {
    const { title, description, video_url, category_id } = workoutData;
    
    if (!title || !description || !video_url || !category_id) {
        throw new Error("Todos os campos obrigatórios devem ser preenchidos.");
    }

    const capa = file ? file.filename : null;

    return await Workout.create({
        title,
        description,
        video_url,
        category_id,
        capa,
        created_by: userId,
    });
};

export const listAllWorkouts = async () => {
    return await Workout.findAll({
        include: [
            { model: Category, as: "category" },
            { model: User, as: "creator" }
        ],
    });
};

export const getWorkoutById = async (id) => {
    const workout = await Workout.findByPk(id, {
        include: [
            { model: Category, as: "category" },
            { model: User, as: "creator" }
        ],
    });
    if (!workout) {
        throw new Error("Treino não encontrado.");
    }
    return workout;
};

export const deleteWorkout = async (id, userId) => {
    const workout = await Workout.findByPk(id);
    if (!workout) {
        throw new Error("Treino não encontrado.");
    }

    if (workout.created_by !== userId) {
        throw new Error("Você não tem permissão para excluir este treino.");
    }

    // Remover registros dependentes manualmente para evitar erros de FK
    await Comment.destroy({ where: { workout_id: id } });
    await UserWorkout.destroy({ where: { workout_id: id } });

    await workout.destroy();
};
