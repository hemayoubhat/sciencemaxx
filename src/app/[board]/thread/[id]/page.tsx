import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions, isMod } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ThreadModBar from "@/components/ThreadModBar";
import PostModBar from "@/components/PostModBar";
import ReplyForm from "@/components/ReplyForm";
import PostText from "@/components/PostText";
import { Avatar } from "@/components/Avatar";

export default async function ThreadPage({
  params,
  searchParams,
}: {
  params: { board: string; id: string };
  searchParams: { quote?: string };
}) {
  const board = await prisma.board.findUnique({ where: { slug: params.board } });
  if (!board) notFound();

  const thread = await prisma.thread.findUnique({
    where: { id: params.id },
    include: {
      author: true,
      posts: { orderBy: { createdAt: "asc" }, include: { author: true } },
    },
  });
  if (!thread || thread.boardId !== board.id) notFound();

  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  const modControls = isMod(role);
  const authorRole = thread.author?.role;

  return (
    <>
      <p>
        <Link href={`/${board.slug}`}>← back to /{board.slug}/</Link>
      </p>

      <div className={`thread ${thread.pinned ? "pinned" : ""}`}>
        <div className="postmeta">
          {thread.pinned && <span className="badge pinned">PINNED</span>}
          {thread.locked && <span className="badge locked">LOCKED</span>}{" "}
          <Avatar variant={authorRole === "ADMIN" ? "admin" : authorRole === "MOD" ? "mod" : "anon"} />
          <span className="subject">{thread.subject}</span>{" "}
          <span className={authorRole && authorRole !== "USER" ? "mod-name" : "name"}>{thread.name}</span>
          {authorRole === "ADMIN" && <span className="badge admin">ADMIN</span>}
          {authorRole === "MOD" && <span className="badge mod">MOD</span>}{" "}
          <span className="time">{thread.createdAt.toLocaleString()}</span> No.{thread.id.slice(-6)}
          {modControls && (
            <ThreadModBar
              threadId={thread.id}
              pinned={thread.pinned}
              locked={thread.locked}
              onDeleteRedirectTo={`/${board.slug}`}
            />
          )}
        </div>
        <div className="clearfix">
          {thread.imageUrl && <img src={thread.imageUrl} alt="" className="thread-thumb" />}
          <PostText body={thread.body} />
        </div>
      </div>

      <div className="replies">
        {thread.posts.map((p: (typeof thread.posts)[number]) => {
          const pRole = p.author?.role;
          return (
            <div key={p.id} id={`p${p.id.slice(-6)}`} className="reply clearfix">
              <div className="postmeta">
                <span className={pRole && pRole !== "USER" ? "mod-name" : "name"}>{p.name}</span>
                {pRole === "ADMIN" && <span className="badge admin">ADMIN</span>}
                {pRole === "MOD" && <span className="badge mod">MOD</span>}{" "}
                <span className="time">{p.createdAt.toLocaleString()}</span> No.{p.id.slice(-6)}{" "}
                <Link href={`/${board.slug}/thread/${thread.id}?quote=${p.id.slice(-6)}#replyform`}>
                  [reply]
                </Link>
                {modControls && <PostModBar postId={p.id} />}
              </div>
              {p.imageUrl && <img src={p.imageUrl} alt="" className="thread-thumb reply-thumb" />}
              <PostText body={p.body} />
            </div>
          );
        })}
      </div>

      {!thread.locked ? (
        <div id="replyform">
          <ReplyForm threadId={thread.id} quoteNo={searchParams.quote} />
        </div>
      ) : (
        <p style={{ textAlign: "center", color: "#777" }}>This thread is locked. No new replies.</p>
      )}
    </>
  );
}
