"use client";
import { useEffect, useState } from "react";
import { db, demo, loadSpace, sampleSpace, type Space } from "../(lib)/data";
import Directory from "./directory";
import { Button } from "../../components/ui/button";
import { Navii } from "@usenavii/react";

export default function Workspace() {
  // Only fictional profiles can be included in the static HTML.
  const [space, setSpace] = useState<Space | null | undefined>(
    db ? undefined : sampleSpace,
  );
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  useEffect(() => {
    if (!db) {
      setSpace(demo());
      return;
    }
    let current = true;
    const invite =
      new URLSearchParams(location.hash.slice(1)).get("join") || "";
    setCode(invite);
    async function restore() {
      const { data, error } = await db!.auth.getSession();
      if (error) throw error;
      const next = data.session ? await loadSpace(data.session.user.id) : null;
      if (!current) return;
      if (next && invite) {
        history.replaceState(null, "", "/");
        setMessage(
          "This browser already belongs to a workspace. Open your invite in another browser.",
        );
      }
      setSpace(next);
    }
    restore().catch((e) => {
      if (current) setMessage(e.message);
    });
    return () => {
      current = false;
    };
  }, []);
  if (space)
    return (
      <>
        {message && (
          <p className="notice" role="status">
            {message}
          </p>
        )}
        <Directory space={space} update={setSpace} />
      </>
    );
  if (space === undefined)
    return <main className="entry">{message || "Loading directory…"}</main>;
  async function start(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    const name = String(fields.get("name")).trim();
    const title = String(fields.get("title") || "").trim();
    if (!name || (!code && !title)) {
      setMessage("Enter a name for each field.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      let {
        data: { session },
        error,
      } = await db!.auth.getSession();
      if (error) throw error;
      if (!session) {
        const created = await db!.auth.signInAnonymously();
        if (created.error) throw created.error;
        session = created.data.session;
      }
      if (!session) throw Error("Could not start a guest session.");
      const { error: failure } = code
        ? await db!.rpc("accept_invite", { code, display_name: name })
        : await db!.rpc("start_workspace", { title, display_name: name });
      if (failure) throw failure;
      const next = await loadSpace(session.user.id);
      if (!next) throw Error("Reload to open your workspace.");
      history.replaceState(null, "", "/");
      setSpace(next);
    } catch (err) {
      setMessage((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="entry">
      <form onSubmit={start}>
        <Navii as="img" seed="fern" job="artist" size={118} alt="" />
        <h1>{code ? "Join the team" : "Team directory"}</h1>
        <label>
          Your name
          <input name="name" placeholder="Ama Mensah" required maxLength={80} />
        </label>
        {!code && (
          <label>
            Workspace name
            <input
              name="title"
              defaultValue="Fern Studio"
              maxLength={60}
              required
            />
          </label>
        )}
        <Button disabled={busy}>
          {busy ? "Opening…" : code ? "Join workspace" : "Create workspace"}
        </Button>
        <small>
          Guest access stays in this browser. Clearing site data removes your
          access.
        </small>
        {message && <p role="alert">{message}</p>}
      </form>
    </main>
  );
}
