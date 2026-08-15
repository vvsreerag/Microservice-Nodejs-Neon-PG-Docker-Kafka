import jwt from "jsonwebtoken";
import { JwtPayload } from "./auth.types";

export function signToken(payload: JwtPayload) {
    const token = jwt.sign(payload, process.env.JWT_SECRET || "secret-token", {
        expiresIn: process.env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });
    return token;
}

export function verifyToken(token: string) {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "secret-token") as JwtPayload;
    return payload;
}