"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
exports.default = (0, apollo_server_express_1.gql) `
    type WeeklyCashFlow {
        startDate: String!
        endDate: String!
        totalSales: Float!
        totalExpenses: Float!
        netCashFlow: Float!
    }
    extend type Query {
        getWeeklyCashFlow(startDate: String, endDate: String): WeeklyCashFlow!
    }
`;
