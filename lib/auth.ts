import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { ProfileContext, UserSkill } from "@/lib/types";
import { safeJsonParse } from "@/lib/utils";

const COOKIE_NAME = "pf_session";

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || "pathfinder-ai-hackathon-fallback-secret-2026";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(payload: { userId: string; email: string }): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(getSecretKey());
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getSessionUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return typeof payload.userId === "string" ? payload.userId : null;
  } catch {
    return null;
  }
}

export async function getCurrentUserWithProfile(): Promise<{
  user: { id: string; email: string; name: string; isDemo: boolean; demoPersona: string | null };
  profile: ProfileContext;
} | null> {
  const userId = await getSessionUserId();
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { profile: true },
  });

  if (!user) return null;

  const profileRow =
    user.profile ??
    (await prisma.studentProfile.create({
      data: { userId: user.id },
    }));

  const profile: ProfileContext = {
    userId: user.id,
    name: user.name,
    degree: profileRow.degree,
    year: profileRow.year,
    college: profileRow.college,
    interests: safeJsonParse<string[]>(profileRow.interests, []),
    skills: safeJsonParse<UserSkill[]>(profileRow.skills, []),
    targetRoleSlug: profileRow.targetRoleSlug,
    hoursPerWeek: profileRow.hoursPerWeek,
    timelineWeeks: profileRow.timelineWeeks,
    streakDays: profileRow.streakDays,
    totalHoursLogged: profileRow.totalHoursLogged,
    xpPoints: profileRow.xpPoints,
    badges: safeJsonParse<string[]>(profileRow.badges, []),
  };

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      isDemo: user.isDemo,
      demoPersona: user.demoPersona,
    },
    profile,
  };
}
