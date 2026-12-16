const fs = require("fs"),
  base = "dist/public/",
  read = (f) => fs.readFileSync(base + f, "utf8"),
  data = (type, b) =>
    "data:" + type + ";base64," + Buffer.from(b).toString("base64");
const file = (f, type) => data(type, fs.readFileSync(base + f));
const html = read("index.html").replace(
    /<div id="root">[\s\S]*<\/div>/,
    '<div id="root"></div>',
  ),
  font = file("SpaceGrotesk.ttf", "font/ttf");
const css = read(html.match(/href="\/(assets\/.*?css)"/)[1])
  .replaceAll("/SpaceGrotesk.ttf", font)
  .replaceAll("/paper.png", file("paper.png", "image/png"));
let js = read(html.match(/src="\/(assets\/.*?js)"/)[1]);
for (const name of [
  "kim-theara.png",
  "studies.png",
  "gallery.webp",
  "places.webp",
  "parcel.webp",
  "batch.webp",
  "surface.webp",
  "line.webp",
  "rotor.webp",
  "delivery.webp",
  "tiles.webp",
  "parcel.mp4",
  "surface.mp4",
  "batch.mp4",
]) {
  const type = name.endsWith("mp4")
    ? "video/mp4"
    : name.endsWith("webp")
      ? "image/webp"
      : "image/png";
  js = js.replaceAll("/" + name, file(name, type));
}
const output = html
  .replace("/SpaceGrotesk.ttf", font)
  .replace("/favicon.svg", file("favicon.svg", "image/svg+xml"))
  .replace(
    /<script type="module".*?<\/script>/,
    () =>
      '<script type="module">' +
      js.replaceAll("</script", "<\\/script") +
      "</script>",
  )
  .replace(/<link rel="stylesheet".*?>/, () => "<style>" + css + "</style>");
fs.writeFileSync(process.argv[2] || "dist/Kim-Theara-Interactive.html", output);
