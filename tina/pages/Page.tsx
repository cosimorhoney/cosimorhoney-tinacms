import { tinaField, useTina } from "tinacms/dist/react";
import type { PageQuery, PageQueryVariables } from "../__generated__/types";
import { TinaMarkdown } from "tinacms/dist/rich-text";
import HeroBlock from "../components/blocks/HeroBlock";
import TextBlock from "../components/blocks/TextBlock";
import TextDoubleBlock from "../components/blocks/TextDoubleBlock";
import TextImageBlock from "../components/blocks/TextImageBlock";
import GalleryBlock from "../components/blocks/GalleryBlock";
import FAQBlock from "../components/blocks/FAQBlock";
import FeaturesBlock from "../components/blocks/FeaturesBlock";
import QuoteBlock from "../components/blocks/QuoteBlock";
import CtaBlock from "../components/blocks/CtaBlock";
import HtmlBlock from "../components/blocks/HtmlBlock";
import StyledTextBlock from "../components/blocks/StyledTextBlock";
import ImageBlock from "../components/blocks/ImageBlock";
import YouTubeBlock from "../components/blocks/YouTubeBlock";
import SliderBlock from "../components/blocks/SliderBlock";

type Props = {
  variables: PageQueryVariables;
  data: PageQuery;
  query: string;
};

// Helper function to group blocks based on groupWithNext
function groupBlocks(blocks: any[]) {
  const groups: any[][] = [];
  let currentGroup: any[] = [];

  blocks.forEach((block, index) => {
    currentGroup.push(block);

    // Check if this block should group with the next one
    const shouldGroupWithNext = block.section?.groupWithNext === true;

    // If it shouldn't group with next, or it's the last block, close the group
    if (!shouldGroupWithNext || index === blocks.length - 1) {
      groups.push(currentGroup);
      currentGroup = [];
    }
  });

  return groups;
}

// Block components by template name (the `name` in tina/config.ts).
const BLOCKS: Record<string, React.ComponentType<any>> = {
  hero: HeroBlock,
  text: TextBlock,
  textDouble: TextDoubleBlock,
  textImage: TextImageBlock,
  gallery: GalleryBlock,
  image: ImageBlock,
  youtube: YouTubeBlock,
  faq: FAQBlock,
  features: FeaturesBlock,
  quote: QuoteBlock,
  cta: CtaBlock,
  html: HtmlBlock,
  styledText: StyledTextBlock,
  slider: SliderBlock,
};

// "PageBlocksTextDouble" and slide types like "PageBlocksSliderSlidesTextDouble" → "textDouble"
function templateName(typename: string = "") {
  const name = typename.replace(/^PageBlocks(SliderSlides)?/, "");
  return name.charAt(0).toLowerCase() + name.slice(1);
}

// Helper function to render a single block (also used by the slider for its slides)
function renderBlock(block: any, index: number | string, isGrouped = false) {
  const Block = BLOCKS[templateName(block?.__typename)];

  // Fallback for unknown block types
  if (!Block) {
    return <div key={index}>Unknown block type: {block?.__typename}</div>;
  }

  return (
    <Block
      key={index}
      block={block}
      blockKey={index}
      isGrouped={isGrouped}
      renderBlock={renderBlock}
    />
  );
}

