import React from "react";
import { Button, Input, useCMS, wrapFieldsWithMeta } from "tinacms";

/*
  A URL field with a "Link to media" button. The button opens Tina's media
  library (browse, upload, delete); the chosen file's path is written into the
  field, so the link points straight at that file.

  The path is stored the same way Tina's image fields store theirs
  (/uploads/folder/file.pdf), so it's served from the site itself.
*/

const MEDIA_ROOT = "uploads"; // Keep in step with media.tina.mediaRoot in config.ts.

type Media = { directory?: string; filename?: string; src?: string };

const trimSlashes = (s: string) => s.replace(/^\/+|\/+$/g, "");

function mediaPath(media: Media): string {
  if (!media.filename) return media.src ?? "";
  const dir = trimSlashes(media.directory ?? "").replace(
    new RegExp(`^${MEDIA_ROOT}(/|$)`),
    "",
  );
  return "/" + [MEDIA_ROOT, dir, media.filename].filter(Boolean).join("/");
}

/** Opens the library in the folder of the file already linked, if any. */
function currentDirectory(value: string): string {
  const prefix = `/${MEDIA_ROOT}/`;
  if (!value.startsWith(prefix)) return "";
  return value.slice(prefix.length).split("/").slice(0, -1).join("/");
}

const LinkField = wrapFieldsWithMeta((props: any) => {
  const cms = useCMS();
  const value: string = props.input.value ?? "";

  const openMedia = () =>
    cms.media.open({
      allowDelete: true,
      directory: currentDirectory(value),
      onSelect: (media: Media) => props.input.onChange(mediaPath(media)),
    });

  return (
    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
      <Input
        {...props.input}
        value={value}
        placeholder="/page, https://… or pick a file"
        style={{ flex: "1 1 auto", minWidth: 0 }}
      />
      <Button
        type="button"
        variant="white"
        onClick={openMedia}
        style={{ flex: "none", whiteSpace: "nowrap" }}
      >
        Link to media
      </Button>
    </div>
  );
});

export default LinkField;
