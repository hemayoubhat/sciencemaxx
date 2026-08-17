import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const body = await req.json();
  const { body: postBody, imageUrl, name, postAsAnon, replyToNo } = body;

  if (!postBody?.trim()) {
    return NextResponse.json({ error: "Reply body is required." }, { status: 400 });
  }

  const thread = await prisma.thread.findUnique({ where: { id: params.id } });
  if (!thread) {
    return NextResponse.json({ error: "Thread not found." }, { status: 404 });
  }
  if (thread.locked) {
    return NextResponse.json({ error: "This thread is locked." }, { status: 403 });
  }

  const userId = (session?.user as any)?.id as string | undefined;
  const useAnon = postAsAnon || !userId;

  const post = await prisma.post.create({
    data: {
      threadId: thread.id,
      body: postBody.trim().slice(0, 5000),
      imageUrl: imageUrl?.trim() || null,
      name: useAnon ? "Anonymous" : name?.trim().slice(0, 50) || session?.user?.name || "Anonymous",
      authorId: useAnon ? null : userId,
      replyToNo: replyToNo || null,
    },
  });

  await prisma.thread.update({
    where: { id: thread.id },
    data: { bumpedAt: new Date() },
  });

  return NextResponse.json(post, { status: 201 });
}
