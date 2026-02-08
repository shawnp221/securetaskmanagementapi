import { Request, Response, NextFunction } from 'express';
import { JWTUtil } from '../utils/jwt';
import { AppError } from '../utils/errors';

/**
 * Auth middleware: verifies access token
 */
export const authenticate = async (
    req: Request,
    _res: Response, // unused param
    next: NextFunction
) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AppError('No token provided', 401);
        }

        // extract token
        const tokenValue = authHeader.substring(7);

        // verify token
        const payload = JWTUtil.verifyAccessToken(tokenValue);

        // attach payload to request
        req.user = payload;

        next();
    } catch (error: any) {
        if (error.name === 'TokenExpiredError') {
            next(new AppError('Token expired', 401));
        } else if (error.name === 'JsonWebTokenError') {
            next(new AppError('Invalid token', 401));
        } else {
            next(error);
        }
    }
};
