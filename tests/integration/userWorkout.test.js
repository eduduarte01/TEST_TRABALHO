import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import * as userWorkoutService from '../../src/modules/userWorkout/userWorkoutService.js';
import User from '../../src/modules/user/userModel.js';
import bcrypt from 'bcryptjs';

let agent;

describe('Testes de Integração - userWorkout', () => {
    beforeEach(async () => {
        vi.spyOn(User, 'findOne').mockReset();
        vi.spyOn(bcrypt, 'compare').mockReset();
        
        vi.spyOn(userWorkoutService, 'getUserWorkouts').mockReset();
        vi.spyOn(userWorkoutService, 'logWorkout').mockReset();
        vi.spyOn(userWorkoutService, 'getUserProgress').mockReset();
        vi.spyOn(userWorkoutService, 'deleteLoggedWorkout').mockReset();
        
        const mockUser = { 
            id: 1, 
            username: 'testuser', 
            password: 'hashedPassword', 
            isBlocked: false,
            toJSON: () => ({ id: 1, username: 'testuser' }) 
        };
        User.findOne.mockResolvedValue(mockUser);
        bcrypt.compare.mockResolvedValue(true);
        
        agent = request.agent(app);
        await agent.post('/login').send({
            login: 'testuser',
            password: 'password123'
        });
    });

    it('GET /workouts/log - deve redirecionar se não estiver logado', async () => {
        const noAuthAgent = request.agent(app);
        const res = await noAuthAgent.get('/workouts/log');
        expect(res.status).toBe(302);
        expect(res.header.location).toBe('/login');
    });

    it('GET /workouts/log - deve retornar 200 se logado', async () => {
        userWorkoutService.getUserWorkouts.mockResolvedValue([]);
        const res = await agent.get('/workouts/log');
        expect(res.status).toBe(200);
        expect(userWorkoutService.getUserWorkouts).toHaveBeenCalledWith(1);
    });

    it('POST /workouts/log - deve redirecionar se não logado', async () => {
        const noAuthAgent = request.agent(app);
        const res = await noAuthAgent.post('/workouts/log').send({ workoutId: 1 });
        expect(res.status).toBe(302);
        expect(res.header.location).toBe('/login');
    });

    it('POST /workouts/log - deve registrar treino válido e redirecionar para histórico', async () => {
        userWorkoutService.logWorkout.mockResolvedValue(true);
        const res = await agent.post('/workouts/log').send({ workoutId: 1 });
        expect(res.status).toBe(302);
        expect(res.header.location).toBe('/workouts/log');
        expect(userWorkoutService.logWorkout).toHaveBeenCalledWith(1, 1);
    });

    it('POST /workouts/log - deve retornar erro ao faltar workoutId', async () => {
        const res = await agent.post('/workouts/log').send({});
        expect(res.status).toBe(302);
        expect(res.header.location).toBe('/workouts'); 
        expect(userWorkoutService.logWorkout).not.toHaveBeenCalled();
    });

    it('GET /progress - deve redirecionar se não logado', async () => {
        const noAuthAgent = request.agent(app);
        const res = await noAuthAgent.get('/progress');
        expect(res.status).toBe(302);
        expect(res.header.location).toBe('/login');
    });

    it('GET /progress - deve retornar 200 com estatísticas se logado', async () => {
        userWorkoutService.getUserProgress.mockResolvedValue({
            totalWorkouts: 0,
            categoryBreakdown: {},
            weeklyFrequency: 0
        });
        const res = await agent.get('/progress');
        expect(res.status).toBe(200);
        expect(userWorkoutService.getUserProgress).toHaveBeenCalledWith(1);
    });

    it('POST /workouts/log/:id/delete - deve redirecionar se não logado', async () => {
        const noAuthAgent = request.agent(app);
        const res = await noAuthAgent.post('/workouts/log/999/delete');
        expect(res.status).toBe(302);
        expect(res.header.location).toBe('/login');
    });

    it('POST /workouts/log/:id/delete - deve deletar com sucesso e redirecionar', async () => {
        userWorkoutService.deleteLoggedWorkout.mockResolvedValue(true);
        const res = await agent.post('/workouts/log/1/delete');
        expect(res.status).toBe(302);
        expect(res.header.location).toBe('/workouts/log');
        expect(userWorkoutService.deleteLoggedWorkout).toHaveBeenCalledWith(1, "1");
    });

    it('POST /workouts/log/:id/delete - deve redirecionar com erro se tentar deletar treino de outro', async () => {
        userWorkoutService.deleteLoggedWorkout.mockRejectedValue(new Error('Registro de treino não encontrado ou você não tem permissão.'));
        const res = await agent.post('/workouts/log/999/delete');
        expect(res.status).toBe(302);
        expect(res.header.location).toBe('/workouts/log'); 
        expect(userWorkoutService.deleteLoggedWorkout).toHaveBeenCalledWith(1, "999");
    });
});
