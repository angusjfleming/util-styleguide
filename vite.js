/**
 * Stops the finished page from sending anything anywhere, so what people type or open stays on their PC.
 * Left out of `npm run dev`, which needs a connection to reload the page.
 *
 * @param {{ singleFile?: boolean }} [options] Set singleFile when the whole site is built into one HTML file.
 * @returns {import('vite').Plugin}
 */
export function contentSecurityPolicy({ singleFile = false } = {}) {
  const code = singleFile ? "'unsafe-inline'" : "'self'";
  const policy = [
    "default-src 'none'",
    `script-src ${code}`,
    `style-src ${code}`,
    'img-src data:',
    "connect-src 'none'",
    "form-action 'none'",
    "base-uri 'none'",
  ].join('; ');
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend',
      },
    ],
  };
}
