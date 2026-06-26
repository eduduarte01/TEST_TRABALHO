import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as userWorkoutService from '../userWorkoutService.js';
import UserWorkout from '../userWorkoutModel.js';
import Workout from '../../workout/workoutModel.js';

describe('UserWorkout Service', () => {
    beforeEach(() => {
        vi.spyOn(Workout, 'findByPk').mockReset();
        vi.spyOn(UserWorkout, 'create').mockReset();
        vi.spyOn(UserWorkout, 'findAll').mockReset();
        vi.spyOn(UserWorkout, 'findOne').mockReset();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe('logWorkout', () => {
        it('deve registrar um treino com sucesso', async () => {
            const mockWorkout = { id: 1, name: 'Treino A' };
            Workout.findByPk.mockResolvedValue(mockWorkout);
            UserWorkout.create.mockResolvedValue({ id: 1, user_id: 1, workout_id: 1, completed_at: new Date() });

            const result = await userWorkoutService.logWorkout(1, 1);

            expect(Workout.findByPk).toHaveBeenCalledWith(1);
            expect(UserWorkout.create).toHaveBeenCalled();
            expect(result).toHaveProperty('id');
        });

        it('deve lançar erro se o treino não existir', async () => {
            Workout.findByPk.mockResolvedValue(null);

            await expect(userWorkoutService.logWorkout(1, 999)).rejects.toThrow('Treino não encontrado.');
            expect(UserWorkout.create).not.toHaveBeenCalled();
        });
        
        it('deve registrar com data padrão (agora) se completedAt não for fornecido', async () => {
            const mockWorkout = { id: 1, name: 'Treino A' };
            Workout.findByPk.mockResolvedValue(mockWorkout);
            UserWorkout.create.mockResolvedValue({ id: 1, userId: 1, workoutId: 1 });

            await userWorkoutService.logWorkout(1, 1);

            const createCall = UserWorkout.create.mock.calls[0][0];
            expect(createCall).toHaveProperty('completed_at');
            expect(createCall.completed_at).toBeInstanceOf(Date);
        });
    });

    describe('getUserWorkouts', () => {
        it('deve retornar o histórico ordenado de treinos do usuário', async () => {
            const mockLog = [{ id: 1, workout: { title: 'Treino A' } }];
            UserWorkout.findAll.mockResolvedValue(mockLog);

            const result = await userWorkoutService.getUserWorkouts(1);

            expect(UserWorkout.findAll).toHaveBeenCalled();
            expect(result).toEqual(mockLog);
        });
    });

    describe('getUserProgress', () => {
        it('deve calcular estatísticas de progresso (usuário com treinos)', async () => {
            const mockLogs = [
                { id: 1, completed_at: new Date(), workout: { id: 1, category: { id: 1, name: 'Força' } } },
                { id: 2, completed_at: new Date(), workout: { id: 2, category: { id: 1, name: 'Força' } } }
            ];
            UserWorkout.findAll.mockResolvedValue(mockLogs);

            const progress = await userWorkoutService.getUserProgress(1);

            expect(progress.totalWorkouts).toBe(2);
            expect(progress.categoryBreakdown).toEqual({ 'Força': 2 });
            expect(progress.weeklyFrequency).toBe(2); // assuming both are within 7 days
        });

        it('deve calcular progresso zerado para usuário sem treinos', async () => {
            UserWorkout.findAll.mockResolvedValue([]);

            const progress = await userWorkoutService.getUserProgress(1);

            expect(progress.totalWorkouts).toBe(0);
            expect(progress.categoryBreakdown).toEqual({});
            expect(progress.weeklyFrequency).toBe(0);
        });
        
        it('deve calcular apenas treinos dos últimos 7 dias na frequência semanal', async () => {
            const oldDate = new Date();
            oldDate.setDate(oldDate.getDate() - 10);
            const recentDate = new Date();
            
            const mockLogs = [
                { id: 1, completed_at: oldDate, workout: { category: { name: 'Força' } } },
                { id: 2, completed_at: recentDate, workout: { category: { name: 'Cardio' } } }
            ];
            UserWorkout.findAll.mockResolvedValue(mockLogs);

            const progress = await userWorkoutService.getUserProgress(1);

            expect(progress.totalWorkouts).toBe(2);
            expect(progress.weeklyFrequency).toBe(1);
        });
    });

    describe('deleteLoggedWorkout', () => {
        it('deve excluir um registro de treino com sucesso', async () => {
            const mockLog = { id: 1, user_id: 1, destroy: vi.fn().mockResolvedValue(true) };
            UserWorkout.findOne.mockResolvedValue(mockLog);

            await userWorkoutService.deleteLoggedWorkout(1, 1);

            expect(UserWorkout.findOne).toHaveBeenCalledWith({ where: { id: 1, user_id: 1 } });
            expect(mockLog.destroy).toHaveBeenCalled();
        });

        it('deve lançar erro ao tentar excluir um registro que não existe', async () => {
            UserWorkout.findOne.mockResolvedValue(null);

            await expect(userWorkoutService.deleteLoggedWorkout(1, 999)).rejects.toThrow('Registro de treino não encontrado ou você não tem permissão.');
        });
        
        it('deve lançar erro ao tentar excluir registro de outro usuário', async () => {
            UserWorkout.findOne.mockResolvedValue(null);
            await expect(userWorkoutService.deleteLoggedWorkout(2, 1)).rejects.toThrow('Registro de treino não encontrado ou você não tem permissão.');
        });
    });
});
