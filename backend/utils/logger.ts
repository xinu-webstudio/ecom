import winston from 'winston';
import { format } from 'date-fns';
import path from 'path';

// Define custom levels
const levels = {
	error: 0,
	warn: 1,
	info: 2,
	http: 3,
	debug: 4,
};

// Determine appropriate level based on environment
const level = () => {
	const env = process.env.NODE_ENV || "development";
	const isDevelopment = env === "development";
	return isDevelopment ? "debug" : "warn";
};

// Define colors for each level
const colors = {
	error: "red",
	warn: "yellow",
	info: "green",
	http: "magenta",
	debug: "white",
};

// Add colors to Winston
winston.addColors(colors);

// Custom format for structured logging
const logFormat = winston.format.combine(
	winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss:ms" }),
	winston.format.colorize({ all: true }),
	winston.format.printf((info) => {
		// Handle metadata objects in the message
		const metadata = info.metadata ? ` - ${JSON.stringify(info.metadata)}` : '';
		return `${info.timestamp} ${info.level}: ${info.message}${metadata}`;
	})
);

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), 'logs');

class ImageLogger {
	private logger: winston.Logger;

	constructor() {
		this.logger = winston.createLogger({
			level: level(),
			levels,
			format: logFormat,
			transports: [
				new winston.transports.Console(),
				new winston.transports.File({
					filename: path.join(logsDir, "error.log"),
					level: "error",
				}),
				new winston.transports.File({
					filename: path.join(logsDir, `image-uploads-${format(new Date(), 'yyyy-MM-dd')}.log`),
				}),
			],
		});
	}

	public logImageUpload(fileName: string, userId: string, fileSize: number, mimeType: string) {
		const metadata = {
			fileName,
			userId,
			fileSize: `${(fileSize / 1024).toFixed(2)}KB`,
			mimeType
		};
		this.logger.info('Image Upload', { metadata });
	}

	public logImageDelete(fileName: string, userId: string) {
		const metadata = {
			fileName,
			userId,
			action: 'deleted'
		};
		this.logger.info('Image Delete', { metadata });
	}

	public logError(error: Error, context: string) {
		const metadata = {
			error: error.message,
			stack: error.stack,
			context
		};
		this.logger.error('Error', { metadata });
	}
}

const transports = [
	new winston.transports.Console(),
	new winston.transports.File({
		filename: "logs/error.log",
		level: "error",
	}),
	new winston.transports.File({ filename: "logs/all.log" }),
];

export const logger = winston.createLogger({
	level: level(),
	levels,
	format: logFormat,
	transports,
});
export const imageLogger = new ImageLogger();

