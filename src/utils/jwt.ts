import jwt, { SignOptions, VerifyOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { Role } from '@prisma/client';
import { UnauthorizedError } from './errors';

export interface JWTPayload {
    userId: string;
    email: string;
    role: Role;
}

export class JWTUtil {
    private static issuer = 'secure-task-api';
    private static audience = 'secure-task-api-client';

    static generateAccessToken(payload: JWTPayload): string {
        if (!env.JWT_ACCESS_SECRET) throw new Error('JWT_ACCESS_SECRET not defined');

        const options: SignOptions = {
            expiresIn: (env.JWT_ACCESS_EXPIRY ?? '15m') as SignOptions['expiresIn'],
            issuer: this.issuer,
            audience: this.audience,
        };

        return jwt.sign(payload as object, env.JWT_ACCESS_SECRET, options);
    }

    static generateRefreshToken(payload: JWTPayload): string {
        if (!env.JWT_REFRESH_SECRET) throw new Error('JWT_REFRESH_SECRET not defined');

        const options: SignOptions = {
            expiresIn: (env.JWT_REFRESH_EXPIRY ?? '7d') as SignOptions['expiresIn'],
            issuer: this.issuer,
            audience: this.audience,
        };

        return jwt.sign(payload as object, env.JWT_REFRESH_SECRET, options);
    }

    static verifyAccessToken(token: string): JWTPayload {
        if (!env.JWT_ACCESS_SECRET) throw new Error('JWT_ACCESS_SECRET not defined');

        const options: VerifyOptions = {
            issuer: this.issuer,
            audience: this.audience,
        };

        try {
            return jwt.verify(token, env.JWT_ACCESS_SECRET, options) as JWTPayload;
        } catch (error) {
            if (error instanceof jwt.TokenExpiredError) throw new UnauthorizedError('Access token expired');
            if (error instanceof jwt.JsonWebTokenError) throw new UnauthorizedError('Invalid access token');
            throw error;
        }
    }

    static verifyRefreshToken(token: string): JWTPayload {
        if (!env.JWT_REFRESH_SECRET) throw new Error('JWT_REFRESH_SECRET not defined');

        const options: VerifyOptions = {
            issuer: this.issuer,
            audience: this.audience,
        };

        try {
            return jwt.verify(token, env.JWT_REFRESH_SECRET, options) as JWTPayload;
        } catch (error) {
            if (error instanceof jwt.TokenExpiredError) throw new UnauthorizedError('Refresh token expired');
            if (error instanceof jwt.JsonWebTokenError) throw new UnauthorizedError('Invalid refresh token');
            throw error;
        }
    }
}
