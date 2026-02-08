import { prisma } from '../../config/database';
import { Task, TaskStatus } from '@prisma/client';
import { CreateTaskInput, UpdateTaskInput } from './tasks.schemas';
import { NotFoundError, ForbiddenError } from '../../utils/errors';

export class TaskService {
    /**
     * Create a new task for the authenticated user
     */
    static async createTask(userId: string, data: CreateTaskInput): Promise<Task> {
        return prisma.task.create({
            data: {
                ...data,
                dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
                userId,
            },
        });
    }

    /**
     * Get all tasks for the authenticated user
     */
    static async getUserTasks(
        userId: string,
        filters?: { search?: string; status?: TaskStatus }
    ): Promise<Task[]> {
        return prisma.task.findMany({
            where: {
                userId,
                ...(filters?.status && { status: filters.status }),
                ...(filters?.search && {
                    title: {
                        contains: filters.search,
                        mode: 'insensitive',
                    },
                }),
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    /**
     * Get a single task by ID with ownership check
     */
    static async getTaskById(taskId: string, userId: string): Promise<Task> {
        const task = await prisma.task.findUnique({ where: { id: taskId } });

        if (!task) {
            throw new NotFoundError('Task not found');
        }

        if (task.userId !== userId) {
            throw new ForbiddenError('Not authorized to access this task');
        }

        return task;
    }

    /**
     * Update a task
     */
    static async updateTask(taskId: string, userId: string, data: UpdateTaskInput): Promise<Task> {
        // Ensure user owns the task
        await this.getTaskById(taskId, userId);

        return prisma.task.update({
            where: { id: taskId },
            data: {
                ...data,
                dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
            },
        });
    }

    /**
     * Delete a task
     */
    static async deleteTask(taskId: string, userId: string): Promise<void> {
        // Ensure user owns the task
        await this.getTaskById(taskId, userId);

        await prisma.task.delete({ where: { id: taskId } });
    }

    /**
     * Get all tasks (Admin only)
     */
    static async getAllTasks(): Promise<Task[]> {
        return prisma.task.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        firstName: true,
                        lastName: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    /**
     * Search tasks by title for a user
     */
    static async searchTasks(userId: string, searchTerm: string): Promise<Task[]> {
        return prisma.task.findMany({
            where: {
                userId,
                title: {
                    contains: searchTerm,
                    mode: 'insensitive',
                },
            },
        });
    }
}
