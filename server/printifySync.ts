import { getDb } from "./db";
import { 
  cachedProducts, 
  cachedProductVariants, 
  cachedProductImages,
  printifySyncStatus,
  type InsertCachedProduct,
  type InsertCachedProductVariant,
  type InsertCachedProductImage,
  type InsertPrintifySyncStatus
} from "../drizzle/schema";
import { getAllProducts, getShippingInfo, type PrintifyProduct } from "./printify";
import { eq, desc } from "drizzle-orm";

/**
 * Sync Printify products to local database cache
 * This improves performance and provides fallback when API is slow
 */
export async function syncPrintifyProducts(): Promise<InsertPrintifySyncStatus> {
  const startTime = Date.now();
  let productsCount = 0;
  let variantsCount = 0;
  let imagesCount = 0;
  let status: "success" | "partial" | "failed" = "success";
  let errorMessage: string | null = null;

  try {
    console.log("[Printify Sync] Starting product sync...");
    
    // Fetch all products from Printify API
    const products = await getAllProducts();
    console.log(`[Printify Sync] Fetched ${products.length} products from Printify`);

    if (products.length === 0) {
      status = "partial";
      errorMessage = "No products returned from Printify API";
    }

    // Process each product
    for (const product of products) {
      try {
        await syncProduct(product);
        productsCount++;
        variantsCount += product.variants.length;
        imagesCount += product.images.length;
      } catch (error) {
        console.error(`[Printify Sync] Failed to sync product ${product.id}:`, error);
        status = "partial";
        if (!errorMessage) {
          errorMessage = `Failed to sync some products: ${error instanceof Error ? error.message : String(error)}`;
        }
      }
    }

    const durationMs = Date.now() - startTime;
    console.log(`[Printify Sync] Completed in ${durationMs}ms - ${productsCount} products, ${variantsCount} variants, ${imagesCount} images`);

    // Record sync status
    const syncRecord: InsertPrintifySyncStatus = {
      lastSyncAt: new Date(),
      productsCount,
      variantsCount,
      imagesCount,
      status,
      errorMessage,
      durationMs,
    };

    const db = await getDb();
    if (db) {
      await db.insert(printifySyncStatus).values(syncRecord);
    }
    return syncRecord;

  } catch (error) {
    const durationMs = Date.now() - startTime;
    console.error("[Printify Sync] Fatal error during sync:", error);
    
    const syncRecord: InsertPrintifySyncStatus = {
      lastSyncAt: new Date(),
      productsCount,
      variantsCount,
      imagesCount,
      status: "failed",
      errorMessage: error instanceof Error ? error.message : String(error),
      durationMs,
    };

    const db = await getDb();
    if (db) {
      await db.insert(printifySyncStatus).values(syncRecord);
    }
    return syncRecord;
  }
}

/**
 * Sync a single product and its variants/images to database
 */
async function syncProduct(product: PrintifyProduct): Promise<void> {
  // Fetch shipping data from Printify catalog API
  let shippingData: string | null = null;
  let productionTimeDays: number | null = null;
  if (product.blueprint_id && product.print_provider_id) {
    const shipping = await getShippingInfo(product.blueprint_id, product.print_provider_id);
    if (shipping) {
      shippingData = JSON.stringify(shipping);
      // Convert handling time to days (unit can be 'day' or 'week')
      const { value, unit } = shipping.handling_time;
      productionTimeDays = unit === 'week' ? value * 7 : value;
    }
  }

  // Upsert product
  const productData: InsertCachedProduct = {
    id: product.id,
    title: product.title,
    description: product.description || null,
    tags: JSON.stringify(product.tags || []),
    visible: product.visible ?? true,
    blueprintId: product.blueprint_id || null,
    printProviderId: product.print_provider_id || null,
    shopId: product.shop_id,
    createdAt: new Date(product.created_at),
    updatedAt: new Date(product.updated_at),
    lastSyncedAt: new Date(),
    shippingData,
    productionTimeDays,
  };

  // Delete existing product and related data (cascade will handle variants/images)
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(cachedProducts).where(eq(cachedProducts.id, product.id));
  
  // Insert fresh product data
  await db.insert(cachedProducts).values(productData);

  // Insert variants
  if (product.variants && product.variants.length > 0) {
    const variantData: InsertCachedProductVariant[] = product.variants.map(variant => ({
      id: variant.id,
      productId: product.id,
      sku: variant.sku || null,
      cost: variant.cost,
      price: variant.price,
      title: variant.title,
      grams: variant.grams || null,
      isEnabled: variant.is_enabled ?? true,
      isDefault: variant.is_default ?? false,
      isAvailable: variant.is_available ?? true,
      options: JSON.stringify(variant.options || []),
    }));

    const db = await getDb();
    if (!db) throw new Error("Database not available");
    await db.insert(cachedProductVariants).values(variantData);
  }

  // Insert images
  if (product.images && product.images.length > 0) {
    const imageData: InsertCachedProductImage[] = product.images.map(image => ({
      productId: product.id,
      src: image.src,
      variantIds: JSON.stringify(image.variant_ids || []),
      position: image.position || null,
      isDefault: image.is_default ?? false,
    }));

    const db = await getDb();
    if (!db) throw new Error("Database not available");
    await db.insert(cachedProductImages).values(imageData);
  }
}

