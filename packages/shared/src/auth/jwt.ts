import jwt from "jsonwebtoken";
import { JwtPayload } from "./types";

export function signToken(payload: JwtPayload) {
    const token = jwt.sign(payload, process.env.JWT_SECRET || "secret-token", {
        expiresIn: process.env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });
    return token;
}

export function verifyToken(token: string): JwtPayload {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "secret-token");
    if (typeof payload !== "object" || payload === null || typeof payload.userId !== "string" || (!["USER", "ADMIN"].includes(payload.role))) {
        throw new Error("Invalid token payload");
    }
    return { userId: payload.userId, role: payload.role };
}