"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";

export default function HeaderAuthBox({
  username,
  role,
}: {
  username: string | null;
  role: string | null;
}) {
  return (
    <nav>
      {username ? (
        <>
          <span style={{ color: "#fff", fontSize: 12 }}>
            {username}
            {role === "ADMIN" && <span className="badge admin">ADMIN</span>}
            {role === "MOD" && <span className="badge mod">MOD</span>}
          </span>
          {(role === "MOD" || role === "ADMIN") && <Link href="/mod">Mod Panel</Link>}
          <a href="#" onClick={(e) => { e.preventDefault(); signOut({ callbackUrl: "/" }); }}>
            Log out
          </a>
        </>
      ) : (
        <>
          <Link href="/login">Log in</Link>
          <Link href="/register">Register</Link>
        </>
      )}
    </nav>
  );
}
