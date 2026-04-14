// Trigger Printify product sync directly
import { createRequire } from 'module';
import { config } from 'dotenv';
config();

const token = process.env.PRINTIFY_API_TOKEN;
const shopId = process.env.PRINTIFY_SHOP_ID_WOOCOMMERCE;

console.log('Triggering sync for shop:', shopId);
console.log('Token set:', !!token);

// Fetch all products from Printify
const response = await fetch(`https://api.printify.com/v1/shops/${shopId}/products.json?limit=50`, {
  headers: { 'Authorization': `Bearer ${token}` }
});

const data = await response.json();
console.log(`Fetched ${data.data?.length ?? 0} products (total: ${data.total})`);
if (data.data?.length > 0) {
  console.log('Products:');
  data.data.forEach((p, i) => {
    const price = p.variants?.[0]?.price ?? 0;
    console.log(`  ${i+1}. ${p.title} - $${(price/100).toFixed(2)} (${p.variants?.length ?? 0} variants)`);
  });
}
