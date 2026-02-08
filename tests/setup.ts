import { prisma } from '../src/config/database';

// Clean up database before each test
beforeEach(async () => {
    // Delete all data in reverse order to handle foreign keys
    await prisma.auditLog.deleteMany();
    await prisma.refreshToken.deleteMany();
    await prisma.task.deleteMany();
    await prisma.user.deleteMany();
});

// Disconnect from database after all tests
afterAll(async () => {
    await prisma.$disconnect();
});
