import 'dotenv/config';

const token = process.env.PRINTIFY_API_TOKEN;
const shopId = process.env.PRINTIFY_SHOP_ID_WOOCOMMERCE;

async function main() {
  // First get a product to find its blueprint_id and print_provider_id
  const productsRes = await fetch(`https://api.printify.com/v1/shops/${shopId}/products.json?limit=3`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  const productsData = await productsRes.json();
  const product = productsData.data[0];
  
  console.log('Sample product:', {
    id: product.id,
    title: product.title,
    blueprint_id: product.blueprint_id,
    print_provider_id: product.print_provider_id,
  });

  // Check shipping info from the catalog endpoint
  const shippingRes = await fetch(
    `https://api.printify.com/v1/catalog/blueprints/${product.blueprint_id}/print_providers/${product.print_provider_id}/shipping.json`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const shippingData = await shippingRes.json();
  console.log('\nShipping data:', JSON.stringify(shippingData, null, 2));
}

main().catch(console.error);
