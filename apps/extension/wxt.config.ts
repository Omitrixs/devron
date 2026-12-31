import { isIP } from 'node:net';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'wxt';

function isLoopbackAddress(hostname: string): boolean {
  const address = hostname.replace(/^\[|\]$/g, '');
  const ipVersion = isIP(address);

  if (ipVersion === 4) {
    return Number(address.split('.')[0]) === 127;
  }

  if (ipVersion !== 6) {
    return false;
  }

  const normalizedHostname = new URL(`http://[${address}]/`).hostname.toLowerCase();

  const isIpv6Loopback = normalizedHostname === '[::1]';
  const isIpv4MappedLoopback = /^\[::ffff:7f[0-9a-f]{2}:/i.test(normalizedHostname);

  return isIpv6Loopback || isIpv4MappedLoopback;
}

function getApiHostPermission(mode: string): string {
  const apiBaseUrl = process.env.WXT_API_BASE_URL;

  if (!apiBaseUrl) {
    throw new Error(`WXT_API_BASE_URL is required for the ${mode} environment.`);
  }

  let url: URL;

  try {
    url = new URL(apiBaseUrl);
  } catch {
    throw new Error('WXT_API_BASE_URL must be a valid absolute URL.');
  }

  if (url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error(
      'WXT_API_BASE_URL must contain only an origin, without credentials, query parameters, fragments, or nested paths.',
    );
  }

  if (mode === 'development') {
    if (url.protocol !== 'http:' || url.hostname !== 'localhost') {
      throw new Error('Development API URLs must use HTTP on localhost.');
    }
  } else if (mode === 'production') {
    if (
      url.protocol !== 'https:' ||
      url.hostname === 'localhost' ||
      url.hostname.endsWith('.localhost') ||
      isLoopbackAddress(url.hostname) ||
      url.port !== ''
    ) {
      throw new Error(
        'Production API URLs must use HTTPS, a non-localhost, non-loopback hostname, and the default HTTPS port.',
      );
    }
  } else {
    throw new Error(`Unsupported WXT mode: ${mode}`);
  }

  return `${url.protocol}//${url.hostname}/*`;
}

function getOptionalApiHostPermission(mode: string): string | undefined {
  try {
    return getApiHostPermission(mode);
  } catch {
    return undefined;
  }
}

export default defineConfig({
  modules: ['@wxt-dev/module-react'],

  vite: () => ({
    plugins: [tailwindcss()],
  }),

  hooks: {
    'build:before': (wxt) => {
      getApiHostPermission(wxt.config.mode);
    },
  },

  manifest: ({ mode }) => {
    const apiHostPermission = getOptionalApiHostPermission(mode);

    return {
      name: 'DEVRON',
      description: 'Intelligence Beyond Browsing.',
      version: '0.1.0',
      permissions: ['sidePanel'],
      ...(apiHostPermission ? { host_permissions: [apiHostPermission] } : {}),
      action: {},
    };
  },
});
