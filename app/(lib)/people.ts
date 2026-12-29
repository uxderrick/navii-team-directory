export type Person = {
  id: string;
  name: string;
  role: string;
  team: string;
  location: string;
  pack: string;
  photo: string;
};
export const packs = ["Profession", "Classic", "Office Bright", "Office Mono"];
export const empty: Person = {
  id: "",
  name: "",
  role: "",
  team: "",
  location: "",
  pack: packs[0],
  photo: "",
};
export const samples: Person[] = [
  ["Ama Mensah", "Product Designer", "Design", "Accra, Ghana"],
  ["Leo Martin", "Software Developer", "Engineering", "Paris, France"],
  ["Zara Ali", "Photographer", "Creative", "London, UK"],
  ["Eli Davis", "Customer Support", "Operations", "Brooklyn, USA"],
  ["Noah Okafor", "Product Manager", "Product", "Lagos, Nigeria"],
  ["Mei Chen", "Data Analyst", "Product", "Singapore"],
  ["Nia Jones", "Artist", "Creative", "Toronto, Canada"],
  ["Theo Silva", "Filmmaker", "Creative", "Lisbon, Portugal"],
  ["Ayo Bello", "Musician", "Creative", "Lagos, Nigeria"],
  ["Lina Patel", "Accountant", "Operations", "Mumbai, India"],
  ["Sam Kim", "IT Technician", "Engineering", "Seoul, Korea"],
  ["Mia Cruz", "Writer", "Creative", "Madrid, Spain"],
].map(([name, role, team, location]) => {
  const id = name.split(" ")[0].toLowerCase();
  return {
    ...empty,
    name,
    role,
    team,
    location,
    id,
  };
});
export function filterPeople(
  people: Person[],
  q: string,
  team: string,
  starred: string[] | null,
) {
  return people.filter(
    (p) =>
      (!team || p.team === team) &&
      (!starred || starred.includes(p.id)) &&
      [p.name, p.role, p.location, p.team]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
}
