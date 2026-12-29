import { createClient } from "@supabase/supabase-js";
import { type Person, empty, samples } from "./people";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const db = url && key ? createClient(url, key) : null;
export type Space = {
  title: string;
  owner: boolean;
  people: Person[];
  me: string;
};
export const sampleSpace: Space = {
  title: "Fern Studio",
  owner: true,
  people: samples,
  me: "ama",
};

export function demo(): Space {
  return JSON.parse(localStorage.getItem("navii-demo") || "null") ?? sampleSpace;
}
export async function loadSpace(uid: string): Promise<Space | null> {
  const { data, error } = await db!.from("profiles").select("*").order("name");
  if (error) throw error;
  const mine = data.find((p) => p.id === uid);
  if (!mine) return null;
  const { data: space, error: e } = await db!
    .from("workspaces")
    .select("*")
    .eq("id", mine.workspace)
    .single();
  if (e) throw e;
  const people = await Promise.all(
    data.map(async (p) => ({
      ...empty,
      ...p,
      photo: p.photo
        ? (await db!.storage.from("portraits").createSignedUrl(p.photo, 3600))
            .data?.signedUrl || ""
        : "",
    })),
  );
  return {
    title: space.title,
    owner: space.owner === uid,
    people: [...people, ...space.sample_people],
    me: uid,
  };
}
export async function saveProfile(person: Person) {
  const { name, role, team, location, pack } = person;
  let photo = person.photo;
  if (photo.startsWith("data:")) {
    const file = await (await fetch(photo)).blob();
    photo = person.id + "/" + crypto.randomUUID() + ".jpg";
    const { error } = await db!.storage.from("portraits").upload(photo, file);
    if (error) throw error;
  }
  const { error } = await db!
    .from("profiles")
    .update({
      name,
      role,
      team,
      location,
      pack,
      ...(photo.startsWith("https:") || photo.startsWith("http:")
        ? {}
        : { photo }),
    })
    .eq("id", person.id)
    .select("id")
    .single();
  if (error) throw error;
}
export async function shrink(file: File) {
  if (
    file.size > 8 * 1024 * 1024 ||
    !["image/png", "image/jpeg", "image/webp"].includes(file.type)
  )
    throw Error("Choose a JPG, PNG or WebP under 8 MB.");
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 400;
  canvas
    .getContext("2d")!
    .drawImage(
      image,
      (image.width - side) / 2,
      (image.height - side) / 2,
      side,
      side,
      0,
      0,
      400,
      400,
    );
  image.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}
