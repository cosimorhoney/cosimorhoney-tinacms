import type { TinaField } from "tinacms";
import IconComponent from "./components/IconComponent";
import LinkField from "./components/LinkField";

/* Shared field definitions, so every button and link behaves the same. */

/** A URL with a media-library picker, plus a new-tab toggle. */
export const linkFields = (label = "URL"): TinaField[] => [
  {
    type: "string",
    name: "link",
    label,
    description:
      "A page (/films), a web address, or use “Link to media” to pick or upload a file.",
    ui: {
      // @ts-ignore: custom field component
      component: LinkField,
    },
  },
  {
    type: "boolean",
    name: "newTab",
    label: "Open in New Tab/Window",
  },
];

export const buttonFields: TinaField[] = [
  {
    type: "string",
    name: "title",
    label: "Label",
  },
  ...linkFields(),
  {
    type: "boolean",
    name: "download",
    label: "Download",
    description:
      "Save the file instead of opening it. Works for files on this site (e.g. picked with “Link to media”).",
  },
  {
    type: "string",
    name: "icon",
    label: "Icon (optional)",
    description: "Shown before the label.",
    ui: {
      // @ts-ignore: custom field component
      component: IconComponent,
    },
  },
  {
    type: "boolean",
    name: "iconOnly",
    label: "Icon Only",
    description:
      "Hide the label and show just the icon (screen readers still read the label).",
  },
  {
    type: "string",
    name: "classes",
    label: "CSS Classes",
  },
];

export const buttonsField = (name = "buttons", label = "Buttons"): TinaField => ({
  type: "object",
  list: true,
  name,
  label,
  ui: {
    itemProps: (item) => ({ label: item?.title || "Button" }),
  },
  fields: buttonFields,
});
