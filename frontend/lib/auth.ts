/**
 * lib/auth.ts
 * Server-side role-based access control helpers.
 * Never expose service-role keys to the browser.
 * Never trust role/user_id/email values sent by the frontend or unsigned cookies.
 */

import { cookies } from "next/headers";

export type Role = "admin" | "reseller" | "user";

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
  name: string;
  resellerId?: string; // only set for reseller role
}

interface VerifiedSupabaseUser {
  id: string;
  email: string;
  appRole: string | null;
  fullName: string | null;
}

const isMockAuthAllowed = () =>
  process.env.NODE_ENV !== "production" && process.env.ALLOW_MOCK_AUTH === "true";

async function verifySupabaseJwt(token: string): Promise<VerifiedSupabaseUser | null> {
  if (!token || !token.includes(".")) return null;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const apiKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !apiKey) return null;

  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: apiKey,
      },
      cache: "no-store",
    });

    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.id || !data?.email) return null;

    // Authorization MUST use server-controlled app_metadata (never user_metadata).
    const appRole =
      typeof data.app_metadata?.role === "string"
        ? data.app_metadata.role.toLowerCase()
        : null;
    const fullName =
      typeof data.user_metadata?.full_name === "string"
        ? data.user_metadata.full_name
        : null;

    return {
      id: String(data.id),
      email: String(data.email),
      appRole,
      fullName,
    };
  } catch {
    return null;
  }
}

/** Resolve the current session from request cookies (server-side only). */
export async function getServerSession(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const mockEnabled = isMockAuthAllowed();

  // ── ADMIN ──────────────────────────────────────────────────────────────────
  const adminSession = cookieStore.get("nexbyte_admin_session")?.value;
  if (adminSession) {
    if (mockEnabled && adminSession === "mock-admin-session-token") {
      return {
        id: "admin-1",
        email: "admin@nexbyte.com",
        role: "admin",
        name: "Admin Officer",
      };
    }

    const verified = await verifySupabaseJwt(adminSession);
    if (verified) {
      const allowedEmails = (process.env.ADMIN_EMAILS || "")
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean);

      const isAdmin =
        verified.appRole === "admin" ||
        allowedEmails.includes(verified.email.toLowerCase());

      if (isAdmin) {
        return {
          id: verified.id,
          email: verified.email,
          role: "admin",
          name: verified.fullName || "Admin",
        };
      }
    }
  }

  // ── RESELLER ───────────────────────────────────────────────────────────────
  const resellerSession = cookieStore.get("nexbyte_reseller_session")?.value;
  if (resellerSession) {
    if (mockEnabled && resellerSession.startsWith("mock-reseller:")) {
      const parts = resellerSession.replace("mock-reseller:", "").split(":");
      const resellerId = parts[0] || "res-1";
      const email = parts[1] || "reseller@nexbyte.com";
      return {
        id: resellerId,
        email,
        role: "reseller",
        name: "Reseller",
        resellerId,
      };
    }

    const verified = await verifySupabaseJwt(resellerSession);
    if (verified && (verified.appRole === "reseller" || verified.appRole === "admin")) {
      return {
        id: verified.id,
        email: verified.email,
        role: "reseller",
        name: verified.fullName || "Reseller",
        resellerId: verified.id,
      };
    }
  }

  // ── CUSTOMER (USER) ────────────────────────────────────────────────────────
  const userSession = cookieStore.get("nexbyte_customer_session")?.value;
  if (userSession) {
    if (mockEnabled && userSession.startsWith("mock-user:")) {
      const parts = userSession.replace("mock-user:", "").split(":");
      const userId = parts[0] || "cust-1";
      const email = parts[1] || "customer@nexbyte.com";
      return {
        id: userId,
        email,
        role: "user",
        name: "Customer",
      };
    }

    // Strict Supabase JWT verification only — arbitrary string cookies are rejected.
    const verified = await verifySupabaseJwt(userSession);
    if (verified) {
      return {
        id: verified.id,
        email: verified.email,
        role: "user",
        name: verified.fullName || "Customer",
      };
    }
  }

  return null;
}

/** Require a specific role or throw a 401/403-ready object. */
export async function requireRole(allowedRoles: Role[]): Promise<AuthUser> {
  const user = await getServerSession();
  if (!user) {
    throw new AuthError(401, "Authentication required");
  }
  if (!allowedRoles.includes(user.role)) {
    throw new AuthError(403, `Access denied. Required role: ${allowedRoles.join(" or ")}`);
  }
  return user;
}

export class AuthError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "AuthError";
  }
}

/** Helper to parse AuthError into NextResponse-compatible tuple */
export function authErrorResponse(err: unknown): { status: number; message: string } {
  if (err instanceof AuthError) return { status: err.status, message: err.message };
  return { status: 500, message: "Internal server error" };
}
