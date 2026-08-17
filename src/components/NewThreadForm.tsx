"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function NewThreadForm({ boardSlug }: { boardSlug: string }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [postAsAnon, setPostAsAnon] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [open, setOpen] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch(`/api/boards/${boardSlug}/threads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, body, imageUrl, name, postAsAnon }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }
      setSubject("");
      setBody("");
      setImageUrl("");
      setOpen(false);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <button className="postform" style={{ cursor: "pointer" }} onClick={() => setOpen(true)}>
        + Start a new thread
      </button>
    );
  }

  return (
    <form className="postform" onSubmit={handleSubmit}>
      <table>
        <tbody>
          <tr>
            <td>Subject</td>
            <td>
              <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} required />
            </td>
          </tr>
          {session && (
            <tr>
              <td>Name</td>
              <td>
                <input
                  type="text"
                  placeholder={session.user?.name || "Anonymous"}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <label style={{ fontSize: 11 }}>
                  <input
                    type="checkbox"
                    checked={postAsAnon}
                    onChange={(e) => setPostAsAnon(e.target.checked)}
                  />{" "}
                  post as Anonymous
                </label>
              </td>
            </tr>
          )}
          <tr>
            <td>Comment</td>
            <td>
              <textarea rows={5} value={body} onChange={(e) => setBody(e.target.value)} required />
            </td>
          </tr>
          <tr>
            <td>Image URL</td>
            <td>
              <input
                type="text"
                placeholder="optional — link to a chart, figure, etc."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </td>
          </tr>
        </tbody>
      </table>
      {error && <div className="error-msg">{error}</div>}
      <div style={{ marginTop: 6 }}>
        <button type="submit" disabled={submitting}>
          {submitting ? "Posting..." : "New Thread"}
        </button>{" "}
        <button type="button" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </form>
  );
}
