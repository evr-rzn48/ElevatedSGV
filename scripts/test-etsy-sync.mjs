// Test Etsy shop sync with new token
const token = process.env.PRINTIFY_API_TOKEN;
const ETSY_SHOP_ID = process.env.PRINTIFY_SHOP_ID_ETSY || '23222073';

console.log('Shop ID:', ETSY_SHOP_ID);
console.log('Token configured:', !!token);

// Test fetching first page of products
const res = await fetch(`https://api.printify.com/v1/shops/${ETSY_SHOP_ID}/products.json?page=1&limit=50`, {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});

const data = await res.json();
console.log('Total products:', data.total);
const visible = data.data.filter(p => p.visible && p.variants.some(v => v.is_enabled));
console.log('Visible products with enabled variants:', visible.length);

// Test shipping fetch for first product
const first = visible[0];
if (first) {
  console.log('\nFirst product:', first.title);
  console.log('Blueprint ID:', first.blueprint_id, '| Print Provider ID:', first.print_provider_id);
  
  const shippingRes = await fetch(
    `https://api.printify.com/v1/catalog/blueprints/${first.blueprint_id}/print_providers/${first.print_provider_id}/shipping.json`,
    { headers: { 'Authorization': `Bearer ${token}` } }
  );
  const shipping = await shippingRes.json();
  console.log('\nShipping data for first product:');
  console.log('Handling time:', JSON.stringify(shipping.handling_time));
  if (shipping.profiles && shipping.profiles.length > 0) {
    const usProfile = shipping.profiles.find(p => p.countries.includes('US'));
    if (usProfile) {
      console.log('US first item cost (cents):', usProfile.first_item.cost);
      console.log('US additional items cost (cents):', usProfile.additional_items.cost);
      console.log('US first item cost ($):', (usProfile.first_item.cost / 100).toFixed(2));
    }
  }
}

console.log('\nAll products:');
visible.forEach(p => console.log(` - ${p.id} | ${p.title.substring(0, 60)}`));
