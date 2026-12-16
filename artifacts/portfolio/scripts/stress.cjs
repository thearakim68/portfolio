// Run with Playwright and Chrome installed. Pass a preview URL or file URL as the first argument.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || "playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    let p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    let errors = [],
      issues = [];
    const home = process.argv[2] || "http://127.0.0.1:4188/";
    p.setDefaultTimeout(5000);
    p.on("pageerror", (e) => errors.push(e.message.slice(0, 140)));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 160));
    });
    const wait = (n) => p.waitForTimeout(n),
      click = (s) => p.locator(s).first().click();
    await p.goto(home);
    await p.waitForFunction(
      () => document.querySelector(".track input")?.valueAsNumber > 0,
    );
    let state = () =>
      p.evaluate(() => document.querySelector(".cargo").style.transform);
    const pos = await state();
    await wait(300);
    assert.notEqual(pos, await state());
    await click(".play");
    const fixed = await state();
    await wait(390);
    assert.equal(fixed, await state());
    for (let i = 0; i < 36; i++)
      await click(
        i % 3 === 0
          ? ".arrows button:first-child"
          : ".arrows button:last-child",
      );
    assert.equal(
      await p.locator(".play").getAttribute("aria-label"),
      "Play stories",
    );
    for (let i = 0; i < 12; i++) {
      await p.locator(".track input").press(i % 2 ? "End" : "Home");
      await click(".arrows button:last-child");
    }
    console.log("48 changes, pause & seek passed");
    await p.emulateMedia({ reducedMotion: "reduce" });
    for (const [i, after] of [
      [1, 5],
      [0, 40],
      [2, 10],
    ]) {
      await p.locator(".chapterPick select").selectOption(String(i));
      await click(".toggle button:last-child");
      assert.equal(+(await p.locator(".meter strong").innerText()), after);
      const control = p.locator("#test-value");
      await control.press("End");
      assert.ok(
        +(await p.locator(".meter strong").innerText()) !== after,
        "Slider changed the result",
      );
      await control.press("Home");
      await click(".trialControl button");
      assert.equal(
        await p
          .locator(".toggle button:first-child")
          .getAttribute("aria-pressed"),
        "true",
      );
    }
    assert.equal(await p.locator(".simulations .project").count(), 3);
    assert.equal(await p.locator(".toolGrid .project").count(), 4);
    for (let i = 0; i < 3; i++) {
      await p.locator(".pin").nth(i).click();
      assert.equal(
        await p.locator(".timeline [aria-pressed=true] span").innerText(),
        ["South Korea", "Cambodia", "Japan"][i],
      );
    }
    for (let i = 0; i < 4; i++) await p.locator(".entry button").nth(i).click();
    console.log(
      "Results, sliders, project groups, career map, community passed",
    );
    let sizes = [
      711, 712, 720, 732, 320, 340, 360, 374, 375, 380, 381, 390, 412, 428, 450,
      480, 520, 570, 620, 640, 650, 699, 700, 701, 710, 750, 768, 820, 821, 850,
      900, 901, 992, 1024, 1100, 1130, 1131, 1160, 1200, 1280, 1366, 1440, 1536,
      1660, 1920, 2048,
    ];
    for (const width of sizes) {
      await p.setViewportSize({
        width,
        height: Math.max(640, Math.min(980, (width * 0.75) | 0)),
      });
      let rows = await p.evaluate(() => {
        let a = [],
          bb = (e) => e.getBoundingClientRect();
        for (let el of document.querySelectorAll(
          "header a,header button,nav,.introLinks a,.pin span,.deck button,.career button,.grid a,.toggle button,.trialControl button,.roleText,.roleText p,.workHead,.footlinks a,.shelf a,h1,h2,h3,.chapterPick label",
        )) {
          let r = bb(el);
          if (!r.width) continue;
          if (
            r.left < -0.6 ||
            r.right > innerWidth + 0.6 ||
            (el.scrollWidth > el.clientWidth + 3 &&
              el.clientWidth > 0 &&
              el.tagName !== "H1")
          )
            a.push([
              el.className || el.tagName,
              el.innerText.slice(0, 14),
              r.left | 0,
              r.right | 0,
              el.scrollWidth,
              el.clientWidth,
            ]);
        }
        let nav = bb(document.querySelector("nav")),
          contact = bb(document.querySelector(".mastContact")),
          brand = bb(document.querySelector(".signature"));
        if (nav.width && (nav.right > contact.left || nav.left < brand.right))
          a.push(["menu", nav.left, nav.right, contact.left, brand.right]);
        if (document.body.scrollWidth > innerWidth) a.push(["overflow"]);
        return a;
      });
      if (rows.length) issues.push([width, rows]);
    }
    console.log(
      "46 layout checks",
      issues.length,
      JSON.stringify(issues).slice(0, 890),
    );
    await p.setViewportSize({ width: 390, height: 844 });
    for (let i = 0; i < 7; i++) {
      await p.locator(".grid a").nth(i).click();
      await p.locator(".study .lead").waitFor();
      if (i < 3) {
        await p.locator(".console input").first().press("End");
        await click(".simTop button");
      } else {
        await p.waitForFunction(
          () => document.querySelector(".chart b")?.innerText !== "…",
        );
        await click(".chart button:last-child");
        await click(".compare button:first-child");
      }
      assert.equal(await p.evaluate(() => document.body.scrollWidth), 390);
      await click(".study header a");
      await p.locator(".simulations").waitFor();
    }
    await click(".menu");
    await click('nav a[href="#experience"]');
    await wait(200);
    console.log(
      "All 7 studies and return paths",
      errors,
      await p.evaluate(() => [
        location.hash,
        document.querySelector(".atlas").getBoundingClientRect().top,
      ]),
    );
    assert.equal(errors.length, 0);
    assert.equal(issues.length, 0);
  } finally {
    await b.close();
  }
})();
