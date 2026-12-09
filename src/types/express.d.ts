declare global {
  namespace Express {
    interface Request {
      id: string;
    }

    interface Locals {
      auth?: { userId: number };
      authenticatedUserId?: number;
    }
  }
}

export {};
