import { ApiError, type IdentityApi, type LoginInput, type Session } from "../types";
import { delay } from "./delay";

interface DemoUser {
  userId: string;
  password: string;
}

const DEMO_USERS: Record<string, DemoUser> = {
  "demo@tenant-alpha.example": { userId: "user-demo", password: "password123" },
  "empty@tenant-alpha.example": { userId: "user-empty", password: "password123" },
  "error@tenant-alpha.example": { userId: "user-error", password: "password123" },
};

export class MockIdentityApi implements IdentityApi {
  async login({ email, password }: LoginInput): Promise<Session> {
    await delay(500);

    const account = DEMO_USERS[email.toLowerCase()];
    if (!account || account.password !== password) {
      throw new ApiError("Invalid email or password.", "invalid_credentials");
    }

    return {
      userId: account.userId,
      email,
      token: `mock-token-${account.userId}`,
    };
  }
}
