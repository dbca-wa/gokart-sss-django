export function assetUrl(relativePath, baseUrl = import.meta.url) {
  return new URL(relativePath, baseUrl).href;
}
