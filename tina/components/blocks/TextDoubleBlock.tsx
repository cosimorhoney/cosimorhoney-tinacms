import { tinaField } from "tinacms/dist/react";
import { Buttons } from "../Button";
import { TinaMarkdown } from "tinacms/dist/rich-text";

type TextDoubleBlockProps = {
  block: any;
  blockKey: string | number;
  isGrouped?: boolean;
};

export default function TextDoubleBlock({
  block,
  blockKey,
  isGrouped = false,
}: TextDoubleBlockProps) {
  const blockClassName = block.className || "";
  const BlockTag = isGrouped ? "div" : "section";

  return (
    <BlockTag key={blockKey} className={`:: text-double ${blockClassName}`}>
      <div className="text-double__content">
        <div
          className="text-double__left"
          data-tina-field={tinaField(block, "leftColumn")}
        >
          {block.brow && (
            <h3
              className="block-brow"
              data-tina-field={tinaField(block, "brow")}
            >
              {block.brow}
            </h3>
          )}
          {block.heading && (
            <h2
              className="block-heading"
              data-tina-field={tinaField(block, "heading")}
            >
              {block.heading}
            </h2>
          )}
          <div data-tina-field={tinaField(block, "leftColumn")}>
            <TinaMarkdown content={block.leftColumn} />
          </div>
          <Buttons buttons={block.leftButtons} />
        </div>
        <div
          className="text-double__right"
          data-tina-field={tinaField(block, "rightColumn")}
        >
          <div data-tina-field={tinaField(block, "rightColumn")}>
            <TinaMarkdown content={block.rightColumn} />
          </div>
          <Buttons buttons={block.rightButtons} />
        </div>
      </div>
    </BlockTag>
  );
}
