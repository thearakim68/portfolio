import { renderToString } from "react-dom/server";
import App from "./App";
import { studies } from "./studies";
import { scenarios } from "./scenarios";

const host = "https://kimtheara.vercel.app/";
const person = {
  "@type": "Person",
  "@id": host + "#kim-theara",
  name: "Kim Theara",
  url: host,
  image: host + "kim-theara.png",
  jobTitle: "Computer vision & machine learning",
  worksFor: { "@type": "Organization", name: "INTELLIZ Corp." },
  knowsAbout: [
    "Computer vision",
    "Machine learning",
    "Visual inspection",
    "Product design",
  ],
  sameAs: [
    "https://github.com/thearakim68",
    "https://medium.com/@thearakim68",
    "https://www.linkedin.com/in/kimtheara-productdesign-ai-expert/",
  ],
};
function escape(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;");
}
export function pages(html: string) {
  return [
    {
      slug: "",
      title: "Kim Theara | Computer Vision & Machine Learning",
      intro:
        "Kim Theara works on computer vision at INTELLIZ in South Korea. See how he helps cameras count boxes and spot damage, and explore his work in design and teaching.",
    },
    ...scenarios,
    ...studies,
  ].map((s) => {
    const path = s.slug ? "study/" + s.slug + "/" : "";
    const title = s.title + (path ? " | Kim Theara" : ""),
      url = host + path;
    const json = path
      ? {
          "@type": "TechArticle",
          headline: s.title,
          description: s.intro,
          author: person,
        }
      : { "@type": "ProfilePage", mainEntity: person };
    const tags = `<title>${escape(title)}</title>
 <meta name="description" content="${escape(s.intro)}">
 <meta property="og:title" content="${escape(title)}">
 <meta property="og:description" content="${escape(s.intro)}">
 <meta property="og:type" content="${path ? "article" : "profile"}">
 <meta property="og:url" content="${url}">
 <meta property="og:image" content="${host}preview.jpg">
 <meta name="twitter:card" content="summary_large_image">
 <link rel="canonical" href="${url}">
 <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", url, ...json }).replaceAll("<", "\\u003c")}</script>`;
    const markup = renderToString(<App slug={s.slug} />);
    return {
      path,
      url,
      html: html
        .replace(/<title>[\s\S]*?<meta\s+name="description"[^>]*>/, () => tags)
        .replace(
          '<div id="root"></div>',
          () => '<div id="root">' + markup + "</div>",
        ),
    };
  });
}
