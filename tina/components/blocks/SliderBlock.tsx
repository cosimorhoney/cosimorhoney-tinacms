import type { ReactNode } from "react";
import { tinaField } from "tinacms/dist/react";

/*
  Markup only. The live site isn't hydrated, so behaviour lives in
  src/scripts/slider.ts, and the slide movement itself is a CSS transition
  driven by the --slide custom property (see .slider in global.scss).
  With no JS, the first slide shows.
*/

type SliderBlockProps = {
  block: any;
  blockKey: string | number;
  isGrouped?: boolean;
  renderBlock: (block: any, key: string, isGrouped: boolean) => ReactNode;
};

// Chevron drawn as two strokes that stop short of each other at the point.
const Chevron = ({ flip = false }: { flip?: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
    style={flip ? { transform: "scaleX(-1)" } : undefined}
  >
    <path d="M9 5l5.25 5.25M14.25 13.75L9 19" />
  </svg>
);

export default function SliderBlock({
  block,
  blockKey,
  isGrouped = false,
  renderBlock,
}: SliderBlockProps) {
  const blockClassName = block.className || "";
  const BlockTag = isGrouped ? "div" : "section";
  const slides: any[] = (block.slides ?? []).filter(Boolean);
  const duration = Math.max(1, block.duration || 5) * 1000;

  return (
    <BlockTag
      key={blockKey}
      className={`:: slider ${blockClassName}`}
      role="region"
      aria-roledescription="carousel"
      aria-label="Slideshow"
      data-slider=""
      data-autoplay={block.autoplay ? "" : undefined}
      data-duration={duration}
      data-tina-field={tinaField(block)}
    >
      <div className="slider-viewport">
        <div className="slider-track" data-tina-field={tinaField(block, "slides")}>
          {slides.map((slide, index) => (
            <div
              key={index}
              className="slider-slide"
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${slides.length}`}
              data-tina-field={tinaField(slide)}
            >
              {renderBlock(slide, `${blockKey}-slide-${index}`, true)}
            </div>
          ))}
        </div>
        {block.arrows && slides.length > 1 && (
          <>
            <button
              type="button"
              className="slider-arrow slider-prev"
              data-slider-prev=""
              aria-label="Previous slide"
            >
              <Chevron flip />
            </button>
            <button
              type="button"
              className="slider-arrow slider-next"
              data-slider-next=""
              aria-label="Next slide"
            >
              <Chevron />
            </button>
          </>
        )}
      </div>
      {block.dots && slides.length > 1 && (
        <div className="slider-dots">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              className="slider-dot"
              data-slider-to={index}
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === 0 ? "true" : undefined}
            />
          ))}
        </div>
      )}
    </BlockTag>
  );
}
