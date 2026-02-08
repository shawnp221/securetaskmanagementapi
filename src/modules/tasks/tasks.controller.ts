import { Request, Response, NextFunction } from 'express';
import { TaskService } from './tasks.service';
import { CreateTaskInput, UpdateTaskInput } from './tasks.schemas';
import { TaskStatus } from '@prisma/client';
import { logger } from '../../utils/logger';
import { ParsedQs } from 'qs';

/**
 * Helper to normalize query params and route params from Express
 */
function queryParamToString(
    param: string | ParsedQs | (string | ParsedQs)[] | undefined
): string | undefined {
    if (!param) return undefined;
    if (Array.isArray(param)) {
        const first = param[0];
        return typeof first === 'string' ? first : undefined;
    }
    return typeof param === 'string' ? param : undefined;
}

export class TaskController {
    static async createTask(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.user!.userId;
            const data: CreateTaskInput = req.body;

            const task = await TaskService.createTask(userId, data);

            logger.info(`Task created: ${task.id} by user ${userId}`);

            res.status(201).json({
                status: 'success',
                data: { task },
            });
        } catch (error) {
            next(error);
        }
    }

    static async getTasks(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.user!.userId;

            const search = queryParamToString(req.query.search);
            const statusParam = queryParamToString(req.query.status);
            const status = statusParam as TaskStatus | undefined;

            const tasks = await TaskService.getUserTasks(userId, {
                search,
                status,
            });

            res.status(200).json({
                status: 'success',
                data: { tasks, count: tasks.length },
            });
        } catch (error) {
            next(error);
        }
    }

    static async getTaskById(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.user!.userId;
            const id = queryParamToString(req.params.id);
            if (!id) throw new Error('Task ID is required');

            const task = await TaskService.getTaskById(id, userId);

            res.status(200).json({
                status: 'success',
                data: { task },
            });
        } catch (error) {
            next(error);
        }
    }

    static async updateTask(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.user!.userId;
            const id = queryParamToString(req.params.id);
            if (!id) throw new Error('Task ID is required');

            const data: UpdateTaskInput = req.body;

            const task = await TaskService.updateTask(id, userId, data);

            logger.info(`Task updated: ${task.id} by user ${userId}`);

            res.status(200).json({
                status: 'success',
                data: { task },
            });
        } catch (error) {
            next(error);
        }
    }

    static async deleteTask(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = req.user!.userId;
            const id = queryParamToString(req.params.id);
            if (!id) throw new Error('Task ID is required');

            await TaskService.deleteTask(id, userId);

            logger.info(`Task deleted: ${id} by user ${userId}`);

            res.status(200).json({
                status: 'success',
                message: 'Task deleted successfully',
            });
        } catch (error) {
            next(error);
        }
    }

    // Admin-only endpoint, does not use req
    static async getAllTasks(_req: Request, res: Response, next: NextFunction) {
        try {
            const tasks = await TaskService.getAllTasks();

            res.status(200).json({
                status: 'success',
                data: { tasks, count: tasks.length },
            });
        } catch (error) {
            next(error);
        }
    }
}
