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
Object.defineProperty(exports, "__esModule", { value: true });
const autopopulate = function (schema, options = {}) {
    // Default options
    const defaultOptions = {
        maxDepth: 2,
        select: "",
        excludePaths: [],
        customPopulate: {},
    };
    const finalOptions = Object.assign(Object.assign({}, defaultOptions), options);
    // Helper to check if a path should be populated
    const shouldPopulate = (path) => {
        return !finalOptions.excludePaths.includes(path);
    };
    // Get all reference paths from schema
    const getPaths = (schema) => {
        const paths = [];
        schema.eachPath((pathname, schemaType) => {
            var _a, _b;
            // Check for regular references
            if (schemaType.options.ref && shouldPopulate(pathname)) {
                paths.push({
                    path: pathname,
                    options: finalOptions.customPopulate[pathname] || {},
                });
            }
            // Check for array references
            if (schemaType.instance === "Array" &&
                ((_b = (_a = schemaType.caster) === null || _a === void 0 ? void 0 : _a.options) === null || _b === void 0 ? void 0 : _b.ref) &&
                shouldPopulate(pathname)) {
                paths.push({
                    path: pathname,
                    options: finalOptions.customPopulate[pathname] || {},
                });
            }
        });
        return paths;
    };
    // Recursive population function
    const populateRecursive = (doc_1, ...args_1) => __awaiter(this, [doc_1, ...args_1], void 0, function* (doc, currentDepth = 0, maxDepth = finalOptions.maxDepth) {
        if (currentDepth >= maxDepth)
            return doc;
        const paths = getPaths(doc.schema);
        const populateOptions = paths.map(({ path, options }) => (Object.assign(Object.assign({}, options), { path, select: options.select || finalOptions.select })));
        return doc.populate(populateOptions);
    });
    // Add middleware to automatically populate references
    schema.pre(["find", "findOne"], function () {
        const paths = getPaths(schema);
        const populateOptions = paths.map(({ path, options }) => (Object.assign(Object.assign({}, options), { path, select: options.select || finalOptions.select })));
        this.populate(populateOptions);
    });
    // Add method to manually populate with recursive option
    schema.methods.deepPopulate = function (depth) {
        return populateRecursive(this, 0, depth);
    };
};
exports.default = autopopulate;
