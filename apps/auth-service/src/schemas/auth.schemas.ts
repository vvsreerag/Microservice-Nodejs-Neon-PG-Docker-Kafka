import z from "zod";


export const registerSchema = z.object({
    name: z.string().min(3).max(255),
    email: z.string().email(),
    password_hash: z.string().min(6).max(255),
});


export const loginSchema = z.object({
    email: z.string().email(),
    password_hash: z.string().min(6).max(255),
});


export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;