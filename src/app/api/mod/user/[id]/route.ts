import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, isAdmin, isMod } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Mods can ban users. Only admins can change roles (promote/demote mods).
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  if (!isMod(role)) {
    return NextResponse.json({ error: "Mods only." }, { status: 403 });
  }

  const { isBanned, newRole } = await req.json();
  const data: Record<string, unknown> = {};

  if (typeof isBanned === "boolean") data.isBanned = isBanned;

  if (newRole) {
    if (!isAdmin(role)) {
      return NextResponse.json({ error: "Only admins can change roles." }, { status: 403 });
    }
    data.role = newRole;
  }

  const user = await prisma.user.update({ where: { id: params.id }, data });
  return NextResponse.json({ id: user.id, username: user.username, role: user.role, isBanned: user.isBanned });
}
