import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';
import { env } from '../config/env';

/**
 * Centralized error handling middleware
 */
export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    _next: NextFunction
): void => {
    if (err instanceof AppError) {
        logger.error({
            message: err.message,
            statusCode: err.statusCode,
            path: req.path,
            method: req.method,
            ip: req.ip,
        });

        res.status(err.statusCode).json({
            status: 'error',
            message: err.message,
        });
        return;
    }

    logger.error({
        message: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method,
        ip: req.ip,
    });

    const message =
        env.NODE_ENV === 'production'
            ? 'Internal server error'
            : err.message || 'Internal server error';

    res.status(500).json({
        status: 'error',
        message,
    });
};

/**
 * 404 Not Found handler
 */
export const notFoundHandler = (req: Request, res: Response): void => {
    res.status(404).json({
        status: 'error',
        message: `Cannot ${req.method} ${req.path}`,
    });
};
