// tests/integration/security.integration.test.ts
import request from 'supertest';
import { app } from '../../src/app'; // make sure this is a named export

interface User {
    id: string;
    accessToken: string;
    refreshToken: string;
    email: string;
}

/**
 * Helper to create a user via the API
 */
const createUser = async (email: string): Promise<User> => {
    const res = await request(app)
        .post('/api/auth/register')
        .send({
            email,
            password: 'Password123!',
            firstName: 'Test',
            lastName: 'User',
        });

    return {
        id: res.body.user.id,
        accessToken: res.body.accessToken,
        refreshToken: res.body.refreshToken,
        email,
    };
};

/**
 * Helper to create a task via the API
 */
const createTask = async (accessToken: string, taskData: { title: string }) => {
    return request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(taskData);
};

describe('IDOR Prevention', () => {
    let userA: User;
    let userB: User;
    let taskA: any;

    beforeAll(async () => {
        // Create two users
        userA = await createUser('usera@test.com');
        userB = await createUser('userb@test.com');

        // User A creates a private task
        const resTask = await createTask(userA.accessToken, { title: 'User A Private Task' });
        taskA = resTask.body.data.task;
    });

    it('should prevent users from accessing other users tasks', async () => {
        const response = await request(app)
            .get(`/api/tasks/${taskA.id}`)
            .set('Authorization', `Bearer ${userB.accessToken}`);

        expect(response.status).toBe(403);
        expect(response.body.message).toContain('Not authorized');
    });

    it('should prevent users from updating other users tasks', async () => {
        const response = await request(app)
            .patch(`/api/tasks/${taskA.id}`)
            .set('Authorization', `Bearer ${userB.accessToken}`)
            .send({ title: 'Malicious Update' });

        expect(response.status).toBe(403);
        expect(response.body.message).toContain('Not authorized');
    });

    it('should prevent users from deleting other users tasks', async () => {
        const response = await request(app)
            .delete(`/api/tasks/${taskA.id}`)
            .set('Authorization', `Bearer ${userB.accessToken}`);

        expect(response.status).toBe(403);
        expect(response.body.message).toContain('Not authorized');
    });
});
