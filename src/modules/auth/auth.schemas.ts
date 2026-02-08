import { z } from 'zod';

/**
 * Password validation schema
 * Enforces strong password requirements
 */
const passwordSchema = z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

/**
 * User registration schema
 */
export const registerSchema = z.object({
    body: z.object({
        email: z.string().email('Invalid email format').toLowerCase(),
        password: passwordSchema,
        firstName: z.string().min(1, 'First name is required').max(50, 'First name too long'),
        lastName: z.string().min(1, 'Last name is required').max(50, 'Last name too long'),
    }),
});

/**
 * User login schema
 */
export const loginSchema = z.object({
    body: z.object({
        email: z.string().email('Invalid email format').toLowerCase(),
        password: z.string().min(1, 'Password is required'),
    }),
});

/**
 * Refresh token schema
 */
export const refreshTokenSchema = z.object({
    body: z.object({
        refreshToken: z.string().min(1, 'Refresh token is required'),
    }),
});

export type RegisterInput = z.infer<typeof registerSchema>['body'];
export type LoginInput = z.infer<typeof loginSchema>['body'];
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>['body'];
