import { User } from '@prisma/client';
import { prisma } from '../../config/database';
import { CryptoUtil } from '../../utils/crypto';
import { JWTUtil, JWTPayload } from '../../utils/jwt';
import { UnauthorizedError, ConflictError } from '../../utils/errors';
import { RegisterInput, LoginInput } from './auth.schemas';

export class AuthService {
    /**
     * Register a new user
     */
    static async register(
        data: RegisterInput
    ): Promise<{ user: Omit<User, 'password'>; accessToken: string; refreshToken: string }> {
        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email: data.email },
        });

        if (existingUser) {
            throw new ConflictError('Email already registered');
        }

        // Hash password
        const hashedPassword = await CryptoUtil.hashPassword(data.password);

        // Create user
        const user = await prisma.user.create({
            data: {
                email: data.email,
                password: hashedPassword,
                firstName: data.firstName,
                lastName: data.lastName,
            },
        });

        // Generate tokens
        const tokens = await this.generateTokens(user);

        // Remove password from response
        const { password: _, ...userWithoutPassword } = user;

        return {
            user: userWithoutPassword,
            ...tokens,
        };
    }

    /**
     * Login user
     */
    static async login(
        data: LoginInput
    ): Promise<{ user: Omit<User, 'password'>; accessToken: string; refreshToken: string }> {
        // Find user
        const user = await prisma.user.findUnique({
            where: { email: data.email },
        });

        if (!user || !user.isActive) {
            throw new UnauthorizedError('Invalid credentials');
        }

        // Verify password
        const isPasswordValid = await CryptoUtil.verifyPassword(user.password, data.password);

        if (!isPasswordValid) {
            throw new UnauthorizedError('Invalid credentials');
        }

        // Generate tokens
        const tokens = await this.generateTokens(user);

        // Remove password from response
        const { password: _, ...userWithoutPassword } = user;

        return {
            user: userWithoutPassword,
            ...tokens,
        };
    }

    /**
     * Refresh access token using refresh token
     * Implements refresh token rotation for security
     */
    static async refreshAccessToken(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }> {

        JWTUtil.verifyRefreshToken(refreshToken);
        // Check if refresh token exists in database
        const storedToken = await prisma.refreshToken.findUnique({
            where: { token: refreshToken },
            include: { user: true },
        });

        if (!storedToken) {
            throw new UnauthorizedError('Invalid refresh token');
        }

        // Check if token is expired
        if (storedToken.expiresAt < new Date()) {
            // Delete expired token
            await prisma.refreshToken.delete({
                where: { id: storedToken.id },
            });
            throw new UnauthorizedError('Refresh token expired');
        }

        // Refresh token rotation: Delete old token
        await prisma.refreshToken.delete({
            where: { id: storedToken.id },
        });

        // Generate new tokens
        return this.generateTokens(storedToken.user);
    }

    /**
     * Logout user by invalidating refresh token
     */
    static async logout(refreshToken: string): Promise<void> {
        await prisma.refreshToken.deleteMany({
            where: { token: refreshToken },
        });
    }

    /**
     * Generate access and refresh tokens
     * Private helper method
     */
    private static async generateTokens(user: User): Promise<{
        accessToken: string;
        refreshToken: string;
    }> {
        const payload: JWTPayload = {
            userId: user.id,
            email: user.email,
            role: user.role,
        };

        const accessToken = JWTUtil.generateAccessToken(payload);
        const refreshToken = JWTUtil.generateRefreshToken(payload);

        // Store refresh token in database
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

        await prisma.refreshToken.create({
            data: {
                token: refreshToken,
                userId: user.id,
                expiresAt,
            },
        });

        return { accessToken, refreshToken };
    }
}
