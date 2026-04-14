export const ENV = {
  appId: process.env.VITE_APP_ID ?? "",
  cookieSecret: process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
  // WooCommerce Integration
  wooCommerceUrl: process.env.WOOCOMMERCE_URL ?? "",
  wooCommerceConsumerKey: process.env.WOOCOMMERCE_CONSUMER_KEY ?? "",
  wooCommerceConsumerSecret: process.env.WOOCOMMERCE_CONSUMER_SECRET ?? "",
  // Printify Integration
  printifyApiToken: process.env.PRINTIFY_API_TOKEN ?? "",
  printifyShopIdWooCommerce: process.env.PRINTIFY_SHOP_ID_WOOCOMMERCE ?? "",
  printifyShopIdEtsy: process.env.PRINTIFY_SHOP_ID_ETSY ?? "",
  // Webflow Integration
  webflowApiToken: process.env.WEBFLOW_API_TOKEN ?? "",
  webflowWebhookSecret: process.env.WEBFLOW_WEBHOOK_SECRET ?? "",
  // Stripe Integration
  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? "",
  stripePublishableKey: process.env.VITE_STRIPE_PUBLISHABLE_KEY ?? "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
};
