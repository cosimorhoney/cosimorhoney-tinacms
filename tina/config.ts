import { defineConfig } from "tinacms";
import IconComponent from "./components/IconComponent";
import { PiCoinsBold } from "react-icons/pi";
import { installDarkMode } from "./darkMode";
import { createElement, Fragment } from "react";
import { blockLabel } from "./components/BlockLabel";
import { buttonsField, linkFields } from "./fields";
import { youtubeId, youtubePlaylist } from "./utils/youtube";

// Helper: Block styling fields
const blockStylingFields = {
  type: "string",
  name: "className",
  label: "CSS Classes",
  description: "CSS classes applied to this block",
};

// Helper: Section styling fields that every block can use
const sectionStylingFields = {
  type: "object",
  name: "section",
  label: "Section Styling",
  fields: [
    {
      type: "boolean",
      name: "groupWithNext",
      label: "Group with Next Block",
      description:
        "Wrap this block with the following block(s) in a section container",
    },
    {
      type: "string",
      name: "sectionId",
      label: "ID",
      description: "For internal jumplinks",
    },
    {
      type: "string",
      name: "sectionClassName",
      label: "Section CSS Classes",
      description: "CSS classes for the section or group wrapper",
    },
    {
      type: "string",
      name: "backgroundColor",
      label: "Background Color",
      options: [
        "",
        "white",
        "gray",
        "light-gray",
        "dark",
        "primary",
        "secondary",
      ],
    },
    {
      type: "image",
      name: "backgroundImage",
      label: "Background Image",
    },
    {
      type: "string",
      name: "backgroundVideoUrl",
      label: "Background Video URL",
      description:
        "URL to video file (MP4 recommended). Will autoplay muted in background.",
    },
    {
      type: "boolean",
      name: "videoLoop",
      label: "Loop Video",
      description: "Loop the background video continuously",
    },
    {
      type: "string",
      name: "paddingTop",
      label: "Top Padding",
      options: ["", "none", "small", "medium", "large", "xlarge"],
    },
    {
      type: "string",
      name: "paddingBot",
      label: "Bottom Padding",
      options: ["", "none", "small", "medium", "large", "xlarge"],
    },
    {
      type: "string",
      name: "maxWidth",
      label: "Max Width",
      options: ["", "narrow", "medium", "wide", "full"],
    },
  ],
};

// Focus point fields, for images that get cropped to fit their box
const focusFields = [
  {
    type: "number",
    name: "focusX",
    label: "Focus Point X (%)",
    description: "Horizontal focus point (0-100%). Default is 50%.",
    ui: {
      component: "number",
      step: 1,
      parse: (val) => Number(val),
      format: (val) => (val === null || val === undefined ? 50 : val),
    },
  },
  {
    type: "number",
    name: "focusY",
    label: "Focus Point Y (%)",
    description: "Vertical focus point (0-100%). Default is 50%.",
    ui: {
      component: "number",
      step: 1,
      parse: (val) => Number(val),
      format: (val) => (val === null || val === undefined ? 50 : val),
    },
  },
];

// Block icons, shown before each block's name in the admin. Change them here.
const BLOCK_ICONS = {
  hero: "⬒",
  text: "☰",
  textDouble: "☰☰",
  textImage: "☐☰",
  gallery: "❏❏",
  image: "▣",
  youtube: "▶",
  features: "⊟⊟",
  quote: "“”",
  cta: "☞",
  faq: "⊕",
  html: "‹›",
  styledText: "[]",
  slider: "◧◨",
};

// Block picker labels are plain text, so these get an even gap (en space) instead of a column.
const templateLabel = (name, text) => `${BLOCK_ICONS[name]} ${text}`;

// Page Sections list labels: icon in a fixed column, so the text aligns (see BlockLabel.tsx).
const itemLabel = (name, text?) => blockLabel(BLOCK_ICONS[name], text);

// Marks blocks that have "Group with Next Block" on, in the Page Sections list.
const GROUP_MARK = "  ⤵";
const withGroupMark = (template) => ({
  ...template,
  ui: {
    ...template.ui,
    itemProps: (item) => {
      const props = template.ui?.itemProps?.(item) ?? {};
      const label = props.label ?? template.label;
      return {
        ...props,
        label: item?.section?.groupWithNext
          ? createElement(Fragment, null, label, GROUP_MARK)
          : label,
      };
    },
  },
});

