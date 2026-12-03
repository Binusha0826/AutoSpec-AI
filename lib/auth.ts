import { jwtVerify } from "jose";
import { cookies } from "next/headers";

export interface SessionUser {
  userId: string;
  email: string;
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const secret = process.env.AUTH_SECRET;

    if (!secret) {
      throw new Error("AUTH_SECRET is not configured.");
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("autospec-session")?.value;

    if (!token) {
      return null;
    }

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string"
    ) {
      return null;
    }

    return {
      userId: payload.userId,
      email: payload.email,
    };
  } catch {
    return null;
  }
}