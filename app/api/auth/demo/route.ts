import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSessionToken, setSessionCookie } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const persona = typeof body.persona === "string" ? body.persona : "ai-student";

    const user =
      (await prisma.user.findFirst({
        where: { isDemo: true, demoPersona: persona },
        include: { profile: true },
      })) ??
      (await prisma.user.findFirst({
        where: { isDemo: true },
        include: { profile: true },
      }));

    if (!user) {
      return NextResponse.json(
        { error: "Demo accounts not seeded yet. Run `npm run seed`." },
        { status: 404 }
      );
    }

    const token = await createSessionToken({ userId: user.id, email: user.email });
    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        demoPersona: user.demoPersona,
      },
      onboardingCompleted: user.profile?.onboardingCompleted ?? true,
    });
  } catch (err) {
    console.error("Demo login error:", err);
    return NextResponse.json({ error: "Demo login failed" }, { status: 500 });
  }
}
