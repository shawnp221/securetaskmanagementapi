import { Request, Response, NextFunction } from 'express';
import { JWTUtil } from '../utils/jwt';
import { UnauthorizedError } from '../utils/errors';

/**
 * Authentication middleware
 * Verifies JWT access token and attaches user info to request
 */
export const authenticate = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader?.startsWith('Bearer ')) {
            throw new UnauthorizedError('No token provided');
        }

        const token = authHeader.substring(7);

        const payload = JWTUtil.verifyAccessToken(token);

        req.user = payload;

        next();
    } catch (error) {
        next(error);
    }
};
