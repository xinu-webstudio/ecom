"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const createController_1 = __importDefault(require("./createController"));
/**
 * Generates CRUD routes for a given model with optional middleware.
 *
 * @param app - Express application instance
 * @param routeName - The base route path (e.g., '/api/users')
 * @param Model - Mongoose model
 * @param middlewares - Optional middleware functions for different route operations
 * @param zSchema - Zod schema for request body validation
 * @param zUpdateSchema - Zod schema for update request body validation
 * @param populateQuery - Mongoose populate query
 * @returns Object with create, read, update, and delete routes
 *
 */
const createModelRoutes = (routeName, Model, middlewares = {}) => {
    const controller = (0, createController_1.default)(Model);
    const router = (0, express_1.Router)();
    // // GET ALL
    // router.get(routeName, ...(middlewares.getAll || []), controller.getAll);
    // // GET BY ID
    // router.get(
    //   `${routeName}/:id`,
    //   ...(middlewares.getById || []),
    //   controller.getById
    // );
    // CREATE
    router.post(routeName, ...(middlewares.create || []), controller.create);
    // UPDATE
    router.patch(`${routeName}/:id`, ...(middlewares.update || []), controller.update);
    // DELETE
    router.delete(`${routeName}/:id`, ...(middlewares.delete || []), controller.delete);
    //Logger.info(`Creating routes for ${routeName}`);
    return router;
};
exports.default = createModelRoutes;
