"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
exports.default = (0, apollo_server_express_1.gql) `
    type Company {
        _id:ID
        name: String,
        email: String,
        phone: String,
        logo: String,
        bankQr: [String],
        activeDiscount:String
    }
    extend type Query {
        getCompany: Company
    }
`;
