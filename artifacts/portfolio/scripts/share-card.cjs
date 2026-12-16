// Capture the actual homepage inspection, at the share card's final pixel size.
// Run with the Vite server running and Playwright available on NODE_PATH.
const { chromium } = require("playwright");
const path = require("node:path");

async function capture() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 630 },
      reducedMotion: "reduce",
    });
    await page.goto(process.env.PREVIEW_URL || "http://127.0.0.1:5173/");
    await page.waitForSelector(".scope canvas");
    await page.evaluate(async () => {
      await document.fonts.ready;
      const { rotor } = await import("/src/rotor.ts");
      const mark = document.querySelector(".byline svg");
      const dots = document.querySelector(".scope canvas");
      const card = document.createElement("main");
      card.className = "shareCard";
      card.innerHTML = `
        <header><span>Portfolio</span></header>
        <h1>Kim<br>Theara<span>.</span></h1>
        <p>Computer vision<br>&amp; machine learning</p>
        <div class="sensor">
          <div class="dial"></div>
          <div class="disc">
            <canvas width="2160" height="1620"></canvas>
            <div class="scan"></div>
          </div>
          <div class="beam"></div>
          <svg viewBox="0 0 720 540" fill="none" stroke="#ff7135">
            <path d="M333 292v-21h21m19 0h21v21m0 37v21h-21m-19 0h-21v-21" stroke-width="2.7"/>
            <path d="M394 350l59 67h93" stroke-width="1.5"/>
            <circle cx="546" cy="417" r="4" fill="#ff7135"/>
          </svg>
          <div class="tag">Scratch</div>
        </div>`;
      card.querySelector("header").prepend(mark.cloneNode(true));
      rotor(card.querySelector("canvas").getContext("2d"), 0, false);
      // Register the two renderings against the same silhouette.
      const dark = card.querySelector("canvas").cloneNode();
      const ctx = dark.getContext("2d");
      ctx.drawImage(card.querySelector("canvas"), 0, 0);
      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = "#171916";
      ctx.fillRect(0, 0, dark.width, dark.height);
      card.querySelector(".scan").append(dark, dots);
      document.body.replaceChildren(card);
    });
    await page.addStyleTag({
      content: `
      .shareCard {position:fixed;inset:0;overflow:hidden;background:radial-gradient(ellipse 620px 540px at 73% 45%,#464745 0%,#20211f 56%,#141513 100%);color:#f7f4eb;padding-left:70px;display:flex;flex-direction:column;align-items:start;justify-content:center}
      .shareCard:before {content:"";position:absolute;inset:0;background:radial-gradient(circle,#e4dfd14a .88px,transparent 1.1px) 0 0/16px 16px;mask-image:linear-gradient(90deg,transparent 22%,#000 80%)}
      .shareCard header {display:flex;align-items:center;gap:23px;text-transform:uppercase;font:19px/1 Consolas,monospace;letter-spacing:.13em;margin-bottom:58px}
      .shareCard header svg{width:53px;height:40px}
      .shareCard header span{border-left:1px solid #70716b;padding:4px 0 4px 22px;color:#deddd6}
      .shareCard h1{position:relative;z-index:1;font:600 129px/.91 Space;margin:0 0 42px -8px;letter-spacing:-.069em}
      .shareCard h1 span{color:#ff682a;margin-left:.04em}
      .shareCard p{font:460 35px/1.1 Space;letter-spacing:-.046em;margin:0;color:#d3d3cc}
      .sensor{position:absolute;left:422px;top:-9px;width:844px;height:633px}
      .dial {position:absolute;width:604px;height:604px;left:120px;top:14px;border-radius:50%;border:1px solid #f3e6d225}
      .dial:before{content:'';position:absolute;inset:5px;border-radius:50%;background:repeating-conic-gradient(#e4dbcd85 0 .21deg,transparent .21deg 3deg);mask:radial-gradient(closest-side,transparent 97%,black 97%)}
      .sensor svg,.disc,.disc canvas,.scan{position:absolute;inset:0;width:100%;height:100%}
      .disc{filter:drop-shadow(-12px 33px 16px #03040080)}
      .scan{clip-path:polygon(60% 0,100% 0,100% 100%,40% 100%)}
      .disc>canvas{clip-path:polygon(0 0,60% 0,40% 100%,0 100%)}
      .beam{position:absolute;width:3px;height:90%;top:5%;left:50%;transform:rotate(14.93deg);background:linear-gradient(transparent,#ff6123 12%,#ffdda1 54%,#ff642a 86%,transparent);filter:drop-shadow(0 0 3px #ff5711) drop-shadow(0 0 9px #ff4f00) drop-shadow(0 0 15px #ff5f07)}
      .tag{position:absolute;left:76%;top:78%;padding:7px 12px;background:#ff7135;color:#161512;border-radius:4px;text-transform:uppercase;font:700 17px/1 Consolas,monospace;letter-spacing:.04em;transform:translate(-50%,4px)}
    `,
    });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    await page.screenshot({
      path: path.resolve(__dirname, "../public/kim-theara-vision.jpg"),
      quality: 95,
    });
  } finally {
    await browser.close();
  }
}

capture().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
