import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions, isMod } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import NewThreadForm from "@/components/NewThreadForm";
import ThreadModBar from "@/components/ThreadModBar";
import PostText from "@/components/PostText";
import { Avatar } from "@/components/Avatar";

export default async function BoardPage({ params }: { params: { board: string } }) {
  const board = await prisma.board.findUnique({ where: { slug: params.board } });
  if (!board) notFound();

  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  const modControls = isMod(role);

  const threads = await prisma.thread.findMany({
    where: { boardId: board.id },
    orderBy: [{ pinned: "desc" }, { bumpedAt: "desc" }],
    include: {
      author: true,
      _count: { select: { posts: true } },
      posts: { orderBy: { createdAt: "desc" }, take: 3, include: { author: true } },
    },
  });

  return (
    <>
      <h1 className="board-title">/{board.slug}/ — {board.name}</h1>
      <p className="board-subtitle">{board.description}</p>

      <NewThreadForm boardSlug={board.slug} />

      {threads.length === 0 && (
        <p style={{ textAlign: "center", color: "#777" }}>No threads yet. Be the first to post.</p>
      )}

      {threads.map((t: (typeof threads)[number]) => {
        const authorRole = t.author?.role;
        const recentReplies = [...t.posts].reverse();
        return (
          <div key={t.id} className={`thread ${t.pinned ? "pinned" : ""}`}>
            <div className="postmeta">
              {t.pinned && <span className="badge pinned">PINNED</span>}
              {t.locked && <span className="badge locked">LOCKED</span>}{" "}
              <Avatar variant={authorRole === "ADMIN" ? "admin" : authorRole === "MOD" ? "mod" : "anon"} />
              <span className="subject">{t.subject}</span>{" "}
              <span className={authorRole && authorRole !== "USER" ? "mod-name" : "name"}>{t.name}</span>
              {authorRole === "ADMIN" && <span className="badge admin">ADMIN</span>}
              {authorRole === "MOD" && <span className="badge mod">MOD</span>}{" "}
              <span className="time">{t.createdAt.toLocaleString()}</span>{" "}
              <Link href={`/${board.slug}/thread/${t.id}`}>No.{t.id.slice(-6)}</Link>
              {modControls && <ThreadModBar threadId={t.id} pinned={t.pinned} locked={t.locked} />}
            </div>
            <div className="clearfix">
              {t.imageUrl && <img src={t.imageUrl} alt="" className="thread-thumb" />}
              <PostText body={t.body} />
            </div>
            <div style={{ fontSize: 11, color: "#555", marginTop: 4 }}>
              {t._count.posts} replies —{" "}
              <Link href={`/${board.slug}/thread/${t.id}`}>
                {t._count.posts > 3 ? `view all replies` : "view thread"}
              </Link>
            </div>
            {recentReplies.length > 0 && (
              <div className="replies">
                {recentReplies.map((p) => (
                  <div key={p.id} className="reply clearfix">
                    <div className="postmeta">
                      <span className={p.author?.role && p.author.role !== "USER" ? "mod-name" : "name"}>
                        {p.name}
                      </span>{" "}
                      <span className="time">{p.createdAt.toLocaleString()}</span>
                    </div>
                    {p.imageUrl && <img src={p.imageUrl} alt="" className="thread-thumb reply-thumb" />}
                    <PostText body={p.body} />
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}