/**
 * Get cached products from database
 * Returns products with their variants and images
 */
export async function getCachedProducts(): Promise<PrintifyProduct[]> {
  const db = await getDb();
  if (!db) return [];
  
  const products = await db.select().from(cachedProducts);
  
  const productsWithDetails: PrintifyProduct[] = [];

  for (const product of products) {
    const variants = await db
      .select()
      .from(cachedProductVariants)
      .where(eq(cachedProductVariants.productId, product.id));

    const images = await db
      .select()
      .from(cachedProductImages)
      .where(eq(cachedProductImages.productId, product.id));

    productsWithDetails.push({
      id: product.id,
      title: product.title,
      description: product.description || "",
      tags: JSON.parse(product.tags || "[]"),
      visible: product.visible,
      is_locked: false,
      blueprint_id: product.blueprintId || 0,
      user_id: 0,
      print_provider_id: product.printProviderId || 0,
      shop_id: product.shopId,
      created_at: product.createdAt.toISOString(),
      updated_at: product.updatedAt.toISOString(),
      variants: variants.map((v: any) => ({
        id: v.id,
        sku: v.sku || "",
        cost: v.cost,
        price: v.price,
        title: v.title,
        grams: v.grams || 0,
        is_enabled: v.isEnabled,
        is_default: v.isDefault,
        is_available: v.isAvailable,
        options: JSON.parse(v.options || "[]"),
      })),
      images: images.map((img: any) => ({
        src: img.src,
        variant_ids: JSON.parse(img.variantIds || "[]"),
        position: img.position || "",
        is_default: img.isDefault,
      })),
      options: [],
      print_areas: [],
      sales_channel_properties: [],
    });
  }

  return productsWithDetails;
}

/**
 * Get a single cached product by ID
 * Returns null if not found in cache
 */
export async function getCachedProductById(productId: string): Promise<PrintifyProduct | null> {
  const db = await getDb();
  if (!db) return null;

  const [product] = await db
    .select()
    .from(cachedProducts)
    .where(eq(cachedProducts.id, productId))
    .limit(1);

  if (!product) return null;

  const variants = await db
    .select()
    .from(cachedProductVariants)
    .where(eq(cachedProductVariants.productId, product.id));

  const images = await db
    .select()
    .from(cachedProductImages)
    .where(eq(cachedProductImages.productId, product.id));

  return {
    id: product.id,
    title: product.title,
    description: product.description || "",
    tags: JSON.parse(product.tags || "[]"),
    visible: product.visible,
    is_locked: false,
    blueprint_id: product.blueprintId || 0,
    user_id: 0,
    print_provider_id: product.printProviderId || 0,
    shop_id: product.shopId,
    created_at: product.createdAt.toISOString(),
    updated_at: product.updatedAt.toISOString(),
    variants: variants.map((v: any) => ({
      id: v.id,
      sku: v.sku || "",
      cost: v.cost,
      price: v.price,
      title: v.title,
      grams: v.grams || 0,
      is_enabled: v.isEnabled,
      is_default: v.isDefault,
      is_available: v.isAvailable,
      options: JSON.parse(v.options || "[]"),
    })),
    images: images.map((img: any) => ({
      src: img.src,
      variant_ids: JSON.parse(img.variantIds || "[]"),
      position: img.position || "",
      is_default: img.isDefault,
    })),
    options: [],
    print_areas: [],
    sales_channel_properties: [],
    shipping_data: product.shippingData ? JSON.parse(product.shippingData) : null,
    production_time_days: product.productionTimeDays ?? null,
  };
}

/**
 * Get the last sync status
 */
export async function getLastSyncStatus(): Promise<InsertPrintifySyncStatus | null> {
  const db = await getDb();
  if (!db) return null;
  
  const results = await db
    .select()
    .from(printifySyncStatus)
    .orderBy(desc(printifySyncStatus.lastSyncAt))
    .limit(1);

  return results[0] || null;
}

/**
 * Get sync history (last N records)
 */
export async function getSyncHistory(limit = 10): Promise<InsertPrintifySyncStatus[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(printifySyncStatus)
    .orderBy(desc(printifySyncStatus.lastSyncAt))
    .limit(limit);
}
