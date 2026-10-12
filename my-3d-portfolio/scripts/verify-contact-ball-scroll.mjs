import { spawn } from "node:child_process";
import { writeFile, mkdir } from "node:fs/promises";

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const artifactDir = "artifacts/qa";

async function run() {
  await mkdir(artifactDir, { recursive: true });
  console.log("=== Testing Contact & Bottom Ball Scroll Sequence ===");

  const chrome = spawn(chromePath, [
    "--headless=new",
    "--remote-debugging-port=9228",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu-sandbox",
    "--enable-webgl",
    "--ignore-gpu-blocklist",
    "--use-gl=angle",
    "--window-size=1280,900",
    "about:blank",
  ]);

  try {
    let retries = 30;
    let versionData = null;
    while (retries-- > 0) {
      try {
        const res = await fetch("http://127.0.0.1:9228/json/version");
        if (res.ok) {
          versionData = await res.json();
          break;
        }
      } catch {
        await new Promise((r) => setTimeout(r, 200));
      }
    }

    if (!versionData) throw new Error("Could not connect to Chrome port 9228");
    console.log("Connected to Chrome:", versionData.Browser);

    const listRes = await fetch("http://127.0.0.1:9228/json/list");
    const targets = await listRes.json();
    let target = targets.find((t) => t.type === "page");
    if (!target) {
      const newRes = await fetch("http://127.0.0.1:9228/json/new", {
        method: "PUT",
      });
      target = await newRes.json();
    }

    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve) => ws.addEventListener("open", resolve, { once: true }));

    let id = 1;
    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const msgId = id++;
        const handler = (event) => {
          const msg = JSON.parse(event.data);
          if (msg.id === msgId) {
            ws.removeEventListener("message", handler);
            if (msg.error) reject(msg.error);
            else resolve(msg.result);
          }
        };
        ws.addEventListener("message", handler);
        ws.send(JSON.stringify({ id: msgId, method, params }));
      });

    const evaluate = async (expression) => {
      const res = await send("Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true,
      });
      if (res.exceptionDetails) {
        throw new Error(res.exceptionDetails.text || JSON.stringify(res.exceptionDetails));
      }
      return res.result?.value;
    };

    const takeScreenshot = async (name) => {
      const res = await send("Page.captureScreenshot", { format: "png" });
      const buffer = Buffer.from(res.data, "base64");
      await writeFile(`${artifactDir}/${name}`, buffer);
      console.log(`Saved screenshot: ${artifactDir}/${name}`);
    };

    await send("Page.enable");
    await send("Runtime.enable");

    console.log("1. Navigating to preview site...");
    await send("Page.navigate", { url: "http://127.0.0.1:4173/" });

    // Wait for window.__THREE_SCENE__
    let sceneReady = 50;
    while (sceneReady-- > 0) {
      const ready = await evaluate(`Boolean(window.__THREE_SCENE__)`);
      if (ready) break;
      await new Promise((r) => setTimeout(r, 200));
    }

    // Wait for READY state on START button
    let readyWait = 40;
    while (readyWait-- > 0) {
      const state = await evaluate(`document.querySelector('.thunder-intro')?.dataset?.introState`);
      if (state === "READY") break;
      await new Promise((r) => setTimeout(r, 300));
    }

    // Click Start to enter content
    await evaluate(`document.querySelector('[data-intro-start]')?.click()`);
    let contentWait = 40;
    while (contentWait-- > 0) {
      const isContent = await evaluate(`document.documentElement.dataset.appState === 'content'`);
      if (isContent) break;
      await new Promise((r) => setTimeout(r, 200));
    }
    console.log("Entered content mode!");

    // ============================================
    // TEST PART 1: CONTACT PAGE PINNED SCROLL & BLUR
    // ============================================
    console.log("\n--- TEST 1: Navigating to /contact ---");
    await evaluate(`window.__ROUTER__.navigateTo("/contact", true)`);
    await new Promise((r) => setTimeout(r, 2500));

    // 1A. Check initial state at top of /contact (sharp ball, hero pinned)
    const contactInitial = await evaluate(`
      (() => {
        const scene = window.__THREE_SCENE__;
        const blob = scene?.liquidBlob;
        return {
          scrollY: window.scrollY,
          scroll: blob?.scroll,
          focus: blob?.focus,
          interactive: blob?.interactive,
          heroDataset: document.querySelector('.destination-hero')?.dataset?.destinationHero,
        };
      })()
    `);
    console.log("Contact page initial state (top):", contactInitial);
    await takeScreenshot("contact-hero-sharp.png");

    // 1B. Scroll partially down (e.g. 600px) - ball gradually blurs
    console.log("Scrolling partially down on /contact (600px)...");
    await evaluate(`window.scrollTo(0, 600); window.dispatchEvent(new Event('scroll'));`);
    await new Promise((r) => setTimeout(r, 1200));

    const contactMidScroll = await evaluate(`
      (() => {
        const scene = window.__THREE_SCENE__;
        const blob = scene?.liquidBlob;
        return {
          scrollY: window.scrollY,
          scroll: blob?.scroll,
          focus: blob?.focus,
          uniformBlur: scene?.postProcessing?.material?.uniforms?.uJellyBlur?.value,
        };
      })()
    `);
    console.log("Contact page mid-scroll state (blurring):", contactMidScroll);
    await takeScreenshot("contact-scrolling-ball-blurring.png");

    // 1C. Scroll fully down past the pin (e.g. 1800px) - contact form revealed
    console.log("Scrolling fully down on /contact (1800px) past pin...");
    await evaluate(`window.scrollTo(0, 1800); window.dispatchEvent(new Event('scroll'));`);
    await new Promise((r) => setTimeout(r, 1500));

    const contactEndScroll = await evaluate(`
      (() => {
        const scene = window.__THREE_SCENE__;
        const blob = scene?.liquidBlob;
        const form = document.querySelector('.contact-section');
        const formRect = form?.getBoundingClientRect();
        return {
          scrollY: window.scrollY,
          scroll: blob?.scroll,
          focus: blob?.focus,
          formTop: formRect?.top,
          formVisible: formRect && formRect.top < window.innerHeight,
        };
      })()
    `);
    console.log("Contact page end-scroll state (form revealed):", contactEndScroll);
    await takeScreenshot("contact-form-revealed.png");

    // ============================================
    // TEST PART 2: WORK PAGE BOTTOM BALL STAGE & BLUR
    // ============================================
    console.log("\n--- TEST 2: Navigating to /work ---");
    await evaluate(`window.__ROUTER__.navigateTo("/work", true)`);
    await new Promise((r) => setTimeout(r, 2500));

    // Scroll so top of cta-section enters screen (Phase 1: ball stage sharp)
    console.log("Scrolling to start of .cta-section on /work...");
    await evaluate(`
      (() => {
        const cta = document.querySelector('.cta-section');
        if (cta) {
          const rect = cta.getBoundingClientRect();
          window.scrollTo(0, window.scrollY + rect.top - 200);
        }
      })()
    `);
    await new Promise((r) => setTimeout(r, 1500));

    const workPhase1 = await evaluate(`
      (() => {
        const scene = window.__THREE_SCENE__;
        const blob = scene?.liquidBlob;
        return {
          ctaReveal: blob?.ctaReveal,
          ctaBlur: blob?.ctaBlur,
          focus: blob?.focus,
          interactive: blob?.interactive,
        };
      })()
    `);
    console.log("Work page CTA Phase 1 (ball stage in focus):", workPhase1);
    await takeScreenshot("work-bottom-ball-stage.png");

    // Scroll to the very bottom of /work (Phase 2: ball blurs, contact card rises)
    console.log("Scrolling to very bottom of /work...");
    await evaluate(`
      (() => {
        window.scrollTo(0, document.documentElement.scrollHeight);
      })()
    `);
    await new Promise((r) => setTimeout(r, 1500));

    const workPhase2 = await evaluate(`
      (() => {
        const scene = window.__THREE_SCENE__;
        const blob = scene?.liquidBlob;
        const content = document.querySelector('.cta-section .container');
        const computed = content ? window.getComputedStyle(content) : null;
        return {
          ctaReveal: blob?.ctaReveal,
          ctaBlur: blob?.ctaBlur,
          focus: blob?.focus,
          contentOpacity: computed?.opacity,
          contentTransform: computed?.transform,
        };
      })()
    `);
    console.log("Work page CTA Phase 2 (ball blurred, contact card revealed):", workPhase2);
    await takeScreenshot("work-bottom-cta-revealed.png");

    console.log("\n=== ALL SCROLL & BLUR TESTS COMPLETED SUCCESSFULLY! ===");
  } catch (err) {
    console.error("Test error:", err);
  } finally {
    chrome.kill();
  }
}

run();

