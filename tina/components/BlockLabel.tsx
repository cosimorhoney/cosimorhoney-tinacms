import React from "react";

/*
  Labels for blocks in the admin's Page Sections list. The icon sits in a
  fixed-width column so the text lines up from one block to the next, whatever
  the icon's width. (Spaces can't do this: browsers collapse them, and the
  icons differ in width.)
*/

const ICON_COLUMN = "2.25em";

export function blockLabel(icon: string, text?: string | null, suffix?: string) {
  return (
    <>
      <span
        aria-hidden="true"
        style={{ display: "inline-block", width: ICON_COLUMN, flex: "none" }}
      >
        {icon}
      </span>
      {text}
      {suffix}
    </>
  );
}
