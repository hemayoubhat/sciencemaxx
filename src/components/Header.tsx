import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import HeaderAuthBox from "@/components/HeaderAuthBox";

export default async function Header() {
  const session = await getServerSession(authOptions);
  const boards = await prisma.board.findMany({ orderBy: { slug: "asc" } });

  return (
    <>
      <div className="topbar">
        <Link href="/" className="logo">
          science<span>maxx</span>
        </Link>
        <HeaderAuthBox
          username={session?.user?.name ?? null}
          role={(session?.user as any)?.role ?? null}
        />
      </div>
      <div className="boardbar">
        [
        {boards.map((b: (typeof boards)[number], i: number) => (
          <span key={b.id}>
            <Link href={`/${b.slug}`}>{b.slug}</Link>
            {i < boards.length - 1 ? " / " : ""}
          </span>
        ))}
        ]
      </div>
    </>
  );
}
