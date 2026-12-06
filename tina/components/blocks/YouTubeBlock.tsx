import { tinaField } from "tinacms/dist/react";
import { youtubeEmbedUrl } from "../../utils/youtube";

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


  return (
    <BlockTag
      key={blockKey}
      className={`:: youtube ${blockClassName}`}
      data-tina-field={tinaField(block, "video")}
    >
      <iframe
        src={src}
        title={block.title || "YouTube video player"}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </BlockTag>
  );
}
