import { tinaField } from "tinacms/dist/react";

type ImageBlockProps = {
  block: any;
  blockKey: string | number;
  isGrouped?: boolean;
};

export default function ImageBlock({
  block,
  blockKey,
  isGrouped = false,
}: ImageBlockProps) {
  const blockClassName = block.className || "";
  const BlockTag = isGrouped ? "div" : "section";

  if (!block.src) return null;

  const img = (
    <img
      src={block.src}
      alt={block.alt || ""}
      style={{
        objectPosition: `${block.focusX ?? 50}% ${block.focusY ?? 50}%`,
      }}
      data-tina-field={tinaField(block, "src")}
    />
  );

  return (
    <BlockTag
      key={blockKey}
      className={`:: image-block ${blockClassName}`}
      data-tina-field={tinaField(block)}
    >
      <figure>
        {block.link ? (
          <a
            href={block.link}
            target={block.newTab ? "_blank" : undefined}
            rel={block.newTab ? "noopener" : undefined}
          >
            {img}
          </a>
        ) : (
          img
        )}
        {block.caption && (
          <figcaption data-tina-field={tinaField(block, "caption")}>
            {block.caption}
          </figcaption>
        )}
      </figure>
    </BlockTag>
  );
}
