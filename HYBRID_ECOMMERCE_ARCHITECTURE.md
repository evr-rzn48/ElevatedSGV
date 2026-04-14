# Hybrid E-Commerce Architecture

## VisionSt48 Multi-Platform Integration

This document describes the hybrid e-commerce architecture that connects shop.visionst48.com (React app), visionst48.com (WooCommerce), and Printify for a seamless shopping experience.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                  shop.visionst48.com                        │
│              (React + tRPC + Manus Hosting)                 │
│                                                             │
│  • Beautiful product browsing                               │
│  • Mobile-optimized filtering                               │
│  • Local cart state management                              │
│  • Webflow CMS content integration                          │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   │ Checkout Redirect
                   │ (Bulk Add to Cart URL)
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                  visionst48.com                             │
│            (WordPress + WooCommerce + Hostinger)            │
│                                                             │
│  • Secure checkout & payment processing                     │
│  • Order management                                         │
│  • Customer accounts                                        │
│  • Email notifications                                      │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   │ Order Fulfillment
                   │ (Printify Integration)
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                      Printify                               │
│                 (Print-on-Demand)                           │
│                                                             │
│  • Product manufacturing                                    │
│  • Inventory management                                     │
│  • Shipping & tracking                                      │
└─────────────────────────────────────────────────────────────┘
```

---

## User Journey

### 1. **Product Discovery** (shop.visionst48.com)

Users browse products on the React app with:
- Hero image and brand messaging
- Mobile-friendly filter panels (Elevate, Integrate, Radiate, etc.)
- Product cards with hover overlays
- Quick "Add to Cart" buttons

### 2. **Cart Management** (shop.visionst48.com)

Users add items to a local cart:
- Cart drawer shows all items with quantities
- Subtotal calculation
- "Continue Shopping" or "Checkout" options

### 3. **Checkout Redirect** (shop.visionst48.com → visionst48.com)

When user clicks "Checkout on visionst48.com":
- React app generates a WooCommerce bulk add-to-cart URL
- All cart items are encoded in the URL
- User is redirected to visionst48.com with items pre-loaded

### 4. **Checkout & Payment** (visionst48.com)

WooCommerce handles:
- Cart review and modifications
- Shipping address collection
- Payment processing (Stripe, PayPal, etc.)
- Order confirmation

### 5. **Fulfillment** (Printify)

After order placement:
- WooCommerce sends order to Printify
- Printify manufactures and ships products
- Tracking information syncs back to WooCommerce
- Customer receives shipping notifications

---

## Technical Implementation

### Backend Services

#### 1. **Cart Service** (`server/cart.ts`)

Generates WooCommerce URLs for cart operations:

```typescript
// Add single product to cart
generateAddToCartUrl(productId, quantity, variationId?)

// Add product and go directly to checkout
generateBuyNowUrl(productId, quantity, variationId?)

// Add multiple products at once (used for cart checkout)
generateBulkAddToCartUrl(items: CartItem[])

// Get WooCommerce URLs
getCartUrl()
getCheckoutUrl()
getProductUrl(slug)
```

#### 2. **tRPC Routes** (`server/routers.ts`)

API endpoints for cart URL generation:

```typescript
// Cart routes
trpc.cart.addToCartUrl.useQuery({ productId, quantity, variationId })
trpc.cart.buyNowUrl.useQuery({ productId, quantity, variationId })
trpc.cart.bulkAddToCartUrl.useQuery({ items })
trpc.cart.cartUrl.useQuery()
trpc.cart.checkoutUrl.useQuery()
trpc.cart.productUrl.useQuery({ slug })
```

#### 3. **WooCommerce API Client** (`server/woocommerce.ts`)

Fetches product data from WooCommerce:

```typescript
// Get products with filtering
getProducts({ page, per_page, category, featured, on_sale })

// Get single product
getProduct(id)

// Get categories
getCategories()

// Search products
getProductsByCategory(categorySlug)
```

### Frontend Components

#### 1. **ProductCard** (`client/src/components/ProductCard.tsx`)

Displays products with:
- Product image, name, price
- Sale/featured badges
- Hover overlay with "View Product" and "Add to Cart" buttons
- WooCommerce integration for cart actions

#### 2. **CartDrawer** (`client/src/components/CartDrawer.tsx`)

Shopping cart interface:
- Shows all cart items with quantities
- Quantity adjustment controls
- Subtotal calculation
- "Checkout on visionst48.com" button (redirects to WooCommerce)

#### 3. **CartWidget** (`client/src/components/CartWidget.tsx`)

Header cart icon:
- Links to WooCommerce cart page
- Optional: Can show cart item count badge

#### 4. **FilterPanel** (`client/src/components/FilterPanel.tsx`)

Mobile-optimized product filtering:
- Desktop: Horizontal tabs
- Mobile: Fixed floating button → Slide-up drawer
- Category filtering (Elevate, Integrate, Radiate, etc.)

---

## Environment Variables

Required environment variables (automatically injected):

```bash
# WooCommerce Configuration
WOOCOMMERCE_URL=https://visionst48.com
WOOCOMMERCE_CONSUMER_KEY=ck_xxxxx
WOOCOMMERCE_CONSUMER_SECRET=cs_xxxxx

