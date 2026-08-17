import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, isMod } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  if (!isMod(role)) {
    return NextResponse.json({ error: "Mods only." }, { status: 403 });
  }

  const { pinned, locked } = await req.json();
  const thread = await prisma.thread.update({
    where: { id: params.id },
    data: {
      ...(typeof pinned === "boolean" ? { pinned } : {}),
      ...(typeof locked === "boolean" ? { locked } : {}),
    },
  });

  return NextResponse.json(thread);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  if (!isMod(role)) {
    return NextResponse.json({ error: "Mods only." }, { status: 403 });
  }

  await prisma.thread.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
