import { describe, test, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('Health Check', () => {
    test('GET /health - deve retornar status OK', async () => {
        const response = await request(app).get('/health');
        expect(response.status).toBe(200);
        expect(response.body.status).toBe('OK');
    });
});