// A block used as a slide: same fields, minus section styling (the slider has its own).
const asSlide = (template) => ({
  ...template,
  fields: template.fields.filter((field) => field.name !== "section"),
});

// Slider: each slide is any other block.
const sliderTemplate = (slideTemplates) => ({
  name: "slider",
  label: templateLabel("slider", "Slider"),
  ui: {
    itemProps: (item) => {
      const count = item?.slides?.length ?? 0;
      return {
        label: itemLabel("slider", `Slider (${count} slide${count === 1 ? "" : "s"})`),
      };
    },
  },
  fields: [
    {
      type: "object",
      list: true,
      name: "slides",
      label: "Slides",
      ui: { visualSelector: true },
      templates: slideTemplates,
    },
    {
      type: "boolean",
      name: "autoplay",
      label: "Auto-advance",
      description:
        "Off: visitors move through slides themselves. On: slides advance on a timer, which pauses on hover if buttons or dots are on.",
    },
    {
      type: "number",
      name: "duration",
      label: "Seconds per Slide",
      description: "Auto-advance only. Default is 5.",
    },
    {
      type: "boolean",
      name: "arrows",
      label: "Previous/Next Buttons",
    },
    {
      type: "boolean",
      name: "dots",
      label: "Dots",
    },
    blockStylingFields,
    sectionStylingFields,
  ],
});

// All page blocks, plus a Slider that can hold any of them.
const pageTemplates = (templates) =>
  [...templates, sliderTemplate(templates.map(asSlide))].map(withGroupMark);

