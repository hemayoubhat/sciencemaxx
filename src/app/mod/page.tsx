import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions, isAdmin, isMod } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ThreadModBar from "@/components/ThreadModBar";
import UserAdminRow from "@/components/UserAdminRow";

export default async function ModPanel() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  if (!isMod(role)) redirect("/");

  const threads = await prisma.thread.findMany({
    orderBy: { createdAt: "desc" },
    take: 30,
    include: { board: true, _count: { select: { posts: true } } },
  });

  const users = isAdmin(role)
    ? await prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 100 })
    : [];

  return (
    <>
      <h1 className="board-title">Mod Panel</h1>

      <h3>Recent threads</h3>
      {threads.map((t: (typeof threads)[number]) => (
        <div key={t.id} className="thread" style={{ padding: "6px 10px" }}>
          <span className="subject">{t.subject}</span>{" "}
          <Link href={`/${t.board.slug}/thread/${t.id}`}>
            /{t.board.slug}/ No.{t.id.slice(-6)}
          </Link>{" "}
          ({t._count.posts} replies)
          <ThreadModBar threadId={t.id} pinned={t.pinned} locked={t.locked} />
        </div>
      ))}

      {isAdmin(role) && (
        <>
          <h3 style={{ marginTop: 24 }}>Users</h3>
          <table style={{ width: "100%", borderCollapse: "collapse", background: "#fff" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #ccc" }}>
                <th style={{ padding: "4px 8px" }}>Username</th>
                <th style={{ padding: "4px 8px" }}>Role</th>
                <th style={{ padding: "4px 8px" }}>Status</th>
                <th style={{ padding: "4px 8px" }}></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u: (typeof users)[number]) => (
                <UserAdminRow
                  key={u.id}
                  id={u.id}
                  username={u.username}
                  role={u.role}
                  isBanned={u.isBanned}
                  canChangeRole={u.id !== (session?.user as any)?.id}
                />
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}
