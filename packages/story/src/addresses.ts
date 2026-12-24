/** Where this site is on its server, such as `/science/universe`. Next.js adds it to links by itself, but not to pictures. */
export const ROOT = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Where all sites are, next to each other. Another site's address starts with it. */
export const FAMILY = ROOT.replace(/\/[^/]*$/, '');
