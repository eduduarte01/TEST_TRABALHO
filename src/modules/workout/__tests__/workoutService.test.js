import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as workoutService from '../workoutService.js';
import Workout from '../workoutModel.js';
import Category from '../../categoria/categoryModel.js';
import User from '../../user/userModel.js';

vi.mock('../workoutModel.js');
vi.mock('../../categoria/categoryModel.js');
vi.mock('../../user/userModel.js');


describe('workoutService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getAllCategories', () => {
        it('deve retornar todas as categorias', async () => {
            const mockCategories = [{ id: 1, name: 'Cardio' }];
            Category.findAll.mockResolvedValue(mockCategories);

            const categories = await workoutService.getAllCategories();

            expect(Category.findAll).toHaveBeenCalled();
            expect(categories).toEqual(mockCategories);
        });
    });

    describe('createWorkout', () => {
        it('deve criar um treino com sucesso', async () => {
            const workoutData = { title: 'Treino A', description: 'Desc', video_url: 'url', category_id: 1 };
            const userId = 1;
            const file = { filename: 'capa.png' };
            Workout.create.mockResolvedValue({ id: 1, ...workoutData, created_by: userId, capa: 'capa.png' });

            const workout = await workoutService.createWorkout(workoutData, userId, file);

            expect(Workout.create).toHaveBeenCalledWith({
                ...workoutData,
                capa: 'capa.png',
                created_by: userId
            });
            expect(workout.title).toBe('Treino A');
        });

        it('deve lançar erro se campos obrigatórios estiverem faltando', async () => {
            const workoutData = { title: 'Treino A' }; // Faltando outros campos
            await expect(workoutService.createWorkout(workoutData, 1, null))
                .rejects.toThrow('Todos os campos obrigatórios devem ser preenchidos.');
        });
    });

    describe('listAllWorkouts', () => {
        it('deve listar todos os treinos com categorias', async () => {
            const mockWorkouts = [{ id: 1, title: 'Treino A', category: { name: 'Cardio' } }];
            Workout.findAll.mockResolvedValue(mockWorkouts);

            const workouts = await workoutService.listAllWorkouts();

            expect(Workout.findAll).toHaveBeenCalledWith({
                include: [
                    { model: Category, as: "category" },
                    { model: User, as: "creator" }
                ]
            });
            expect(workouts).toEqual(mockWorkouts);

        });
    });

    describe('getWorkoutById', () => {
        it('deve retornar um treino pelo ID', async () => {
            const mockWorkout = { id: 1, title: 'Treino A' };
            Workout.findByPk.mockResolvedValue(mockWorkout);

            const workout = await workoutService.getWorkoutById(1);

            expect(Workout.findByPk).toHaveBeenCalledWith(1, {
                include: [
                    { model: Category, as: "category" },
                    { model: User, as: "creator" }
                ]
            });
            expect(workout).toEqual(mockWorkout);

        });

        it('deve lançar erro se o treino não for encontrado', async () => {
            Workout.findByPk.mockResolvedValue(null);
            await expect(workoutService.getWorkoutById(999))
                .rejects.toThrow('Treino não encontrado.');
        });
    });

    describe('deleteWorkout', () => {
        it('deve excluir um treino com sucesso', async () => {
            const mockWorkout = { id: 1, created_by: 1, destroy: vi.fn() };
            Workout.findByPk.mockResolvedValue(mockWorkout);

            await workoutService.deleteWorkout(1, 1);

            expect(mockWorkout.destroy).toHaveBeenCalled();
        });

        it('deve lançar erro se o treino não existir ao tentar excluir', async () => {
            Workout.findByPk.mockResolvedValue(null);
            await expect(workoutService.deleteWorkout(999, 1))
                .rejects.toThrow('Treino não encontrado.');
        });

        it('deve lançar erro se o usuário não for o criador do treino', async () => {
            const mockWorkout = { id: 1, created_by: 2 }; // Criado por outro usuário
            Workout.findByPk.mockResolvedValue(mockWorkout);

            await expect(workoutService.deleteWorkout(1, 1))
                .rejects.toThrow('Você não tem permissão para excluir este treino.');
        });
    });
});
