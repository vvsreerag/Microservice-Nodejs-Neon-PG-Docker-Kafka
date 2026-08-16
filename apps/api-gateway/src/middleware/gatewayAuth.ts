import type { Request, Response, NextFunction } from "express";
import { AppError, verifyToken } from "shared";
import { getAllowedRoles, isPublicRoute } from "../rbac";

const IDENTITY_HEADER = [
    "x-user-id",
    "x-user-role",
    "x-gateway-secret"
] as const

function stripeIdentityHeader(req: Request) {
    for (const header of IDENTITY_HEADER) {
        delete req.headers[header];

    }
}

function attachGatewaySecret(req: Request) {
    const secret = process.env.GATEWAY_SECRET;
    if (!secret) {
        throw new AppError(500, "GATEWAY_SECRET is not defined");
    }
    req.headers["x-gateway-secret"] = secret;
}

function requestPath(req: Request) {
    const combined = `${req.baseUrl}${req.path}`;
    if (combined.length > 1 && combined.endsWith("/")) {
        return combined.slice(0, -1);
    }
    return combined || "/";
}

function attacUserHeader(req: Request, userId: string, role: string) {

    req.headers["x-user-id"] = userId;
    req.headers["x-user-role"] = role;

}

export function gatewayAuth(req: Request, _res: Response, next: NextFunction) {
    try {
        // stripe identity headers 
        stripeIdentityHeader(req);

        attachGatewaySecret(req);

        const path = requestPath(req);

        if (isPublicRoute(req.method, path)) {
            return next();
        }

        const authHeader = req.header("authorization");

        console.log("authHeader");
        if (!authHeader?.startsWith("Bearer ")) {
            throw new AppError(401, "Missing token");
        }

        const token = authHeader.split(" ")[1];
        const payload = verifyToken(token);

        const allowedRoles = getAllowedRoles(req.method, path);
        if (!allowedRoles) {
            throw new AppError(404, "Route not found");
        }

        if (!allowedRoles.includes(payload.role)) {
            throw new AppError(403, "Forbidden");
        }

        attacUserHeader(req, payload.userId, payload.role);

        next();
    }

    catch (e) {
        if (e instanceof AppError) {
            return next(e);
        }
        return next(new AppError(401, "Unauthorized"))
    }

}