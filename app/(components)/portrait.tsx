import { Navii } from "@usenavii/react";
import { memo, useState } from "react";
import type { Person } from "../(lib)/people";
export const Portrait = memo(function Portrait({ person: p }: { person: Person }) {
  const [failed, fail] = useState("");
  if (p.photo && failed !== p.photo)
    return (
      <img
        className="photo"
        src={p.photo}
        alt=""
        onError={() => fail(p.photo)}
      />
    );
  return (
    <Navii
      as="img"
      alt=""
      seed={p.id || p.name || "fern"}
      size={256}
      background="none"
      professionParts={{ classic: true }}
      job={p.pack === "Profession" ? p.role : undefined}
      packs={
        p.pack === "Office Bright"
          ? ["office-bright"]
          : p.pack === "Office Mono"
            ? ["office"]
            : []
      }
    />
  );
});
