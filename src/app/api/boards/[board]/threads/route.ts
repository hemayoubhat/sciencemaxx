import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request, { params }: { params: { board: string } }) {
  const session = await getServerSession(authOptions);
  const body = await req.json();
  const { subject, body: postBody, imageUrl, name, postAsAnon } = body;

  if (!subject?.trim() || !postBody?.trim()) {
    return NextResponse.json({ error: "Subject and body are required." }, { status: 400 });
  }

  const board = await prisma.board.findUnique({ where: { slug: params.board } });
  if (!board) {
    return NextResponse.json({ error: "Board not found." }, { status: 404 });
  }

  const userId = (session?.user as any)?.id as string | undefined;
  const useAnon = postAsAnon || !userId;

  const thread = await prisma.thread.create({
    data: {
      boardId: board.id,
      subject: subject.trim().slice(0, 200),
      body: postBody.trim().slice(0, 5000),
      imageUrl: imageUrl?.trim() || null,
      name: useAnon ? "Anonymous" : name?.trim().slice(0, 50) || session?.user?.name || "Anonymous",
      authorId: useAnon ? null : userId,
    },
  });

  return NextResponse.json(thread, { status: 201 });
}
