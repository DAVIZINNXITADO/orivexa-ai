import type { Request, Response } from "express";
import { createApiApp } from "../server/_core/api";

let apiApp: ReturnType<typeof createApiApp> | undefined;

export default function handler(req: Request, res: Response) {
  apiApp ??= createApiApp();
  return apiApp(req, res);
}
