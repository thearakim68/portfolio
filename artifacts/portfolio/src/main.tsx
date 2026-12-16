import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { scenarios } from "./scenarios";
import "./index.css";
import "./cases.css";
import "./story.css";
import "./cinema.css";
import "./book.css";
import "./live.css";
import "./workstation.css";
import "./touch.css";
const option = new URLSearchParams(location.search).get("hero");
const matched = scenarios.findIndex((s) => s.slug === option);
const variant = matched === -1 ? 0 : matched;
const root = document.getElementById("root")!;
const app = (
  <App
    slug={
      location.protocol === "file:"
        ? ""
        : location.pathname.match(/^\/study\/([^/]+)/)?.[1]
    }
    variant={variant}
  />
);
if (root.hasChildNodes() && !option && !location.hash.startsWith("#study/"))
  hydrateRoot(root, app);
else createRoot(root).render(app);
