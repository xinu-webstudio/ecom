"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = void 0;
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
require("dotenv/config");
const logger_1 = require("../utils/logger");
const connectDb_1 = require("../database/connectDb");
const middleware_1 = require("../api/middlewares/middleware");
const routes_1 = __importDefault(require("../config/routes"));
const apollo_server_express_1 = require("apollo-server-express");
const index_1 = __importDefault(require("../api/graphql/index"));
const seeder_1 = require("../api/utilities/seeder");
const socket_1 = require("../api/middlewares/socket");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 4000;
const server = http_1.default.createServer(app);
const schema = index_1.default;
// Configure middleware
(0, middleware_1.configureMiddleware)(app);
// Load REST routes
(0, routes_1.default)(app);
// Add error handling middleware AFTER routes
app.use((err, req, res, next) => {
    console.error('Global error handler:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development'
            ? err.message
            : 'Something went wrong',
    });
});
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
exports.io = (0, socket_1.configureSocket)(server);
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
app.use(express_1.default.static('public'));
// app.use("/graphql", isAuthenticated);
// Create Apollo Server instance
const apolloServer = new apollo_server_express_1.ApolloServer({
    schema,
    context: ({ req }) => {
        return { user: req.user };
    },
});
// Start Apollo Server and apply middleware
function startServer() {
    return __awaiter(this, void 0, void 0, function* () {
        yield apolloServer.start();
        apolloServer.applyMiddleware({ app: app, path: '/graphql' });
        // Connect to the database and start the server
        (0, connectDb_1.connectDB)().then(() => {
            (0, seeder_1.adminSeeder)();
            server.listen(PORT, () => {
                logger_1.logger.info(`Server running on port ${PORT} 🚀`);
                logger_1.logger.info(`GraphQL server running at http://localhost:${PORT}${apolloServer.graphqlPath}`);
            });
        });
    });
}
startServer().then(() => { });
