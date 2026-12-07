export function publicMediaUrl(url: string) {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  return basePath && url.startsWith('/') && !url.startsWith('//') ? `${basePath}${url}` : url;
}
