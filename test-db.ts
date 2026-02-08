import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    try {
        await prisma.$connect();
        console.log("Database connected!");
    } catch (err) {
        console.error("Connection failed:", err);
    } finally {
        await prisma.$disconnect();
    }
}

main();
