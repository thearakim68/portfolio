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
      const inspection = document.querySelector(".frameArt");
      const mark = document.querySelector(".byline svg");
      const card = document.createElement("main");
      card.className = "shareCard";
      card.innerHTML = `
        <header><span>Portfolio</span></header>
        <h1>Kim<br>Theara<span>.</span></h1>
        <p>Computer vision<br>&amp; machine learning</p>
        <div class="window">
          <div class="chrome"><b></b><b></b><b></b><span>kimtheara.vercel.app</span></div>
          <div class="screen"></div>
        </div>`;
      card.querySelector("header").prepend(mark.cloneNode(true));
      card.querySelector(".screen").append(inspection);
      document.body.replaceChildren(card);
    });
    await page.addStyleTag({
      content: `
      .shareCard { position:fixed; inset:0; overflow:hidden; background:#f3f0e9; color:#20201f;
        display:flex; justify-content:center; align-items:start; flex-direction:column; padding-left:78px }
      .shareCard header { display:flex; align-items:center; gap:20px; font:20px Consolas,monospace;
        text-transform:uppercase; letter-spacing:.105em; margin-bottom:57px }
      .shareCard header svg { width:55px; height:42px }
      .shareCard h1 { font:610 126px/.92 Space; margin:0 0 38px -6px; letter-spacing:-.068em }
      .shareCard h1 span { margin-left:.045em; color:#f75b1d }
      .shareCard p { font:500 36px/1.1 Space; color:#52504b; letter-spacing:-.048em; margin:0 }
      .window { position:absolute; right:64px; top:62px; width:578px; height:502px; border-radius:18px;
        background:#242422; overflow:hidden; transform:rotate(-3deg); box-shadow:0 28px 45px -12px #35230c40,0 5px 12px #46351d20 }
      .chrome { height:46px; background:#292928; border-bottom:1px solid #ffffff20;
        display:flex; align-items:center; gap:8px; padding:0 20px }
      .chrome b { background:#817f77; border-radius:50%; width:10px; height:10px }
      .chrome b:first-child { background:#ff702d }
      .chrome span { position:absolute; width:100%; left:0; text-align:center; font:15px Consolas,monospace; color:#f3f0e9 }
      .screen { position:relative; height:456px }
      .shareCard .scope { width:585px; margin-top:-40px }
      .shareCard .scope span { font:600 14px Consolas,monospace; text-transform:uppercase }
      .shareCard .instrument { transform:none; bottom:19px; left:0; width:100%; justify-content:center; font:14px Consolas,monospace; text-transform:uppercase }
      .shareCard .instrument input { width:134px }
    `,
    });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: path.resolve(__dirname, "../public/kim-theara-social.jpg"),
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
