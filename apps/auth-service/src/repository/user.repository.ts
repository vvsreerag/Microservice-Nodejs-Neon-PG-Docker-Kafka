import { getPool } from "shared";
import { User, UserRole } from "../types/auth.types";

export async function createUser(user: {
    name: string,
    email: string,
    password_hash: string,
    role: UserRole,
}): Promise<User> {
    const result = await getPool().query<User>(
        "INSERT INTO users (email, password_hash, role, name) VALUES ($1, $2, $3, $4) RETURNING id, email, password_hash, role, created_at, updated_at",
        [user.email, user.password_hash, user.role ?? "USER", user.name]
    );
    return result.rows[0];
}

export async function findByEmail(email: string): Promise<User | null> {
    const result = await getPool().query<User>(
        "SELECT id, email, password_hash, role, created_at, updated_at FROM users WHERE email = $1",
        [email]
    );
    return result.rows[0];
}

export async function getAllUsers(): Promise<User[]> {
    const result = await getPool().query<User>(
        "SELECT id, email, password_hash, role, created_at, updated_at FROM users"
    );
    return result.rows;
}

export async function findUserById(id: string): Promise<User | null> {
    const result = await getPool().query<User>(
        "SELECT id, email, password_hash, role, created_at, updated_at FROM users WHERE id = $1",
        [id]
    );
    return result.rows[0];
}

