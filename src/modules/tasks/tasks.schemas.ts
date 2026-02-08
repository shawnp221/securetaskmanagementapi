import { z } from 'zod';
import { TaskStatus } from '@prisma/client';

/**
 * Create task schema
 */
export const createTaskSchema = z.object({
    body: z.object({
        title: z.string().min(1, 'Title is required').max(200, 'Title too long'),
        description: z.string().max(2000, 'Description too long').optional(),
        status: z.nativeEnum(TaskStatus).optional(),
        priority: z.number().int().min(0).max(5).optional(),
        dueDate: z.string().datetime().optional(),
    }),
});

/**
 * Update task schema
 */
export const updateTaskSchema = z.object({
    params: z.object({
        id: z.string().uuid('Invalid task ID'),
    }),
    body: z.object({
        title: z.string().min(1).max(200).optional(),
        description: z.string().max(2000).optional(),
        status: z.nativeEnum(TaskStatus).optional(),
        priority: z.number().int().min(0).max(5).optional(),
        dueDate: z.string().datetime().optional(),
    }),
});

/**
 * Get task by ID schema
 */
export const getTaskSchema = z.object({
    params: z.object({
        id: z.string().uuid('Invalid task ID'),
    }),
});

/**
 * Delete task schema
 */
export const deleteTaskSchema = z.object({
    params: z.object({
        id: z.string().uuid('Invalid task ID'),
    }),
});

/**
 * Search tasks schema
 */
export const searchTasksSchema = z.object({
    query: z.object({
        search: z.string().optional(),
        status: z.nativeEnum(TaskStatus).optional(),
    }),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>['body'];
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>['body'];
