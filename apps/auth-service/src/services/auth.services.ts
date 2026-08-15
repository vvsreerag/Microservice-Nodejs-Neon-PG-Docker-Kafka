import { RegisterInput, LoginInput } from "../schemas/auth.schemas";
import { findByEmail, createUser, findUserById } from "../repository/user.repository";
import { AppError } from "shared";
import bcrypt from "bcryptjs";
import { convertToPublicUser } from "../utils/auth.utils";
import { signToken } from "../types/jwt";


export async function register(input: RegisterInput) {
    const existingUser = await findByEmail(input.email);
    if (existingUser) {
        throw new AppError(409, "User with this email already exists.");
    }

    const hashedPassword = await bcrypt.hash(input.password_hash, 10);
    const user = await createUser({ email: input.email, name: input.name, password_hash: hashedPassword, role: "USER" });
    return convertToPublicUser(user);


}

export async function login(input: LoginInput) {
    const existingUser = await findByEmail(input.email);
    if (!existingUser) {
        throw new AppError(401, "Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(input.password_hash, existingUser.password_hash);
    if (!isPasswordValid) {
        throw new AppError(401, "Invalid credentials");
    }

    const token = signToken({ userId: existingUser.id, role: existingUser.role });
    return { token, user: convertToPublicUser(existingUser) };
}

export async function getMe(userId: string) {
    const user = await findUserById(userId);
    if (!user) {
        throw new AppError(404, "User not found");
    }
    return convertToPublicUser(user);
}