# Printify Configuration
PRINTIFY_API_TOKEN=xxxxx
PRINTIFY_SHOP_ID_WOOCOMMERCE=xxxxx
PRINTIFY_SHOP_ID_ETSY=xxxxx
```

---

## Data Flow

### Product Sync

1. **Printify** → Products created in Printify dashboard
2. **Printify** → **WooCommerce** (via Printify integration)
3. **WooCommerce** → **React App** (via WooCommerce REST API)
4. **React App** → Users browse products

### Order Flow

1. **User** → Adds products to cart (React app local state)
2. **React App** → Generates bulk add-to-cart URL
3. **User** → Redirected to WooCommerce with items
4. **WooCommerce** → Processes checkout and payment
5. **WooCommerce** → Sends order to Printify
6. **Printify** → Fulfills and ships order

---

## URL Structure

### Add to Cart (Single Product)

```
https://visionst48.com/?add-to-cart=123&quantity=2
```

### Add to Cart (Multiple Products)

```
https://visionst48.com/?add-to-cart[0]=123&quantity[0]=2&add-to-cart[1]=456&quantity[1]=1
```

### Buy Now (Direct to Checkout)

```
https://visionst48.com/checkout/?add-to-cart=123&quantity=1
```

### With Variation ID

```
https://visionst48.com/?add-to-cart=123&quantity=1&variation_id=456
```

---

## Testing

All cart service functions are tested in `server/cart.test.ts`:

```bash
# Run cart integration tests
pnpm test -- server/cart.test.ts
```

Test coverage includes:
- URL generation for single products
- URL generation for multiple products (bulk cart)
- Variation ID handling
- URL format validation
- Protocol prefix handling

---

## Benefits of Hybrid Architecture

### For Users

1. **Fast Browsing**: React app provides instant filtering and smooth interactions
2. **Secure Checkout**: WooCommerce handles payment processing with proven security
3. **Reliable Fulfillment**: Printify manages manufacturing and shipping
4. **Mobile-Optimized**: Filter panels and cart designed for mobile-first experience

### For Business

1. **Best of Both Worlds**: Beautiful frontend + robust e-commerce backend
2. **Easy Content Management**: Webflow CMS for blog/portfolio content
3. **Proven Infrastructure**: WooCommerce + Printify = battle-tested fulfillment
4. **Scalable**: React app can be enhanced without touching WooCommerce
5. **Cost-Effective**: Leverage existing WooCommerce investment

### For Development

1. **Separation of Concerns**: Frontend and backend can evolve independently
2. **Type Safety**: tRPC provides end-to-end type safety
3. **Testable**: Cart service has comprehensive unit tests
4. **Maintainable**: Clear boundaries between systems

---

## Future Enhancements

### Short Term

1. **Cart State Sync**: Use WooCommerce API to show real cart item count
2. **Product Reviews**: Display WooCommerce reviews on React app product pages
3. **Wishlist**: Add wishlist functionality with local storage

### Medium Term

1. **Order Tracking**: Embed WooCommerce order tracking in React app
2. **Customer Accounts**: SSO between React app and WooCommerce
3. **Inventory Sync**: Real-time stock status from Printify

### Long Term

1. **Headless Checkout**: Build custom checkout in React app using WooCommerce API
2. **Analytics Integration**: Unified analytics across both platforms
3. **Personalization**: Product recommendations based on browsing history

---

## Troubleshooting

### Cart Redirect Not Working

**Problem**: Clicking "Checkout" doesn't redirect to WooCommerce

**Solution**: Check that `WOOCOMMERCE_URL` environment variable is set correctly

```bash
# Should be:
WOOCOMMERCE_URL=https://visionst48.com

# NOT:
WOOCOMMERCE_URL=visionst48.com  # Missing protocol
```

### Products Not Loading

**Problem**: Product grid shows loading state indefinitely

**Solution**: Verify WooCommerce API credentials are correct

```bash
# Test connection
pnpm test -- server/woocommerce.test.ts
```

### Cart Items Not Transferring

**Problem**: Items in React app cart don't appear in WooCommerce cart

**Solution**: Check bulk add-to-cart URL generation

```bash
# Run cart service tests
pnpm test -- server/cart.test.ts
```

---

## Support & Maintenance

### Monitoring

- **React App**: Check dev server logs for tRPC errors
- **WooCommerce**: Monitor WooCommerce admin for failed orders
- **Printify**: Check Printify dashboard for fulfillment issues

### Updates

- **React App**: Update dependencies with `pnpm update`
- **WooCommerce**: Keep WordPress and plugins updated
- **Printify**: Monitor Printify integration for API changes

### Backup

- **React App**: Code is in GitHub repository
- **WooCommerce**: Regular database backups via Hostinger
- **Printify**: Product designs backed up in Printify account

---

## Related Documentation

- [WEBFLOW_MANAGEMENT_GUIDE.md](./WEBFLOW_MANAGEMENT_GUIDE.md) - Webflow CMS integration
- [WEBHOOK_SETUP.md](./WEBHOOK_SETUP.md) - Webflow webhook configuration
- [WEBFLOW_INTEGRATION.md](./WEBFLOW_INTEGRATION.md) - Webflow connector capabilities
- [README.md](./README.md) - General project documentation

---

**Last Updated**: February 22, 2026  
**Version**: 1.0  
**Author**: Manus AI
