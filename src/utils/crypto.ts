import * as argon2 from 'argon2';

export class CryptoUtil {
    /**
     * Hash a password using Argon2id
     * @param password - Plain text password
     * @returns Hashed password
     */
    static async hashPassword(password: string): Promise<string> {
        return argon2.hash(password, {
            type: argon2.argon2id, // Recommended: combines resistance to side-channel and GPU attacks
            memoryCost: 65536, // 64 MiB
            timeCost: 3, // Number of iterations
            parallelism: 4, // Degree of parallelism
        });
    }

    /**
     * Verify a password against a hash
     * @param hashedPassword - The hashed password from database
     * @param plainPassword - The plain text password to verify
     * @returns True if password matches, false otherwise
     */
    static async verifyPassword(
        hashedPassword: string,
        plainPassword: string
    ): Promise<boolean> {
        try {
            return await argon2.verify(hashedPassword, plainPassword);
        } catch (error) {
            // If verification fails due to invalid hash format, return false
            return false;
        }
    }
}
