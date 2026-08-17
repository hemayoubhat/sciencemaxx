import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, isMod } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  if (!isMod(role)) {
    return NextResponse.json({ error: "Mods only." }, { status: 403 });
  }

  await prisma.post.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
