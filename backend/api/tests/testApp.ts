import express from "express";
import "dotenv/config";
import { configureMiddleware } from "../middlewares/middleware";
import loadRoutes from "../../config/routes";
import { ApolloServer } from "apollo-server-express";
import loadSchema from "../graphql/index";
import { isAuthenticated } from "../middlewares/auth.middleware";

// Create test app instance
const app = express();
const schema = loadSchema;

// Configure middleware
configureMiddleware(app);

// Load REST routes
loadRoutes(app);

// Apply authentication middleware to GraphQL endpoint
app.use("/graphql", isAuthenticated);

// Create Apollo Server instance for testing
const apolloServer = new ApolloServer({
  schema,
  context: ({ req }) => {
    return { user: req.user };
  },
});

// Apply GraphQL middleware synchronously for testing
let graphqlReady = false;

// Initialize Apollo Server
apolloServer.start().then(() => {
  apolloServer.applyMiddleware({ app: app as any, path: "/graphql" });
  graphqlReady = true;
});

// Basic health check route
app.get("/", (req, res) => {
  res.status(200).send("Test app running");
});

// Wait for GraphQL to be ready before exporting
const waitForGraphQL = async () => {
  while (!graphqlReady) {
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  return app;
};

export default app;
export { waitForGraphQL };
