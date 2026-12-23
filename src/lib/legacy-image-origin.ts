import { eventImageVariants } from "./event-image-variants";

// Events saved while the app lived on Render may store absolute artwork URLs on
// the retired origin. This recognizer is used ONLY to rewrite such a URL to its
// same-origin path; it never fetches anything. Only artwork that is in the
// approved manifest is rewritten, so unrelated hosts are returned untouched.
const legacyOrigin = "https://noblenest-web.onrender.com";

export function localizeLegacyEventImage(src: string): string {
  if (!src.startsWith(`${legacyOrigin}/`) || !eventImageVariants(src)) return src;
  return src.slice(legacyOrigin.length);
}
