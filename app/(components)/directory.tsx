import { filterUrl, readFilters, type Filters } from "../(lib)/filters";
import { Select } from "../../components/ui/select";
import { useEffect, useState } from "react";
import {
  Flower,
  Search,
  Star,
  LayoutGrid,
  List,
  Plus,
  ArrowUpRight,
} from "lucide-react";
import { db, type Space } from "../(lib)/data";
import { filterPeople, type Person, empty } from "../(lib)/people";
import { Portrait } from "./portrait";
import dynamic from "next/dynamic";
import { Button } from "../../components/ui/button";
const Profile = dynamic(() => import("../(modals)/profile"));

export default function Directory({
  space,
  update,
}: {
  space: Space;
  update: (s: Space) => void;
}) {
  const [filters, setFilters] = useState<Filters>({
    q: "",
    team: "",
    only: false,
    list: false,
  });
  const { q, team, only, list } = filters;
  useEffect(() => {
    const restore = () => setFilters(readFilters(new URL(location.href)));
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function change(patch: Partial<Filters>, replace = false) {
    const next = { ...filters, ...patch };
    const url = filterUrl(new URL(location.href), next);
    if (url.href === location.href) return;
    if (replace) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
    setFilters(next);
  }
  const [stars, save] = useState<string[]>([]);
  const [selected, open] = useState<Person | null>(null);
  const storageKey = "stars:" + space.me;
  useEffect(
    () => save(JSON.parse(localStorage.getItem(storageKey) || "[]")),
    [storageKey],
  );
  const me = space.people.find((p) => p.id === space.me)!;
  const people = filterPeople(space.people, q, team, only ? stars : null);
  const teams = [
    ...new Set(space.people.map((p) => p.team).filter(Boolean)),
  ].sort();
  return (
    <>
      <a className="skip" href="#directory">
        Skip to content
      </a>
      <header>
        <nav>
          <strong>
            <Flower size={31} strokeWidth={3} />
            {space.title}
          </strong>
          <div className="tabs" data-starred={only}>
            {["Directory", "Starred"].map((s, i) => (
              <button
                key={s}
                aria-pressed={only === !!i}
                onClick={() => change({ only: !!i })}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="account">
            {!db && <small>Demo workspace</small>}
            <button aria-label="My profile" onClick={() => open(me)}>
              <Portrait person={me} />
            </button>
          </div>
        </nav>
      </header>
      <main id="directory" tabIndex={-1}>
        <div className="heading">
          <h1>
            {only ? "Starred" : "People"} <sup>{people.length}</sup>
          </h1>
          {space.owner && (
            <Button onClick={() => open(empty)}>
              <Plus size={19} />
              {db ? "Invite" : "Add member"}
            </Button>
          )}
        </div>
        <div className="tools">
          <label className="search">
            <Search size={20} />
            <input
              type="search"
              placeholder="Search by name, role or location"
              aria-label="Search people"
              value={q}
              onChange={(e) => change({ q: e.target.value }, true)}
            />
          </label>
          <Select
            value={team}
            aria-label="Team"
            onChange={(e) => change({ team: e.target.value })}
          >
            <option value="">All teams</option>
            {teams.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
          <div className="switch">
            {[LayoutGrid, List].map((Icon, i) => (
              <button
                key={i}
                aria-label={i ? "List view" : "Grid view"}
                aria-pressed={list === !!i}
                onClick={() => change({ list: !!i })}
              >
                <Icon size={18} />
              </button>
            ))}
          </div>
        </div>
        <div className={list ? "rows" : "grid"}>
          {people.map((p) => {
            const active = stars.includes(p.id);
            return (
              <article
                key={p.id}
                className={"tone" + (Math.max(0, space.people.indexOf(p)) % 8)}
              >
                <button className="person" onClick={() => open(p)}>
                  <span className="portrait">
                    <Portrait person={p} />
                  </span>
                  <span className="bio">
                    <b>{p.name}</b>
                    <span>{p.role || p.team || "Member"}</span>
                  </span>
                  {list && <span className="city">{p.location}</span>}
                </button>
                <button
                  className="star"
                  aria-label={"Star " + p.name}
                  aria-pressed={active}
                  onClick={() => {
                    const next = active
                      ? stars.filter((id) => id !== p.id)
                      : [...stars, p.id];
                    localStorage.setItem(storageKey, JSON.stringify(next));
                    save(next);
                  }}
                >
                  <Star size={17} fill={active ? "currentColor" : "none"} />
                </button>
                <button
                  className="mail"
                  aria-label={"View " + p.name}
                  onClick={() => open(p)}
                >
                  <ArrowUpRight size={18} />
                </button>
              </article>
            );
          })}
        </div>
        {!people.length && (
          <div className="empty">
            <h2>
              {only && !stars.length
                ? "Star someone to find them here"
                : "No matching teammates"}
            </h2>
            <Button
              variant="outline"
              onClick={() => {
                change({ q: "", team: "", only: false });
              }}
            >
              Show everyone
            </Button>
          </div>
        )}
        <footer>
          Avatars by <a href="https://navii.dev">Navii</a>
          {!db && (
            <button
              onClick={() => {
                if (
                  !window.confirm(
                    "Reset the demo? This removes your edits, added profiles, photos and stars from this browser.",
                  )
                )
                  return;
                localStorage.removeItem("navii-demo");
                localStorage.removeItem(storageKey);
                location.replace(location.pathname);
              }}
            >
              Reset demo
            </button>
          )}
        </footer>
      </main>
      {selected && (
        <Profile
          person={selected}
          space={space}
          close={() => open(null)}
          update={(s) => {
            update(s);
            change({ q: "", team: "", only: false }, true);
            open(null);
          }}
        />
      )}
    </>
  );
}
