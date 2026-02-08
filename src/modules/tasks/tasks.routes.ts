import { Router } from 'express';
import { TaskController } from './tasks.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/rbac';
import { validate } from '../../middleware/validation';
import {
    createTaskSchema,
    updateTaskSchema,
    getTaskSchema,
    deleteTaskSchema,
    searchTasksSchema,
} from './tasks.schemas';
import { Role } from '@prisma/client';

const router = Router();

// All task routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/tasks
 * @desc    Get all tasks for authenticated user
 * @access  Private
 */
router.get('/', validate(searchTasksSchema), TaskController.getTasks);

/**
 * @route   POST /api/tasks
 * @desc    Create a new task
 * @access  Private
 */
router.post('/', validate(createTaskSchema), TaskController.createTask);

/**
 * @route   GET /api/tasks/admin/all
 * @desc    Get all tasks (Admin only)
 * @access  Private (Admin)
 */
router.get('/admin/all', authorize(Role.ADMIN), TaskController.getAllTasks);

/**
 * @route   GET /api/tasks/:id
 * @desc    Get a single task by ID
 * @access  Private
 */
router.get('/:id', validate(getTaskSchema), TaskController.getTaskById);

/**
 * @route   PATCH /api/tasks/:id
 * @desc    Update a task
 * @access  Private
 */
router.patch('/:id', validate(updateTaskSchema), TaskController.updateTask);

/**
 * @route   DELETE /api/tasks/:id
 * @desc    Delete a task
 * @access  Private
 */
router.delete('/:id', validate(deleteTaskSchema), TaskController.deleteTask);

export default router;
