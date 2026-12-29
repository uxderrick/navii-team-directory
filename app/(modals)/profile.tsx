import { Select } from "../../components/ui/select";
import * as Dialog from "@radix-ui/react-dialog";
import { useDiscard } from "./use-discard";
import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "../../components/ui/button";
import { packs, type Person } from "../(lib)/people";
import { saveProfile, loadSpace, db, type Space } from "../(lib)/data";
import { Portrait } from "../(components)/portrait";
import Upload from "../(components)/upload";
type Props = {
  person: Person;
  space: Space;
  close: () => void;
  update: (s: Space) => void;
};
export default function Profile({ person, space, close, update }: Props) {
  const [p, set] = useState(() =>
    person.id ? person : { ...person, id: crypto.randomUUID() },
  );
  const [error, warn] = useState("");
  const [busy, wait] = useState(false);
  const [link, invite] = useState("");
  const inviting = db && !person.id;
  const editable = !db || p.id === space.me;
  const dirty = Object.keys(person).some(
    (key) =>
      key !== "id" && p[key as keyof Person] !== person[key as keyof Person],
  );
  const dismiss = useDiscard(dirty, busy, close);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    wait(true);
    warn("");
    try {
      if (inviting) {
        const { data, error } = await db!.rpc("new_invite");
        if (error) throw error;
        invite(location.origin + "/#join=" + data);
        return;
      }
      const clean = {
        ...p,
        name: p.name.trim(),
        team: p.team.trim(),
        role: p.role.trim(),
      };
      if (!clean.name) {
        e.currentTarget
          .querySelector<HTMLInputElement>("input[required]")
          ?.focus();
        throw Error("Enter a name.");
      }
      if (db) {
        await saveProfile(clean);
        const next = await loadSpace(space.me);
        if (next) update(next);
      } else {
        const next = {
          ...space,
          people: person.id
            ? space.people.map((m) => (m.id === p.id ? clean : m))
            : [clean, ...space.people],
        };
        localStorage.setItem("navii-demo", JSON.stringify(next));
        update(next);
      }
    } catch (err) {
      warn((err as Error).message);
    } finally {
      wait(false);
    }
  }
  return (
    <Dialog.Root open onOpenChange={dismiss}>
      <Dialog.Portal>
        <Dialog.Overlay className="veil" />
        <Dialog.Content className="panel" aria-describedby={undefined}>
          <Dialog.Close className="close" aria-label="Close">
            <X />
          </Dialog.Close>
          <Dialog.Title>
            {inviting
              ? "Invite a teammate"
              : !person.id
                ? "Add member"
                : editable
                  ? "Edit profile"
                  : p.name}
          </Dialog.Title>
          <form onSubmit={submit}>
            {!inviting && (
              <div className="preview">
                <div className="mini">
                  <Portrait person={p} />
                </div>
                {editable && (
                  <div>
                    <Upload
                      wait={wait}
                      warn={warn}
                      onPhoto={(photo) => set((prev) => ({ ...prev, photo }))}
                    />
                    {p.photo && (
                      <button
                        type="button"
                        onClick={() => set({ ...p, photo: "" })}
                      >
                        Remove photo
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
            {inviting && !link && (
              <p className="hint">Share a single-use link with one teammate.</p>
            )}
            {link ? (
              <label>
                Anyone with this link can join once. It expires in 7 days.
                <input
                  readOnly
                  value={link}
                  onFocus={(e) => e.target.select()}
                />
              </label>
            ) : (
              <>
                {Object.entries({
                  name: "Full name",

                  role: "Job title",
                  team: "Team",
                  location: "Location",
                  pack: "Avatar style",
                }).map(([field, label]) => {
                  const k = field as keyof Person;
                  if (inviting || (!editable && !inviting && k === "pack"))
                    return null;
                  const attrs = {
                    value: p[k],
                    onChange: (
                      e: React.ChangeEvent<
                        HTMLInputElement | HTMLSelectElement
                      >,
                    ) => set({ ...p, [k]: e.target.value }),
                  };
                  return (
                    <label key={k}>
                      {label}
                      {k === "pack" ? (
                        <Select {...attrs}>
                          {packs.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </Select>
                      ) : (
                        <input
                          {...attrs}
                          required={k === "name"}
                          maxLength={150}
                          readOnly={!editable}
                          type="text"
                        />
                      )}
                    </label>
                  );
                })}
                {editable || inviting ? (
                  <Button disabled={busy}>
                    {inviting
                      ? "Create invite link"
                      : person.id
                        ? "Save changes"
                        : "Add member"}
                  </Button>
                ) : (
                  <Button type="button" onClick={close}>
                    Done
                  </Button>
                )}
              </>
            )}
            {error && <p role="alert">{error}</p>}
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
