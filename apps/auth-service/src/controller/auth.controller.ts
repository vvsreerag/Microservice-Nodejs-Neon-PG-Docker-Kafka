import { NextFunction, Request, Response } from "express";
import * as authService from "../services/auth.services";
import { AppError, successResponse } from "shared";

export async function register(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const result = await authService.register(req.body);
        successResponse(res, { result }, 201);
    } catch (error) {
        next(error);
    }
}

export async function login(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const result = await authService.login(req.body);
        successResponse(res, { result }, 200);
    } catch (error) {
        next(error);
    }
}

export async function getMe(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {

        const userId = req.header("x-user-id");
        if (!userId) {
            throw new AppError(401, "User ID not found");
        }
        const result = await authService.getMe(userId);
        successResponse(res, { result }, 200);
    } catch (error) {
        next(error);
    }
}