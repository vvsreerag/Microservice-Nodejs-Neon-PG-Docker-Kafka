import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError";

export function requireGatewaySecret(req: Request, _res: Response, next: NextFunction) {
    const expected = process.env.GATEWAY_SECRET;
    if (!expected) {
        throw new AppError(500, "GATEWAY_SECRET is not defined");
    }
    const incoming = req.headers["x-gateway-secret"];
    if (!incoming || incoming !== expected) {
        throw new AppError(403, "Forbidden");
    }

    next();
}