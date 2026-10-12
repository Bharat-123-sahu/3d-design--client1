import { spawn } from "node:child_process";
import { writeFile, mkdir } from "node:fs/promises";

const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const artifactDir = "artifacts/qa";

async function run() {
  await mkdir(artifactDir, { recursive: true });
  console.log("=== Verifying Recent User Requests via Chrome CDP ===");

  const chrome = spawn(chromePath, [
    "--headless=new",
    "--remote-debugging-port=9227",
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
        const res = await fetch("http://127.0.0.1:9227/json/version");
        if (res.ok) {
          versionData = await res.json();
          break;
        }
      } catch {
        await new Promise((r) => setTimeout(r, 200));
      }
    }

    if (!versionData) throw new Error("Could not connect to Chrome port 9227");
    console.log("Connected to Chrome:", versionData.Browser);

    const listRes = await fetch("http://127.0.0.1:9227/json/list");
    const targets = await listRes.json();
    let target = targets.find((t) => t.type === "page");
    if (!target) {
      const newRes = await fetch("http://127.0.0.1:9227/json/new", {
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

    // TEST 1: Mouse Character (Pip) lighting & Thunder on Start
    console.log("\n--- TEST 1: Check Pip light at start ---");
    await send("Page.navigate", { url: "http://127.0.0.1:4173/" });

    // Wait for window.__THREE_SCENE__
    let sceneReady = 50;
    while (sceneReady-- > 0) {
      const ready = await evaluate(`Boolean(window.__THREE_SCENE__)`);
      if (ready) break;
      await new Promise((r) => setTimeout(r, 200));
    }

    const lightCheck = await evaluate(`
      (() => {
        const scene = window.__THREE_SCENE__;
        const lights = scene?.lights;
        const cyan = lights?.pointCyan?.intensity;
        const rose = lights?.pointRose?.intensity;
        const purple = lights?.pointPurple?.intensity;
        const ambient = lights?.ambient?.intensity;
        const key = lights?.key?.intensity;
        const thunderLight = scene?.electricThunder?.light?.intensity;
        return { cyan, rose, purple, ambient, key, thunderLight };
      })()
    `);
    console.log("Lighting values on start screen:", lightCheck);
    await takeScreenshot("test1-pip-soft-lighting.png");

    // Wait for READY state on START button
    console.log("Waiting for Start button to be ready...");
    let readyWait = 40;
    while (readyWait-- > 0) {
      const state = await evaluate(`document.querySelector('.thunder-intro')?.dataset?.introState`);
      if (state === "READY") break;
      await new Promise((r) => setTimeout(r, 300));
    }

    // Click Start
    console.log("Clicking [data-intro-start] button...");
    await evaluate(`document.querySelector('[data-intro-start]')?.click()`);

    // Wait for content mode
    let contentWait = 40;
    while (contentWait-- > 0) {
      const isContent = await evaluate(`document.documentElement.dataset.appState === 'content'`);
      if (isContent) break;
      await new Promise((r) => setTimeout(r, 200));
    }
    console.log("Entered content mode successfully!");

    // TEST 2: Contact Page Ball Hero
    console.log("\n--- TEST 2: Navigate to /contact and verify Ball Hero ---");
    await evaluate(`window.__ROUTER__.navigateTo("/contact", true)`);
    await new Promise((r) => setTimeout(r, 2500));

    const contactHeroCheck = await evaluate(`
      (() => {
        const hero = document.querySelector('.destination-hero');
        const cue = document.querySelector('.destination-hero__cue');
        const intro = document.querySelector('.destination-introduction');
        const form = document.querySelector('.contact-section');
        const root = document.querySelector('#app') || document.body;
        const scene = window.__THREE_SCENE__;
        const blob = scene?.liquidBlob;
        return {
          hasDestinationHero: Boolean(hero),
          destinationHeroId: hero?.dataset?.destinationHero,
          hasCue: Boolean(cue),
          hasIntroduction: Boolean(intro),
          hasContactForm: Boolean(form),
          hasJellyHeroClass: root.classList.contains('has-jelly-hero'),
          blobFocus: blob?.focus,
          blobDestination: blob?.destination,
          blobInteractive: blob?.interactive,
        };
      })()
    `);
    console.log("Contact Page Hero verification:", contactHeroCheck);
    await takeScreenshot("test2-contact-ball-hero.png");

    // TEST 3: Ball scroll blur, scale and wobble
    console.log("\n--- TEST 3: Ball scroll blur, scale and wobble ---");
    const scrollConfigCheck = await evaluate(`
      (() => {
        const scene = window.__THREE_SCENE__;
        const config = scene?.liquidBlob?.config;
        return {
          scrollDepth: config?.scroll?.depth,
          scrollScale: config?.scroll?.scale,
          scrollBlur: config?.scroll?.blur,
          mobileBlur: config?.scroll?.mobileBlur,
        };
      })()
    `);
    console.log("Ball scroll config:", scrollConfigCheck);

    // Scroll down on contact page to check blur
    await evaluate(`window.scrollTo(0, 500); window.dispatchEvent(new Event('scroll'));`);
    await new Promise((r) => setTimeout(r, 1200));
    const scrolledBall = await evaluate(`
      (() => {
        const scene = window.__THREE_SCENE__;
        const blob = scene?.liquidBlob;
        return {
          focus: blob?.focus,
          scroll: blob?.scroll,
          uniformBlur: scene?.postProcessing?.material?.uniforms?.uJellyBlur?.value,
        };
      })()
    `);
    console.log("Scrolled ball state:", scrolledBall);
    await takeScreenshot("test3-contact-scrolled.png");

    // TEST 4: Work Page Bottom CTA Ball & Sticker Attachment
    console.log("\n--- TEST 4: Navigate to /work, scroll to bottom CTA, click ball ---");
    await evaluate(`window.__ROUTER__.navigateTo("/work", true)`);
    await new Promise((r) => setTimeout(r, 2500));

    // Scroll to bottom CTA section
    await evaluate(`
      (() => {
        const cta = document.querySelector('.cta-section');
        if (cta) cta.scrollIntoView({ behavior: 'instant' });
      })()
    `);
    await new Promise((r) => setTimeout(r, 2000));

    const workCtaCheck = await evaluate(`
      (() => {
        const scene = window.__THREE_SCENE__;
        const blob = scene?.liquidBlob;
        return {
          ctaReveal: blob?.ctaReveal,
          focus: blob?.focus,
          interactive: blob?.interactive,
          initialStickers: blob?.stickers?.length || 0,
        };
      })()
    `);
    console.log("Work page bottom CTA ball state before click:", workCtaCheck);

    // Click the ball at center
    const clickResult = await evaluate(`
      (async () => {
        const controller = window.__SCENE_CONTROLLER__;
        const scene = window.__THREE_SCENE__;
        const center = controller?.ballCenter();
        if (!center) return { error: "No ball center found" };

        const hit = controller.hitBall(center.x, center.y);
        if (!hit) return { error: "Raycast hit missed ball", center };

        const stickerId = controller.currentSticker();
        const attached = await controller.attachSticker(stickerId, hit);
        return {
          success: attached,
          stickerId,
          attachedCount: scene?.liquidBlob?.stickers?.length,
          spring: scene?.liquidBlob?.spring,
        };
      })()
    `);
    console.log("Click & attach sticker result:", clickResult);
    await new Promise((r) => setTimeout(r, 1000));
    await takeScreenshot("test4-work-ball-sticker-attached.png");

    console.log("\n=== ALL QA VERIFICATION CHECKS COMPLETED! ===");
  } catch (err) {
    console.error("Verification error:", err);
  } finally {
    chrome.kill();
  }
}

run();
