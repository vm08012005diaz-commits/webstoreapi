import jwt, {
  type JwtPayload,
  type SignOptions,
} from "jsonwebtoken";

const TOKEN_EXPIRATION_SECONDS = 60 * 60;

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error(
      "JWT_SECRET debe contener al menos 32 bytes",
    );
  }

  return secret;
}

export function signAccessToken(userId: number): string {
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error("El identificador del usuario no es válido");
  }

  const options: SignOptions = {
    algorithm: "HS256",
    expiresIn: TOKEN_EXPIRATION_SECONDS,
    issuer: "webstore-api",
    audience: "webstore",
    subject: String(userId),
  };

  return jwt.sign({}, getJwtSecret(), options);
}

export function verifyAccessToken(token: string): JwtPayload {
  const payload = jwt.verify(token, getJwtSecret(), {
    algorithms: ["HS256"],
    issuer: "webstore-api",
    audience: "webstore",
  });

  if (typeof payload === "string") {
    throw new Error("El contenido del token no es válido");
  }

  return payload;
}
