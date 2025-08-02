import { Schema, Document, PopulateOptions, Query } from "mongoose";

interface AutopopulateOptions {
  maxDepth?: number;
  select?: string;
  excludePaths?: string[];
  customPopulate?: {
    [key: string]: PopulateOptions;
  };
}

interface PopulatePathInfo {
  path: string;
  options: PopulateOptions;
}

interface AutopopulateDocument extends Document {
  deepPopulate(depth?: number): Promise<this>;
}

const autopopulate = function <T extends Document>(
  schema: Schema<T>,
  options: AutopopulateOptions = {}
): void {
  // Default options
  const defaultOptions: Required<AutopopulateOptions> = {
    maxDepth: 2,
    select: "",
    excludePaths: [],
    customPopulate: {},
  };

  const finalOptions: Required<AutopopulateOptions> = {
    ...defaultOptions,
    ...options,
  };

  // Helper to check if a path should be populated
  const shouldPopulate = (path: string): boolean => {
    return !finalOptions.excludePaths.includes(path);
  };

  // Get all reference paths from schema
  const getPaths = (schema: Schema): PopulatePathInfo[] => {
    const paths: PopulatePathInfo[] = [];

    schema.eachPath((pathname: string, schemaType: any) => {
      // Check for regular references
      if (schemaType.options.ref && shouldPopulate(pathname)) {
        paths.push({
          path: pathname,
          options: finalOptions.customPopulate[pathname] || {},
        });
      }

      // Check for array references
      if (
        schemaType.instance === "Array" &&
        schemaType.caster?.options?.ref &&
        shouldPopulate(pathname)
      ) {
        paths.push({
          path: pathname,
          options: finalOptions.customPopulate[pathname] || {},
        });
      }
    });

    return paths;
  };

  // Recursive population function
  const populateRecursive = async (
    doc: AutopopulateDocument,
    currentDepth: number = 0,
    maxDepth: number = finalOptions.maxDepth
  ): Promise<AutopopulateDocument> => {
    if (currentDepth >= maxDepth) return doc;

    const paths = getPaths(doc.schema);
    const populateOptions: PopulateOptions[] = paths.map(
      ({ path, options }) => ({
        ...options,
        path,
        select: options.select || finalOptions.select,
      })
    );

    return doc.populate(populateOptions);
  };

  // Add middleware to automatically populate references
  schema.pre(["find", "findOne"], function (this: Query<any, any>) {
    const paths = getPaths(schema);
    const populateOptions: PopulateOptions[] = paths.map(
      ({ path, options }) => ({
        ...options,
        path,
        select: options.select || finalOptions.select,
      })
    );

    this.populate(populateOptions);
  });

  // Add method to manually populate with recursive option
  (schema.methods as any).deepPopulate = function (
    depth?: number
  ): Promise<AutopopulateDocument> {
    return populateRecursive(this, 0, depth);
  };
};

export default autopopulate;
