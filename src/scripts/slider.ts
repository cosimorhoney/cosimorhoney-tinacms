/*
  Slider behaviour (markup: tina/components/blocks/SliderBlock.tsx).

  JS only keeps state: it sets --slide on the slider, and CSS does the
  movement (.slider-track in global.scss). It also:
  - auto-advances when the slider has data-autoplay. Hovering or focusing
    pauses it, but only when the slider has buttons or dots;
  - stops auto-advancing for good once a visitor plays a video in it;
  - pauses any video that isn't in the current slide (<video>, YouTube and
    Vimeo embeds; any other iframe is reloaded to stop it);
  - supports swipe on touch screens and the arrow keys.

  Slides and controls are looked up on each move rather than cached, so it
  keeps working while Tina's editor re-renders the slider.
*/

const SWIPE_PX = 50;

function pauseMedia(slide: HTMLElement) {
  slide.querySelectorAll("video").forEach((video) => video.pause());
  slide.querySelectorAll("iframe").forEach((frame) => {
    const src = frame.src;
    if (/youtube(-nocookie)?\.com\/embed\//.test(src)) {
      frame.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func: "pauseVideo", args: [] }),
        "*",
      );
    } else if (/player\.vimeo\.com\//.test(src)) {
      frame.contentWindow?.postMessage(JSON.stringify({ method: "pause" }), "*");
    } else if (src) {
      frame.src = src; // No pause API: reloading stops playback.
    }
  });
}

// Decorative autoplaying videos pick up again when their slide comes back.
function resumeAutoplayMedia(slide: HTMLElement) {
  slide.querySelectorAll("video[autoplay]").forEach((video) => {
    (video as HTMLVideoElement).play().catch(() => {});
  });
}

// YouTube embeds added through an HTML block need enablejsapi=1 to be pausable.
function enableYouTubeApi(root: HTMLElement) {
  root.querySelectorAll("iframe").forEach((frame) => {
    if (!/youtube(-nocookie)?\.com\/embed\//.test(frame.src)) return;
    const url = new URL(frame.src);
    if (url.searchParams.get("enablejsapi") === "1") return;
    url.searchParams.set("enablejsapi", "1");
    frame.src = url.toString();
  });
}

function initSlider(root: HTMLElement) {
  if (root.dataset.sliderReady) return;
  root.dataset.sliderReady = "true";

  const slides = () =>
    Array.from(
      root.querySelectorAll<HTMLElement>(
        ":scope > .slider-viewport > .slider-track > .slider-slide",
      ),
    );
  const dots = () =>
    Array.from(
      root.querySelectorAll<HTMLElement>(":scope > .slider-dots > [data-slider-to]"),
    );
  const hasControls = () =>
    !!root.querySelector(
      ":scope > .slider-viewport > [data-slider-prev], :scope > .slider-dots",
    );

  const autoplay = root.hasAttribute("data-autoplay");
  const duration = Number(root.dataset.duration) || 5000;
  let index = 0;
  let timer: number | undefined;
  let held = false; // pointer over, or focus inside, the slider
  let engaged = false; // a visitor started a video

  function schedule() {
    window.clearTimeout(timer);
    if (!autoplay || engaged || slides().length < 2) return;
    if (held && hasControls()) return;
    timer = window.setTimeout(() => go(index + 1), duration);
  }

  function go(to: number) {
    const all = slides();
    if (!all.length) return;
    index = (to + all.length) % all.length;
    root.style.setProperty("--slide", String(index));

    all.forEach((slide, i) => {
      const current = i === index;
      slide.toggleAttribute("inert", !current);
      slide.setAttribute("aria-hidden", String(!current));
      if (current) resumeAutoplayMedia(slide);
      else pauseMedia(slide);
    });
    dots().forEach((dot, i) => {
      if (i === index) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    schedule();
  }

  root.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    if (target.closest("[data-slider-prev]")) go(index - 1);
    else if (target.closest("[data-slider-next]")) go(index + 1);
    else {
      const dot = target.closest<HTMLElement>("[data-slider-to]");
      if (dot) go(Number(dot.dataset.sliderTo));
    }
  });

  root.addEventListener("keydown", (event) => {
    const target = event.target as HTMLElement;
    if (target.closest("input, textarea, select, [contenteditable]")) return;
    if (event.key === "ArrowLeft") go(index - 1);
    else if (event.key === "ArrowRight") go(index + 1);
  });

  // Swipe (touch and pen; a mouse drag would fight with links and text selection).
  let startX: number | null = null;
  root.addEventListener("pointerdown", (event) => {
    startX = event.pointerType === "mouse" ? null : event.clientX;
  });
  root.addEventListener("pointerup", (event) => {
    if (startX === null) return;
    const dx = event.clientX - startX;
    startX = null;
    if (Math.abs(dx) > SWIPE_PX) go(dx < 0 ? index + 1 : index - 1);
  });

  // Hover/focus hold.
  const hold = (on: boolean) => () => {
    held = on;
    schedule();
  };
  root.addEventListener("mouseenter", hold(true));
  root.addEventListener("mouseleave", hold(false));
  root.addEventListener("focusin", hold(true));
  root.addEventListener("focusout", (event) => {
    if (!root.contains(event.relatedTarget as Node)) hold(false)();
  });

  // Once someone plays a video, stop moving the slider out from under them.
  const engage = () => {
    engaged = true;
    schedule();
  };
  root.addEventListener(
    "play",
    (event) => {
      if (!(event.target as HTMLVideoElement).autoplay) engage();
    },
    true,
  );
  // Clicking into an embed (YouTube etc.) moves focus into its iframe.
  window.addEventListener("blur", () => {
    window.setTimeout(() => {
      const active = document.activeElement;
      if (active instanceof HTMLIFrameElement && root.contains(active)) engage();
    });
  });

  enableYouTubeApi(root);
  go(0);
}

export function initSliders() {
  document.querySelectorAll<HTMLElement>("[data-slider]").forEach(initSlider);
}
