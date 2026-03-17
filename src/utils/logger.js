const { createLogger, format, transports } = require('winston');

const { combine, timestamp, printf, colorize, errors } = format;

/**
 * Custom log format: timestamp + level + message + optional stack trace.
 */
const logFormat = printf(({ level, message, timestamp: ts, stack }) => {
  return `${ts} [${level}]: ${stack || message}`;
});

const logger = createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }), // capture stack traces on Error objects
    logFormat,
  ),
  transports: [
    // Console transport — always active
    new transports.Console({
      format: combine(
        colorize(),
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        errors({ stack: true }),
        logFormat,
      ),
    }),
  ],
});

// In production, you can add file transports here:
// new transports.File({ filename: 'logs/error.log', level: 'error' }),
// new transports.File({ filename: 'logs/combined.log' }),

module.exports = logger;
