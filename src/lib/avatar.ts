import { Avatar, Style } from "@dicebear/core";
import definition from "@dicebear/styles/slice.json" with { type: "json" };

// Kept out of `@/lib/utils` (imported by almost every client component) so
// the dicebear runtime and its style definition only ship with the one
// component that renders avatars.
export function generateAvatar(value: string) {
  const style = new Style(definition);
  const avatar = new Avatar(style, {
    seed: value,
  });

  const dataUri = avatar.toDataUri();

  // Use in HTML
  // <img src={dataUri} alt="Avatar" />

  return dataUri;
}
