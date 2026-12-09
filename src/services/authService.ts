import bcrypt from "bcryptjs";
import { AppError } from "../errors/AppError";
import { signAccessToken } from "../lib/jwt";
import { prisma } from "../lib/prisma";
import type { LoginInput, RegisterInput } from "../validators/authSchemas";

export async function registerUser(input: RegisterInput) {
  const existingUser = await prisma.users.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (existingUser) {
    throw new AppError("El correo ya está registrado", 409, "EMAIL_ALREADY_EXISTS");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  return prisma.users.create({
    data: {
      first_name: input.first_name,
      last_name: input.last_name,
      email: input.email,
      phone: input.phone ?? null,
      password_hash: passwordHash,
      status: "active",
    },
    select: {
      id: true,
      first_name: true,
      last_name: true,
      email: true,
      phone: true,
      created_at: true,
    },
  });
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.users.findUnique({
    where: { email: input.email },
    select: {
      id: true,
      first_name: true,
      last_name: true,
      email: true,
      password_hash: true,
      status: true,
      user_roles: { select: { roles: { select: { name: true } } } },
    },
  });

  const passwordValid = user
    ? await bcrypt.compare(input.password, user.password_hash)
    : false;

  if (!user || !passwordValid || user.status !== "active") {
    throw new AppError("Correo o contraseña incorrectos", 401, "INVALID_CREDENTIALS");
  }

  await prisma.users.update({
    where: { id: user.id },
    data: { last_login_at: new Date() },
  });

  return {
    accessToken: signAccessToken(user.id),
    token_type: "Bearer" as const,
    expires_in: 3600,
    user: {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      roles: user.user_roles.map((item) => item.roles.name),
    },
  };
}

export async function getCurrentUser(userId: number) {
  return prisma.users.findFirst({
    where: { id: userId, status: "active" },
    select: {
      id: true,
      first_name: true,
      last_name: true,
      email: true,
      phone: true,
      created_at: true,
      user_roles: { select: { roles: { select: { name: true } } } },
    },
  });
}
