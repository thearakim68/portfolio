function offline() {
  return typeof location !== "undefined" && location.protocol === "file:";
}
function query() {
  return typeof location !== "undefined" &&
    /^\?hero=(accuracy|light|tracking|original)$/.test(location.search)
    ? location.search
    : "";
}
export function studyLink(slug: string) {
  return offline() ? "#study/" + slug : "/study/" + slug + "/" + query();
}
export function backLink() {
  return (offline() ? "" : "/" + query()) + "#projects";
}
