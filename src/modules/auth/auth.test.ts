import request from 'supertest';
import { app } from '../../app';

describe('Auth module', () => {
    it('should respond with 200 on health check', async () => {
        const res = await request(app).get('/health');
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('status', 'ok');
    });
});
