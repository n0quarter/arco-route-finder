export function splitTitle(title = '') {
  const idx = title.indexOf(' - ');
  if (idx === -1) return { routeName: title, wallName: null };
  return { routeName: title.slice(0, idx), wallName: title.slice(idx + 3) };
}
