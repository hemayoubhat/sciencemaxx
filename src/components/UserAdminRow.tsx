"use client";

import { useRouter } from "next/navigation";

export default function UserAdminRow({
  id,
  username,
  role,
  isBanned,
  canChangeRole,
}: {
  id: string;
  username: string;
  role: string;
  isBanned: boolean;
  canChangeRole: boolean;
}) {
  const router = useRouter();

  async function toggleBan() {
    await fetch(`/api/mod/user/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isBanned: !isBanned }),
    });
    router.refresh();
  }

  async function setRole(newRole: string) {
    await fetch(`/api/mod/user/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newRole }),
    });
    router.refresh();
  }

  return (
    <tr>
      <td style={{ padding: "4px 8px" }}>{username}</td>
      <td style={{ padding: "4px 8px" }}>
        {canChangeRole ? (
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="USER">USER</option>
            <option value="MOD">MOD</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        ) : (
          role
        )}
      </td>
      <td style={{ padding: "4px 8px" }}>{isBanned ? "BANNED" : "active"}</td>
      <td style={{ padding: "4px 8px" }}>
        <button onClick={toggleBan}>{isBanned ? "Unban" : "Ban"}</button>
      </td>
    </tr>
  );
}
