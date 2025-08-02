import { Request, Response, NextFunction } from "express";
import { AnyZodObject, ZodError, ZodEffects, ZodTypeAny } from "zod";
import { formatResponse } from "../utilities/formatRes";

interface ValidationSchema {
  params?: AnyZodObject | ZodEffects<any>;
  body?: AnyZodObject | ZodEffects<any>;
  query?: AnyZodObject | ZodEffects<any>;
}

export const validateRequest = (schema: ValidationSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (schema.params) {
        req.params = await schema.params.parseAsync(req.params);
      }
      if (schema.body) {
        req.body = await schema.body.parseAsync(req.body);
      }
      if (schema.query) {
        req.query = await schema.query.parseAsync(req.query);
      }
      next();
    } catch (error) {
      formatResponse(res, 500, false, "Internal server error", error);
      return;
    }
  };
};