// Your TinaCMS schema configuration
export default defineConfig({
  branch: process.env.TINA_BRANCH || "main",
  clientId: process.env.TINA_CLIENT_ID || "local",
  token: process.env.TINA_TOKEN || "local",

  build: {
    outputFolder: "admin",
    publicFolder: "public",
  },

  // Runs in the admin page: follow the OS light/dark setting (see darkMode.ts).
  // Installed first so it catches editor-styles.css as it loads.
  cmsCallback: (cms) => {
    installDarkMode();
    if (!document.getElementById("tina-custom-styles-link")) {
      const link = document.createElement("link");
      link.id = "tina-custom-styles-link";
      link.rel = "stylesheet";
      link.href = "/tina/editor-styles.css"; // file in your public folder
      document.head.appendChild(link);
    }
    return cms;
  },

  media: {
    tina: {
      mediaRoot: "uploads",
      publicFolder: "public",
      static: false,
    },
  },

  schema: {
    collections: [
      // PAGES COLLECTION - With block-based editing
      {
        name: "page",
        label: "Pages",
        path: "src/content/page",
        format: "mdx",
        defaultItem: () => ({
          blocks: [
            {
              _template: "hero",
              headline: "New Page Headline",
              tagline: "Add your tagline here",
              image: "",
              imageAlt: "",
            },
          ],
        }),
        ui: {
          router: ({ document }) => {
            if (document._sys.filename === "home") {
              return `/`;
            }
            return `/${document._sys.filename}`;
          },
          filename: {
            slugify: (values) => {
              if (!values?.title) return "untitled";
              return values.title
                .trim()
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "") // ñ → n, é → e, etc.
                .replace(/[^a-z0-9\s-]/g, "")
                .replace(/\s+/g, "-")
                .replace(/-+/g, "-");
            },
          },
        },
        fields: [
          {
            type: "string",
            name: "title",
            label: "Title",
            isTitle: true,
            required: true,
          },
          {
            type: "string",
            name: "description",
            label: "Meta Description",
            required: true,
          },
          {
            type: "object",
            list: true,
            name: "blocks",
            label: "Page Sections",
            ui: {
              visualSelector: true,
              defaultItem: [],
            },
            templates: pageTemplates([
              // Hero Block
              {
                name: "hero",
                label: templateLabel("hero", "Hero"),
                ui: {
                  itemProps: (item) => {
                    return {
                      label: itemLabel("hero", item?.headline),
                    };
                  },
                },
                fields: [
                  {
                    type: "string",
                    name: "headline",
                    label: "Headline",
                  },
                  {
                    type: "string",
                    name: "tagline",
                    label: "Tagline",
                    ui: {
                      component: "textarea",
                    },
                  },
                  {
                    type: "image",
                    name: "image",
                    label: "Hero Image",
                  },
                  {
                    type: "string",
                    name: "imageAlt",
                    label: "Image Alt Text",
                  },
                  buttonsField(),
                  blockStylingFields,
                  sectionStylingFields,
                ],
              },
              // Text Block
              {
                name: "text",
                label: templateLabel("text", "Text"),
                ui: {
                  itemProps: (item) => {
                    return {
                      label: itemLabel("text", item?.heading),
                    };
                  },
                },
                fields: [
                  {
                    type: "string",
                    name: "brow",
                    label: "Brow",
                  },
                  {
                    type: "string",
                    name: "heading",
                    label: "Heading",
                  },
                  {
                    type: "rich-text",
                    name: "body",
                    label: "Content",
                    isBody: true,
                  },
                  buttonsField(),
                  blockStylingFields,
                  sectionStylingFields,
                ],
              },
              // Text Double Block
              {
                name: "textDouble",
                label: templateLabel("textDouble", "Text / Text"),
                ui: {
                  itemProps: (item) => {
                    return {
                      label: itemLabel("textDouble", item?.heading),
                    };
                  },
                },
                fields: [
                  {
                    type: "string",
                    name: "brow",
                    label: "Brow",
                  },
                  {
                    type: "string",
                    name: "heading",
                    label: "Heading",
                  },
                  {
                    type: "rich-text",
                    name: "leftColumn",
                    label: "Left Column",
                  },
                  buttonsField("leftButtons", "Left Column Buttons"),
                  {
                    type: "rich-text",
                    name: "rightColumn",
                    label: "Right Column",
                  },
                  buttonsField("rightButtons", "Right Column Buttons"),
                  blockStylingFields,
                  sectionStylingFields,
                ],
              },
              // Text/Image Block
              {
                name: "textImage",
                label: templateLabel("textImage", "Text/Image"),
                ui: {
                  itemProps: (item) => {
                    return {
                      label: itemLabel("textImage", item?.heading),
                    };
                  },
                },
                fields: [
                  {
                    type: "string",
                    name: "brow",
                    label: "Brow",
                  },
                  {
                    type: "string",
                    name: "heading",
                    label: "Heading",
                  },
                  {
                    type: "image",
                    name: "image",
                    label: "Image",
                  },
                  {
                    type: "string",
                    name: "imageAlt",
                    label: "Image Alt Text",
                  },
                  {
                    type: "rich-text",
                    name: "body",
                    label: "Right Column",
                  },
                  buttonsField(),
                  blockStylingFields,
                  sectionStylingFields,
                ],
              },
              // Image Gallery Block
              {
                name: "gallery",
                label: templateLabel("gallery", "Gallery"),
                ui: {
                  itemProps: (item) => {
                    return {
                      label: itemLabel("gallery", item?.heading),
                    };
                  },
                },
                fields: [
                  {
                    type: "string",
                    name: "heading",
                    label: "Heading",
                  },
                  {
                    type: "boolean",
                    name: "slideshow",
                    label: "Enable Slideshow",
                    description:
                      "Turn this gallery into an auto-playing slideshow",
                  },
                  {
                    type: "number",
                    name: "slideDuration",
                    label: "Slide Duration (seconds)",
                    description:
                      "How long each slide displays (only applies if slideshow is enabled)",
                    ui: {
                      component: "number",
                      step: 1,
                      parse: (val) => Number(val),
                      format: (val) =>
                        val === null || val === undefined ? 5 : val,
                    },
                  },
                  {
                    type: "object",
                    list: true,
                    name: "images",
                    label: "Images",
                    fields: [
                      {
                        type: "image",
                        name: "src",
                        label: "Image",
                      },
                      {
                        type: "string",
                        name: "alt",
                        label: "Alt Text (optional)",
                        description:
                          "Describe the image for accessibility. If empty, filename will be used.",
                      },
                      {
                        type: "string",
                        name: "link",
                        label: "Link URL",
                      },
                      {
                        type: "string",
                        name: "target",
                        label: "Link Target",
                        options: ["_self", "_blank"],
                        description:
                          "_self: Open in the same tab. _blank: Open in a new tab.",
                      },
                      {
                        type: "string",
                        name: "caption",
                        label: "Caption",
                      },
                      {
                        type: "number",
                        name: "focusX",
                        label: "Focus Point X (%)",
                        description:
                          "Horizontal focus point (0-100%). Default is 50%.",
                        ui: {
                          component: "number",
                          step: 1,
                          parse: (val) => Number(val),
                          format: (val) =>
                            val === null || val === undefined ? 50 : val,
                        },
                      },
                      {
                        type: "number",
                        name: "focusY",
                        label: "Focus Point Y (%)",
                        description:
                          "Vertical focus point (0-100%). Default is 50%.",
                        ui: {
                          component: "number",
                          step: 1,
                          parse: (val) => Number(val),
                          format: (val) =>
                            val === null || val === undefined ? 50 : val,
                        },
                      },
                    ],
                  },
                  blockStylingFields,
                  sectionStylingFields,
                ],
              },
              // Image Block
              {
                name: "image",
                label: templateLabel("image", "Image"),
                ui: {
                  itemProps: (item) => {
                    const name =
                      item?.alt || item?.caption || item?.src?.split("/").pop();
                    return { label: itemLabel("image", name) };
                  },
                },
                fields: [
                  {
                    type: "image",
                    name: "src",
                    label: "Image",
                  },
                  {
                    type: "string",
                    name: "alt",
                    label: "Alt Text",
                    description: "Describe the image for screen readers.",
                  },
                  {
                    type: "string",
                    name: "caption",
                    label: "Caption",
                  },
                  ...linkFields("Link URL (optional)"),
                  ...focusFields.map((field) => ({
                    ...field,
                    description: `${field.description} Used where the image is cropped to fit, e.g. in a slider.`,
                  })),
                  blockStylingFields,
                  sectionStylingFields,
                ],
              },
              // YouTube Block
              {
                name: "youtube",
                label: templateLabel("youtube", "YouTube"),
                ui: {
                  itemProps: (item) => {
                    const name =
                      item?.title ||
                      youtubeId(item?.video) ||
                      (youtubePlaylist(item?.video) && "Playlist");
                    return { label: itemLabel("youtube", name) };
                  },
                },
                fields: [
                  {
                    type: "string",
                    name: "video",
                    label: "YouTube Video",
                    description:
                      "Paste the video's link (from the address bar or Share) or just its ID. A playlist link works too.",
                    ui: {
                      validate: (value) =>
                        value && !youtubeId(value) && !youtubePlaylist(value)
                          ? "That doesn't look like a YouTube link, video ID or playlist link."
                          : undefined,
                    },
                  },
                  {
                    type: "string",
                    name: "title",
                    label: "Title (optional)",
                    description:
                      "Read by screen readers, and shown in this list.",
                  },
                  {
                    type: "string",
                    name: "aspectRatio",
                    label: "Aspect Ratio",
                    description:
                      "Leave blank for 16:9 (or 9:16 for a Shorts link). Tall videos are kept within the screen height.",
                    options: [
                      { value: "", label: "Automatic" },
                      { value: "16/9", label: "16:9 Widescreen" },
                      { value: "21/9", label: "21:9 Cinematic" },
                      { value: "4/3", label: "4:3 Classic" },
                      { value: "1/1", label: "1:1 Square" },
                      { value: "4/5", label: "4:5 Portrait" },
                      { value: "9/16", label: "9:16 Vertical (Shorts)" },
                    ],
                  },
                  blockStylingFields,
                  sectionStylingFields,
                ],
              },
              // Features Block
              {
                name: "features",
                label: templateLabel("features", "Features"),
                ui: {
                  itemProps: (item) => {
                    return {
                      label: itemLabel("features", item?.heading),
                    };
                  },
                },
                fields: [
                  {
                    type: "string",
                    name: "heading",
                    label: "Section Heading",
                  },
                  {
                    type: "object",
                    list: true,
                    name: "items",
                    label: "Feature Items",
                    fields: [
                      {
                        type: "string",
                        name: "brow",
                        label: "Brow",
                      },
                      {
                        type: "string",
                        name: "title",
                        label: "Feature Title",
                      },
                      {
                        type: "image",
                        name: "icon",
                        label: "Icon/Image",
                      },
                      {
                        type: "rich-text",
                        name: "richText",
                        label: "Rich Text",
                        isBody: true,
                      },
                      {
                        type: "string",
                        name: "styledText",
                        label: "Styled Text",
                        ui: {
                          component: "textarea",
                        },
                        description:
                          "Use [.class#id@tabindex]text[] syntax. Example: [#main.pb-8]Hello[] [.highlight]world[]",
                      },
                    ],
                  },
                  blockStylingFields,
                  sectionStylingFields,
                ],
              },
              // Quote Block
              {
                name: "quote",
                label: templateLabel("quote", "Quote"),
                ui: {
                  itemProps: (item) => {
                    return {
                      label: itemLabel("quote", item?.author),
                    };
                  },
                },
                fields: [
                  {
                    type: "string",
                    name: "quote",
                    label: "Quote",
                    ui: {
                      component: "textarea",
                    },
                  },
                  {
                    type: "string",
                    name: "author",
                    label: "Author Name",
                  },
                  {
                    type: "string",
                    name: "role",
                    label: "Author Role/Title",
                  },
                  {
                    type: "image",
                    name: "photo",
                    label: "Author Photo",
                  },
                  blockStylingFields,
                  sectionStylingFields,
                ],
              },
              // Call to Action Block
              {
                name: "cta",
                label: templateLabel("cta", "Call to Action"),
                ui: {
                  itemProps: (item) => {
                    return {
                      label: itemLabel("cta", item?.heading),
                    };
                  },
                },
                fields: [
                  {
                    type: "string",
                    name: "brow",
                    label: "Brow",
                  },
                  {
                    type: "string",
                    name: "heading",
                    label: "Heading",
                  },
                  {
                    type: "string",
                    name: "description",
                    label: "Description",
                    ui: {
                      component: "textarea",
                    },
                  },
                  buttonsField(),
                  blockStylingFields,
                  sectionStylingFields,
                ],
              },
              // FAQ Block
              {
                name: "faq",
                label: templateLabel("faq", "FAQ"),
                ui: {
                  itemProps: (item) => {
                    return {
                      label: itemLabel("faq", item?.heading),
                    };
                  },
                },
                fields: [
                  {
                    type: "string",
                    name: "brow",
                    label: "Brow",
                  },
                  {
                    type: "string",
                    name: "heading",
                    label: "Section Heading",
                  },
                  {
                    type: "object",
                    list: true,
                    name: "items",
                    label: "FAQ Items",
                    ui: {
                      itemProps: (item) => {
                        return {
                          label: item?.question || "FAQ",
                        };
                      },
                    },
                    fields: [
                      {
                        type: "string",
                        name: "question",
                        label: "Question",
                        required: true,
                      },
                      {
                        type: "rich-text",
                        name: "answer",
                        label: "Answer",
                        isBody: true,
                      },
                    ],
                  },
                  blockStylingFields,
                  sectionStylingFields,
                ],
              },
              // Custom HTML Block
              {
                name: "html",
                label: templateLabel("html", "HTML"),
                ui: {
                  itemProps: (item) => {
                    return {
                      label: itemLabel("html", item?.label),
                    };
                  },
                },
                fields: [
                  {
                    type: "string",
                    name: "label",
                    label: "Label (for organization)",
                    description:
                      "Give this HTML block a name to identify it in the editor",
                  },
                  {
                    type: "string",
                    name: "html",
                    label: "HTML Code",
                    ui: {
                      component: "textarea",
                    },
                    description:
                      "⚠️ Use with caution. This will render raw HTML on your page.",
                  },
                  blockStylingFields,
                  sectionStylingFields,
                ],
              },
              // StyledText
              {
                name: "styledText",
                label: templateLabel("styledText", "Styled Text"),
                ui: {
                  itemProps: (item) => {
                    // Show first 50 chars in the list
                    const preview = item?.text
                      ? `${item.text.substring(0, 50)}…`
                      : undefined;
                    return { label: itemLabel("styledText", preview) };
                  },
                },
                fields: [
                  {
                    type: "string",
                    name: "text",
                    label: "Styled Text",
                    ui: {
                      component: "textarea",
                    },
                    description:
                      "Use [.class#id@tabindex]text[] syntax. Example: [#main.pb-8]Hello[] [.highlight]world[]",
                    required: true,
                  },
                  blockStylingFields,
                  sectionStylingFields,
                ],
              },
            ]),
          },
        ],
      },

      // BLOG COLLECTION - With hero image
      {
        name: "blog",
        label: "Blog Posts",
        path: "src/content/blog",
        format: "mdx",
        ui: {
          router: ({ document }) => {
            return `/blog/${document._sys.filename}`;
          },
          filename: {
            slugify: (values) => {
              if (!values?.title) return "untitled";
              return values.title
                .trim()
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/[^a-z0-9\s-]/g, "")
                .replace(/\s+/g, "-")
                .replace(/-+/g, "-");
            },
          },
        },
        fields: [
          {
            type: "string",
            name: "title",
            label: "Title",
            isTitle: true,
            required: true,
          },
          {
            type: "string",
            name: "description",
            label: "Description",
            required: true,
            ui: {
              component: "textarea",
            },
          },
          {
            type: "datetime",
            name: "pubDate",
            label: "Publication Date",
            required: true,
          },
          {
            type: "datetime",
            name: "updatedDate",
            label: "Last updated on (if applicable)",
          },
          {
            type: "image",
            name: "heroImage",
            label: "Hero Image",
          },
          {
            type: "string",
            name: "heroImageAlt",
            label: "Hero Image Alt Text",
          },
          {
            type: "string",
            name: "author",
            label: "Author",
          },
          {
            type: "string",
            list: true,
            name: "tags",
            label: "Tags",
            ui: {
              component: "tags",
            },
          },
          {
            type: "rich-text",
            name: "body",
            label: "Blog Post Body",
            isBody: true,
            templates: [
              {
                name: "ImageWithCaption",
                label: "Image with Caption",
                fields: [
                  {
                    type: "image",
                    name: "src",
                    label: "Image",
                  },
                  {
                    type: "string",
                    name: "alt",
                    label: "Alt Text",
                  },
                  {
                    type: "string",
                    name: "caption",
                    label: "Caption",
                  },
                ],
              },
            ],
          },
        ],
      },

      // CONFIG COLLECTION - For site-wide settings
      {
        name: "config",
        label: "Site Configuration",
        path: "src/content/config",
        format: "json",
        ui: {
          allowedActions: {
            create: false,
            delete: false,
          },
        },
        fields: [
          {
            type: "image",
            name: "siteLogo",
            label: "Site Logo",
          },
          {
            type: "string",
            name: "siteTitle",
            label: "Site Title",
          },
          {
            type: "string",
            name: "siteTagline",
            label: "Site Tagline",
          },
          {
            type: "string",
            name: "siteDescription",
            label: "Site Description",
            ui: {
              component: "textarea",
            },
          },
          {
            type: "object",
            name: "navigation",
            label: "Navigation",
            list: true,
            ui: {
              itemProps: (item) => {
                return {
                  label: item?.title || "Navigation Item",
                };
              },
              defaultItem: {
                title: "",
                link: "",
              },
            },
            fields: [
              {
                type: "string",
                name: "title",
                label: "Label",
              },
              {
                type: "string",
                name: "link",
                label: "URL",
              },
              {
                type: "string",
                name: "classes",
                label: "CSS Classes",
              },
            ],
          },
          {
            type: "object",
            name: "footerLinks",
            label: "Footer Links",
            list: true,
            ui: {
              itemProps: (item) => {
                return {
                  label: item?.title || "Link",
                };
              },
              defaultItem: {
                title: "",
                link: "",
              },
            },
            fields: [
              {
                type: "string",
                name: "title",
                label: "Label",
              },
              {
                type: "string",
                name: "link",
                label: "URL",
              },
              {
                type: "string",
                name: "classes",
                label: "CSS Classes",
              },
            ],
          },
          {
            type: "string",
            name: "html",
            label: "HTML",
            ui: {
              component: "textarea",
            },
          },
          {
            type: "object",
            name: "social",
            label: "Social Media Links",
            list: true,
            ui: {
              itemProps: (item) => {
                return {
                  label: item?.title || "Link",
                };
              },
            },
            fields: [
              {
                type: "string",
                name: "title",
                label: "Label",
              },
              {
                type: "string",
                name: "link",
                label: "URL",
              },
              {
                type: "string",
                name: "classes",
                label: "CSS Classes",
              },
              {
                type: "string",
                name: "icon",
                label: "Icon",
                ui: {
                  //@ts-ignore
                  component: IconComponent,
                },
              },
            ],
          },
        ],
      },
    ],
  },
});
