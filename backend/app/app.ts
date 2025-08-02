import express from 'express';
import http from 'http';
import 'dotenv/config';
import { logger } from '../utils/logger';
import { connectDB } from '../database/connectDb';
import { configureMiddleware } from '../api/middlewares/middleware';
import loadRoutes from '../config/routes';
import { ApolloServer } from 'apollo-server-express';
import loadSchema from '../api/graphql/index';
import { adminSeeder } from '../api/utilities/seeder';
import { configureSocket } from '../api/middlewares/socket';
const app = express();
const PORT = process.env.PORT || 4000;
const server = http.createServer(app);
const schema = loadSchema;

// Configure middleware
configureMiddleware(app);
// Load REST routes
loadRoutes(app);

// Add error handling middleware AFTER routes
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error('Global error handler:', err);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error:
        process.env.NODE_ENV === 'development'
          ? err.message
          : 'Something went wrong',
    });
  }
);

// 404 handler for unmatched routes
// app.use('*', (req: express.Request, res: express.Response) => {
//   console.log(`404 - Route not found: ${req.method} ${req.originalUrl}`);
//   res.status(404).json({
//     success: false,
//     message: `Route ${req.method} ${req.originalUrl} not found`,
//     availableRoutes: [
//       'GET /',
//       'GET /health',
//       'GET /test',
//       'GET /api/v1/en/facial/hello',
//       'GET /api/v1/en/voice/hello',
//     ],
//   });
// });

export const io = configureSocket(server);
// REST routes for testing
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Backend server is running!',
    timestamp: new Date().toISOString(),
    port: PORT,
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server health check passed',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  });
});

app.get('/test', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Test route working',
    method: req.method,
    url: req.url,
    headers: req.headers,
  });
});
app.use(express.static('public'));
// app.use("/graphql", isAuthenticated);
// Create Apollo Server instance
const apolloServer = new ApolloServer({
  schema,
  context: ({ req }) => {
    return { user: req.user };
  },
});

// Start Apollo Server and apply middleware
async function startServer() {
  await apolloServer.start();
  apolloServer.applyMiddleware({ app: app as any, path: '/graphql' });

  // Connect to the database and start the server
  connectDB().then(() => {
    adminSeeder();
    server.listen(PORT, () => {
      logger.info(`Server running on port ${PORT} 🚀`);
      logger.info(
        `GraphQL server running at http://localhost:${PORT}${apolloServer.graphqlPath}`
      );
    });
  });
}

startServer().then(() => {});
