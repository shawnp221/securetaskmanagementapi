import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { RegisterInput, LoginInput, RefreshTokenInput } from './auth.schemas';
import { logger } from '../../utils/logger';

export class AuthController {
    /**
     * POST /api/auth/register
     * Register a new user
     */
    static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const data: RegisterInput = req.body;

            const result = await AuthService.register(data);

            logger.info(`User registered: ${result.user.email}`);

            res.status(201).json({
                status: 'success',
                data: result,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /api/auth/login
     * Login user
     */
    static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const data: LoginInput = req.body;

            const result = await AuthService.login(data);

            logger.info(`User logged in: ${result.user.email}`);

            res.status(200).json({
                status: 'success',
                data: result,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /api/auth/refresh
     * Refresh access token
     */
    static async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { refreshToken }: RefreshTokenInput = req.body;

            const tokens = await AuthService.refreshAccessToken(refreshToken);

            res.status(200).json({
                status: 'success',
                data: tokens,
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * POST /api/auth/logout
     * Logout user
     */
    static async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
        try {
            const { refreshToken }: RefreshTokenInput = req.body;

            await AuthService.logout(refreshToken);

            res.status(200).json({
                status: 'success',
                message: 'Logged out successfully',
            });
        } catch (error) {
            next(error);
        }
    }
}
