import axios from 'axios';
import { createRequire } from 'module';
import { readFileSync } from 'fs';

// Read env from process
const WC_URL = process.env.WOOCOMMERCE_URL || '';
const WC_KEY = process.env.WOOCOMMERCE_CONSUMER_KEY || '';
const WC_SECRET = process.env.WOOCOMMERCE_CONSUMER_SECRET || '';

let baseUrl = WC_URL;
if (baseUrl && !baseUrl.startsWith('http://') && !baseUrl.startsWith('https://')) {
  baseUrl = `https://${baseUrl}`;
}
const apiBase = `${baseUrl}/wp-json/wc/v3`;

console.log('WC URL:', WC_URL);
console.log('API Base:', apiBase);
console.log('Key:', WC_KEY ? WC_KEY.substring(0, 12) + '...' : 'NOT SET');
console.log('Secret:', WC_SECRET ? 'SET' : 'NOT SET');
console.log('');

// Test 1: Check if wp-json is accessible
try {
  const r1 = await axios.get(`${baseUrl}/wp-json/`, { timeout: 10000 });
  const namespaces = r1.data?.namespaces || [];
  console.log('WP REST API namespaces:', namespaces.join(', '));
  console.log('WooCommerce namespace present:', namespaces.includes('wc/v3'));
} catch(e) {
  console.log('WP REST API check failed:', e.message);
}

console.log('');

// Test 2: Try WC API with auth
try {
  const r2 = await axios.get(`${apiBase}/products`, {
    params: { per_page: 1 },
    auth: { username: WC_KEY, password: WC_SECRET },
    timeout: 15000
  });
  console.log('WC Products API SUCCESS:', r2.status, '- found', r2.headers['x-wp-total'], 'products');
} catch(e) {
  if (axios.isAxiosError(e)) {
    console.log('WC Products API ERROR:', e.response?.status);
    console.log('Response data:', JSON.stringify(e.response?.data, null, 2));
  } else {
    console.log('WC Products API ERROR:', e.message);
  }
}

// Test 3: Try alternative URL patterns
const altUrls = [
  `${baseUrl}/wp-json/wc/v3/products`,
  `${baseUrl}/?wc-api=v3/products`,
];
for (const url of altUrls) {
  try {
    const r = await axios.get(url, {
      params: { per_page: 1, consumer_key: WC_KEY, consumer_secret: WC_SECRET },
      timeout: 10000
    });
    console.log('Alt URL success:', url, r.status);
  } catch(e) {
    // silent
  }
}
