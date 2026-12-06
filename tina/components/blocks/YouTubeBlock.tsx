import { tinaField } from "tinacms/dist/react";
import { isYouTubeShort, youtubeEmbedUrl } from "../../utils/youtube";

type YouTubeBlockProps = {
  block: any;
  blockKey: string | number;
  isGrouped?: boolean;
};

export default function YouTubeBlock({
  block,
  blockKey,
  isGrouped = false,
}: YouTubeBlockProps) {
  const blockClassName = block.className || "";
  const BlockTag = isGrouped ? "div" : "section";
  const src = youtubeEmbedUrl(block.video);

  if (!src) return null;

  // "16/9" etc. Blank = automatic: vertical for Shorts links, otherwise 16:9.
  const ratio =
    block.aspectRatio || (isYouTubeShort(block.video) ? "9/16" : "16/9");
  const [w, h] = ratio.split("/");

  return (
    <BlockTag
      key={blockKey}
      className={`:: youtube ${blockClassName}`}
      data-tina-field={tinaField(block, "video")}
    >
      <iframe
        src={src}
        title={block.title || "YouTube video player"}
        style={{
          aspectRatio: `${w} / ${h}`,
          // Narrows tall videos so they fit within 80% of the screen height.
          maxWidth: `calc(80vh * ${w} / ${h})`,
        }}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </BlockTag>
  );
}
