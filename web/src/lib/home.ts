// Where "/" sends a visitor. Signed-out visitors and signed-in visitors without `?next=` see the
// landing (null). A signed-in visitor coming back from sign-in/OAuth with `?next=` goes there,
// or to /skills when `next` is not a same-site path.
export function homeRedirect(signedIn: boolean, search: string): string | null {
  const next = new URLSearchParams(search).get("next");
  if (!signedIn || next === null) return null;
  return safeNext(next);
}
export function safeNext(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
    ? next
    : "/skills";
}
