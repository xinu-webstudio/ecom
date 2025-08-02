import morgan from 'morgan';
import express from 'express';
import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import cors from 'cors';
import { cleanupUploadedFilesOnError } from '../utilities/fileHandler';
import cron from 'node-cron';
import { User } from '../models/user.model';
export const configureMiddleware = (app: express.Application): void => {
  const corsOption = {
    origin: [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      '*',
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true,
  };

  app.use(cors(corsOption));

  // Debug middleware to log all requests
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    console.log('Headers:', req.headers);
    next();
  });

  app.use(bodyParser.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(express.json());
  app.use(cookieParser());
  //ass dot env config
  //* Logging middleware
  const environment = process.env.NODE_ENV || 'development';
  app.use(morgan(environment === 'development' ? 'dev' : 'combined'));
  //* Body parsing middleware
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());

  app.use(cleanupUploadedFilesOnError);
  //* Security middleware
  app.use(helmet.frameguard());
  app.use(helmet.xssFilter());
  app.use(helmet.noSniff());
  app.use(
    helmet.hsts({
      maxAge: 7776000000,
      includeSubDomains: true,
    })
  );
  app.use(helmet.hidePoweredBy());

  // Schedule a job to run every day at midnight
  cron.schedule('0 0 * * *', async () => {
    try {
      const now = new Date();

      // Find users whose deleteAt timestamp is in the past
      const usersToDelete = await User.find({ deleteAt: { $lte: now } });

      // Delete those users
      for (const user of usersToDelete) {
        await User.findByIdAndDelete(user._id);
        console.log(`User ${user._id} deleted.`);
      }
    } catch (error) {
      console.error('Error deleting users:', error);
    }
  });
};
