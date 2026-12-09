import jwt from "jsonwebtoken";
import {
  signAccessToken,
  verifyAccessToken,
} from "../lib/jwt";

const TEST_SECRET = "test-secret-with-more-than-thirty-two-bytes";

describe("JWT access tokens", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = TEST_SECRET;
  });

  it("signs and verifies a token for the requested user", () => {
    const token = signAccessToken(42);
    const payload = verifyAccessToken(token);

    expect(payload.sub).toBe("42");
    expect(payload.iss).toBe("webstore-api");
    expect(payload.aud).toBe("webstore");
    expect(payload.exp).toBeGreaterThan(payload.iat ?? 0);
  });

  it("rejects a token signed with another secret", () => {
    const token = jwt.sign({}, "a-different-secret-with-more-than-32-bytes", {
      algorithm: "HS256",
      issuer: "webstore-api",
      audience: "webstore",
      subject: "42",
    });

    expect(() => verifyAccessToken(token)).toThrow();
  });

  it("rejects invalid user identifiers", () => {
    expect(() => signAccessToken(0)).toThrow(
      "El identificador del usuario no es válido",
    );
  });
});
