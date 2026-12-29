export function readFilters(url: URL) {
  const params = url.searchParams;
  return {
    q: params.get("q") ?? "",
    team: params.get("team") ?? "",
    only: params.get("tab") === "starred",
    list: params.get("view") === "list",
  };
}

export type Filters = ReturnType<typeof readFilters>;

export function filterUrl(url: URL, filters: Filters) {
  const next = new URL(url);
  const params = {
    q: filters.q,
    team: filters.team,
    tab: filters.only ? "starred" : "",
    view: filters.list ? "list" : "",
  };
  for (const [key, value] of Object.entries(params)) {
    if (value) next.searchParams.set(key, value);
    else next.searchParams.delete(key);
  }
  return next;
}