const TinaPage = (props: Props) => {
  const { data } = useTina({
    query: props.query,
    variables: props.variables,
    data: props.data,
  });

  const page = data.page;

  if (!page.blocks || page.blocks.length === 0) {
    return (
      <main>
        <div className="page-bg" aria-hidden="true" />
        <div data-tina-field={tinaField(page, "body")}>
          <TinaMarkdown content={page.body} />
        </div>
      </main>
    );
  }

  // Group blocks based on groupWithNext toggle
  const blockGroups = groupBlocks(page.blocks);

  return (
    <main>
      <div className="page-bg" aria-hidden="true" />
      {blockGroups.map((group, groupIndex) => {
        // Single block - still apply section styling if it exists
        if (group.length === 1) {
          const block = group[0];
          const section = block.section || {};

          // If no section styling is set, just render the block directly
          const hasSectionStyling =
            section.backgroundColor ||
            section.backgroundImage ||
            section.backgroundVideoUrl ||
            section.paddingTop ||
            section.paddingBot ||
            section.maxWidth ||
            section.sectionClassName;

          if (!hasSectionStyling) {
            return renderBlock(block, groupIndex, false);
          }

          // Has section styling - wrap it
          const classNames = ["section-wrapper"];
          if (
            section.backgroundColor ||
            section.backgroundImage ||
            section.backgroundVideoUrl
          )
            classNames.push("has-background");
          if (section.sectionClassName)
            classNames.push(section.sectionClassName);
          if (section.backgroundColor)
            classNames.push(`bg-${section.backgroundColor}`);
          if (section.paddingTop)
            classNames.push(`padtop-${section.paddingTop}`);
          if (section.paddingBot)
            classNames.push(`padbot-${section.paddingBot}`);
          if (section.maxWidth)
            classNames.push(`max-width-${section.maxWidth}`);

          // const styles: React.CSSProperties = {};
          // if (section.backgroundImage) {
          //   styles.backgroundImage = `url(${section.backgroundImage})`;
          // }

          return (
            <section
              id={section.sectionId}
              key={groupIndex}
              className={classNames.join(" ")}
              // style={styles}
              data-tina-field={tinaField(section)}
            >
              {section.backgroundImage && (
                <img
                  src={section.backgroundImage}
                  className="background-image"
                />
              )}
              {section.backgroundVideoUrl && (
                <video
                  className="background-video"
                  autoPlay
                  loop={section.videoLoop !== false}
                  muted
                  playsInline
                  preload="metadata"
                >
                  <source src={section.backgroundVideoUrl} type="video/mp4" />
                </video>
              )}
              {section.backgroundVideoUrl && (
                <div className="background-fade" aria-hidden="true" />
              )}
              {renderBlock(block, groupIndex, true)}
            </section>
          );
        }

        // Multiple blocks in group - wrap them in a section
        // Individual blocks inside use <div>
        const firstBlock = group[0];
        const section = firstBlock.section || {};

        // Build group className using sectionClassName from first block
        const classNames = ["section-wrapper"];
        if (
          section.backgroundColor ||
          section.backgroundImage ||
          section.backgroundVideoUrl
        )
          classNames.push("has-background");
        if (section.sectionClassName) classNames.push(section.sectionClassName);
        if (section.backgroundColor)
          classNames.push(`bg-${section.backgroundColor}`);
        if (section.paddingTop)
          classNames.push(`padding-${section.paddingTop}`);
        if (section.paddingBot)
          classNames.push(`padding-${section.paddingBot}`);
        if (section.maxWidth) classNames.push(`max-width-${section.maxWidth}`);

        // Build inline styles
        const styles: React.CSSProperties = {};
        if (section.backgroundImage) {
          styles.backgroundImage = `url(${section.backgroundImage})`;
          styles.backgroundSize = "cover";
          styles.backgroundPosition = "center";
        }

        return (
          <section
            id={section.sectionId}
            key={groupIndex}
            className={classNames.join(" ")}
            style={styles}
            data-tina-field={tinaField(firstBlock, "section")}
          >
            {section.backgroundVideoUrl && (
              <video
                className="background-video"
                autoPlay
                muted
                playsInline
                loop={section.videoLoop !== false}
              >
                <source src={section.backgroundVideoUrl} type="video/mp4" />
              </video>
            )}
            {section.backgroundVideoUrl && (
              <div className="background-fade" aria-hidden="true" />
            )}
            {group.map((block, blockIndex) =>
              renderBlock(block, `${groupIndex}-${blockIndex}`, true),
            )}
          </section>
        );
      })}
    </main>
  );
};

export default TinaPage;
