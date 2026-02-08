import winston, { format, transports } from 'winston';
import TransportStream from 'winston-transport'; // <- IMPORTANT
import { env } from '../config/env';
import fs from 'fs';
import path from 'path';

// Ensure logs folder exists
const logDir = path.resolve('logs');
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir);

// Define log levels
const levels = {
    error: 0,
    warn: 1,
    info: 2,
    debug: 3,
};

const colors = {
    error: 'red',
    warn: 'yellow',
    info: 'green',
    debug: 'blue',
};
winston.addColors(colors);

// Formats
const baseFormat = format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.errors({ stack: true }),
    format.splat(),
    format.json()
);

const devFormat = format.combine(
    format.colorize(),
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.printf(({ timestamp, level, message, stack, ...meta }) => {
        let log = `${timestamp} [${level}]: ${stack || message}`;
        if (Object.keys(meta).length > 0) log += ` ${JSON.stringify(meta, null, 2)}`;
        return log;
    })
);

// Correctly typed transports array
const loggerTransports: TransportStream[] = [
    new transports.Console({
        format: env.NODE_ENV === 'development' ? devFormat : baseFormat,
    }),
];

if (env.NODE_ENV === 'production') {
    loggerTransports.push(
        new transports.File({ filename: path.join(logDir, 'error.log'), level: 'error', format: baseFormat }),
        new transports.File({ filename: path.join(logDir, 'combined.log'), format: baseFormat })
    );
}

// Create logger
export const logger = winston.createLogger({
    level: env.LOG_LEVEL || 'debug',
    levels,
    transports: loggerTransports, // TS now sees correct type
    exitOnError: false,
});
