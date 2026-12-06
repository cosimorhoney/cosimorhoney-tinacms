import * as tb from "react-icons/tb";
import { tinaField } from "tinacms/dist/react";

/*
  The one button used by every block. Fields come from buttonFields in
  tina/fields.ts: label, link (optionally to a media file), new tab, download, optional
  icon (shown before the label), icon only, CSS classes.
*/

export function Button({ button }: { button: any }) {
  const Icon = button.icon ? tb[button.icon as keyof typeof tb] : null;
  const iconOnly = Boolean(Icon && button.iconOnly);
  const className = [
    "button",
    Icon && "has-icon",
    iconOnly && "icon-only",
    button.classes,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <a
      href={button.link || undefined}
      className={className}
      target={button.newTab ? "_blank" : undefined}
      rel={button.newTab ? "noopener" : undefined}
      download={button.download ? "" : undefined}
      data-tina-field={tinaField(button, "title")}
    >
      {Icon && <Icon aria-hidden="true" size={iconOnly ? 32 : "1.25em"} />}
      {iconOnly ? <span className="sr-only">{button.title}</span> : button.title}
    </a>
  );
}

export function Buttons({ buttons }: { buttons?: any[] | null }) {
  const list = buttons?.filter(Boolean) ?? [];
  if (!list.length) return null;
  return (
    <div className="buttons">
      {list.map((button, index) => (
        <Button key={index} button={button} />
      ))}
    </div>
  );
}
