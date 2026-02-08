import request from 'supertest';
import { app } from '../../src/app';

describe('Tasks integration', () => {
    it('should return 200 on /health endpoint', async () => {
        const res = await request(app).get('/health');
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('status', 'ok');
    });
});
