import { and, desc, eq, sql, gt } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { blogPosts, contactMessages, InsertBlogPost, InsertContactMessage, InsertOrder, InsertSubscriber, InsertUser, mindfulnessPrompts, orders, resourceSubmissions, InsertResourceSubmission, subscribers, users, userJourneys, InsertUserJourney, userPractices, InsertUserPractice, mediaAssets, InsertMediaAsset, MediaAsset, digitalProducts, InsertDigitalProduct, downloadTokens, InsertDownloadToken, featuredItems, InsertFeaturedItem, productCategoryMappings } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Blog post queries
export async function getAllBlogPosts() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(blogPosts).where(eq(blogPosts.status, "published")).orderBy(desc(blogPosts.publishedAt));
}

export async function getBlogPostBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createBlogPost(post: InsertBlogPost) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(blogPosts).values(post);
  return result;
}

// Order queries
export async function getAllOrders(params?: {
  page?: number;
  limit?: number;
  paymentStatus?: "pending" | "paid" | "failed" | "refunded";
  status?: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
}) {
  const db = await getDb();
  if (!db) return { orders: [], total: 0, page: 1, totalPages: 0 };

  const page = params?.page || 1;
  const limit = params?.limit || 20;
  const offset = (page - 1) * limit;

  // Build where conditions
  const conditions = [];
  if (params?.paymentStatus) {
    conditions.push(eq(orders.paymentStatus, params.paymentStatus));
  }
  if (params?.status) {
    conditions.push(eq(orders.status, params.status));
  }

  // Get total count
  const countQuery = conditions.length > 0
    ? db.select({ count: sql<number>`count(*)` }).from(orders).where(and(...conditions))
    : db.select({ count: sql<number>`count(*)` }).from(orders);
  const countResult = await countQuery;
  const total = countResult[0]?.count || 0;

  // Get paginated orders
  const query = db.select().from(orders).orderBy(desc(orders.createdAt)).limit(limit).offset(offset);
  const ordersResult = conditions.length > 0
    ? await query.where(and(...conditions))
    : await query;

  return {
    orders: ordersResult,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getOrderByNumber(orderNumber: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getOrdersByCustomerEmail(
  customerEmail: string,
  params: { page: number; limit: number }
) {
  const db = await getDb();
  if (!db) return { orders: [], total: 0, totalPages: 0 };

  const offset = (params.page - 1) * params.limit;

  // Get orders for this customer
  const customerOrders = await db
    .select()
    .from(orders)
    .where(eq(orders.customerEmail, customerEmail))
    .orderBy(desc(orders.createdAt))
    .limit(params.limit)
    .offset(offset);

  // Get total count
  const countResult = await db
    .select({ count: sql<number>`count(*)` })
    .from(orders)
    .where(eq(orders.customerEmail, customerEmail));

  const total = countResult[0]?.count || 0;
  const totalPages = Math.ceil(total / params.limit);

  return {
    orders: customerOrders,
    total,
    totalPages,
  };
}

export async function updateOrderStatus(
  id: number,
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .update(orders)
    .set({ status })
    .where(eq(orders.id, id));
  return result;
}

export async function createOrder(order: InsertOrder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(orders).values(order);
  return result;
}

export async function updateOrderStripeSession(orderNumber: string, sessionId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .update(orders)
    .set({ stripeCheckoutSessionId: sessionId })
    .where(eq(orders.orderNumber, orderNumber));
  return result;
}

export async function updateOrderPrintifyId(
  id: number,
  printifyOrderId: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .update(orders)
    .set({ printifyOrderId })
    .where(eq(orders.id, id));
  return result;
}

/**
 * Update the Printify submission status for an order.
 * Called after attempting to submit to Printify Orders API.
 */
export async function updateOrderPrintifySubmission(
  orderNumber: string,
  result: {
    status: "submitted" | "failed" | "skipped";
    printifyOrderId?: string;
    error?: string;
  }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(orders)
    .set({
      printifySubmissionStatus: result.status,
      printifyOrderId: result.printifyOrderId ?? undefined,
      printifySubmissionError: result.error ?? null,
      printifySubmittedAt: new Date(),
      // Advance fulfillment status to processing when successfully submitted
      ...(result.status === "submitted" ? { status: "processing" } : {}),
    })
    .where(eq(orders.orderNumber, orderNumber));
}

export async function updateOrderPaymentStatus(
  orderNumber: string,
  paymentIntentId: string,
  status: "paid" | "failed" | "refunded"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db
    .update(orders)
    .set({
      stripePaymentIntentId: paymentIntentId,
      paymentStatus: status,
      paidAt: status === "paid" ? new Date() : undefined,
    })
    .where(eq(orders.orderNumber, orderNumber));
  return result;
}

// Newsletter subscriber queries
export async function addSubscriber(subscriber: InsertSubscriber) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(subscribers).values(subscriber);
  return result;
}

export async function getSubscriberByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(subscribers).where(eq(subscribers.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}


// Mindfulness prompts queries
export async function getPromptByDay(day: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(mindfulnessPrompts).where(eq(mindfulnessPrompts.day, day));
}

export async function getPromptsByPhase(phase: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(mindfulnessPrompts).where(eq(mindfulnessPrompts.phase, phase)).orderBy(mindfulnessPrompts.day);
}

export async function getPromptsByType(promptType: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(mindfulnessPrompts).where(eq(mindfulnessPrompts.promptType, promptType as any)).orderBy(mindfulnessPrompts.day);
}

export async function getAllPrompts() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(mindfulnessPrompts).orderBy(mindfulnessPrompts.day);
}

// User journey queries
export async function getUserJourney(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(userJourneys).where(eq(userJourneys.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createUserJourney(journey: InsertUserJourney) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(userJourneys).values(journey);
  return result;
}

export async function updateUserJourneyProgress(userId: number, currentDay: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const currentPhase = Math.ceil(currentDay / 28);
  await db.update(userJourneys)
    .set({ currentDay, currentPhase, updatedAt: new Date() })
    .where(eq(userJourneys.userId, userId));
}

// User practice tracking
export async function recordUserPractice(practice: InsertUserPractice) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(userPractices).values(practice);
  return result;
}

export async function getUserPractices(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(userPractices).where(eq(userPractices.userId, userId)).orderBy(desc(userPractices.completedAt));
}

// Contact message queries
export async function createContactMessage(message: InsertContactMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(contactMessages).values(message);
  return result;
}

export async function getAllContactMessages() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
}


// Emergency contacts directory queries
export async function getAllEmergencyContacts() {
  const db = await getDb();
  if (!db) return [];
  const { emergencyContacts } = await import("../drizzle/schema");
  const { desc } = await import("drizzle-orm");
  return await db.select().from(emergencyContacts).orderBy(desc(emergencyContacts.featured), emergencyContacts.name);
}

export async function getEmergencyContactsByCategory(category: string) {
  const db = await getDb();
  if (!db) return [];
  const { emergencyContacts } = await import("../drizzle/schema");
  const { eq, sql } = await import("drizzle-orm");
  return await db.select().from(emergencyContacts).where(sql`${emergencyContacts.category} = ${category}`).orderBy(emergencyContacts.name);
}

export async function get24_7EmergencyContacts() {
  const db = await getDb();
  if (!db) return [];
  const { emergencyContacts } = await import("../drizzle/schema");
  const { eq } = await import("drizzle-orm");
  return await db.select().from(emergencyContacts).where(eq(emergencyContacts.is24_7, true)).orderBy(emergencyContacts.name);
}


// Emergency contacts CRUD operations (admin only)
export async function createEmergencyContact(contact: {
  name: string;
  category: string;
  phone: string;
  email?: string | null;
  website?: string | null;
  address?: string | null;
  city: string;
  zipCode?: string | null;
  servicesOffered?: string | null;
  languages?: string | null;
  hours?: string | null;
  available24_7?: boolean;
  acceptsInsurance?: boolean;
  insuranceTypes?: string | null;
  wheelchairAccessible?: boolean;
  featured?: boolean;
  notes?: string | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const { emergencyContacts } = await import("../drizzle/schema");
  
  const result = await db.insert(emergencyContacts).values({
    name: contact.name,
    category: contact.category as any,
    phone: contact.phone,
    email: contact.email ?? undefined,
    website: contact.website ?? undefined,
    address: contact.address ?? undefined,
    city: contact.city,
    zipCode: contact.zipCode ?? undefined,
    description: contact.notes ?? undefined,
    services: contact.servicesOffered ?? undefined,
    languages: contact.languages ?? undefined,
    hours: contact.hours ?? undefined,
    is24_7: contact.available24_7 ?? false,
    acceptsMediCal: contact.acceptsInsurance ?? false,
    acceptsMedicare: contact.acceptsInsurance ?? false,
    featured: contact.featured ?? false,
  });
  
  return result;
}

export async function updateEmergencyContact(id: number, contact: {
  name: string;
  category: string;
  phone: string;
  email?: string | null;
  website?: string | null;
  address?: string | null;
  city: string;
  zipCode?: string | null;
  servicesOffered?: string | null;
  languages?: string | null;
  hours?: string | null;
  available24_7?: boolean;
  acceptsInsurance?: boolean;
  insuranceTypes?: string | null;
  wheelchairAccessible?: boolean;
  featured?: boolean;
  notes?: string | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const { emergencyContacts } = await import("../drizzle/schema");
  const { eq } = await import("drizzle-orm");
  
  const result = await db.update(emergencyContacts)
    .set({
      name: contact.name,
      category: contact.category as any,
      phone: contact.phone,
      email: contact.email ?? undefined,
      website: contact.website ?? undefined,
      address: contact.address ?? undefined,
      city: contact.city,
      zipCode: contact.zipCode ?? undefined,
      description: contact.notes ?? undefined,
      services: contact.servicesOffered ?? undefined,
      languages: contact.languages ?? undefined,
      hours: contact.hours ?? undefined,
      is24_7: contact.available24_7 ?? false,
      acceptsMediCal: contact.acceptsInsurance ?? false,
      acceptsMedicare: contact.acceptsInsurance ?? false,
      featured: contact.featured ?? false,
    })
    .where(eq(emergencyContacts.id, id));
  
  return result;
}

export async function deleteEmergencyContact(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const { emergencyContacts } = await import("../drizzle/schema");
  const { eq } = await import("drizzle-orm");
  
  const result = await db.delete(emergencyContacts).where(eq(emergencyContacts.id, id));
  return { success: true };
}

// Resource submission queries
export async function insertResourceSubmission(submission: InsertResourceSubmission) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(resourceSubmissions).values(submission);
  return result;
}

export async function getResourceSubmissions(params?: {
  status?: "pending" | "approved" | "rejected";
  page?: number;
  limit?: number;
}) {
  const db = await getDb();
  if (!db) return { submissions: [], total: 0, page: 1, totalPages: 0 };

  const page = params?.page || 1;
  const limit = params?.limit || 20;
  const offset = (page - 1) * limit;

  const conditions = [];
  if (params?.status) {
    conditions.push(eq(resourceSubmissions.status, params.status));
  }

  const countQuery = conditions.length > 0
    ? db.select({ count: sql<number>`count(*)` }).from(resourceSubmissions).where(and(...conditions))
    : db.select({ count: sql<number>`count(*)` }).from(resourceSubmissions);
  const countResult = await countQuery;
  const total = countResult[0]?.count || 0;

  const query = db.select().from(resourceSubmissions).orderBy(desc(resourceSubmissions.createdAt)).limit(limit).offset(offset);
  const rows = conditions.length > 0
    ? await query.where(and(...conditions))
    : await query;

  return { submissions: rows, total, page, totalPages: Math.ceil(total / limit) };
}

export async function updateResourceSubmissionStatus(
  id: number,
  status: "approved" | "rejected",
  adminNotes?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(resourceSubmissions)
    .set({ status, adminNotes: adminNotes ?? null, reviewedAt: new Date() })
    .where(eq(resourceSubmissions.id, id));
}

// ─────────────────────────────────────────────
// MEDIA LIBRARY
// ─────────────────────────────────────────────

export async function getRandomMediaAssets(params: {
  count?: number;
  type?: "image" | "poem" | "audio" | "video";
  collection?: string;
}): Promise<MediaAsset[]> {
  const db = await getDb();
  if (!db) return [];

  const count = params.count ?? 3;
  const conditions = [eq(mediaAssets.isPublished, true)];
  if (params.type) conditions.push(eq(mediaAssets.type, params.type));
  if (params.collection) conditions.push(eq(mediaAssets.collection, params.collection));

  // Weighted random selection: ORDER BY -LOG(RAND()) / displayWeight approximates weighted sampling
  const rows = await db
    .select()
    .from(mediaAssets)
    .where(and(...conditions))
    .orderBy(sql`-LOG(RAND()) / ${mediaAssets.displayWeight}`)
    .limit(count);

  return rows;
}

export async function getAllMediaAssets(params: {
  page?: number;
  limit?: number;
  type?: "image" | "poem" | "audio" | "video";
}): Promise<{ assets: MediaAsset[]; total: number }> {
  const db = await getDb();
  if (!db) return { assets: [], total: 0 };

  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const offset = (page - 1) * limit;
  const conditions = params.type ? [eq(mediaAssets.type, params.type)] : [];

  const [rows, countResult] = await Promise.all([
    db.select().from(mediaAssets)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(mediaAssets.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(mediaAssets)
      .where(conditions.length > 0 ? and(...conditions) : undefined),
  ]);

  return { assets: rows, total: Number(countResult[0]?.count ?? 0) };
}

export async function createMediaAsset(asset: InsertMediaAsset): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(mediaAssets).values(asset);
}

export async function updateMediaAsset(id: number, data: Partial<InsertMediaAsset>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(mediaAssets).set(data).where(eq(mediaAssets.id, id));
}

export async function deleteMediaAsset(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(mediaAssets).where(eq(mediaAssets.id, id));
}

// ─────────────────────────────────────────────
// DIGITAL PRODUCTS
// ─────────────────────────────────────────────

export async function getPublishedDigitalProducts() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(digitalProducts)
    .where(eq(digitalProducts.isPublished, true))
    .orderBy(desc(digitalProducts.createdAt));
}

export async function getDigitalProductBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(digitalProducts).where(eq(digitalProducts.slug, slug));
  return rows[0] ?? null;
}

export async function getAllDigitalProducts() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(digitalProducts).orderBy(desc(digitalProducts.createdAt));
}

export async function createDigitalProduct(product: InsertDigitalProduct): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(digitalProducts).values(product);
}

export async function updateDigitalProduct(id: number, data: Partial<InsertDigitalProduct>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(digitalProducts).set(data).where(eq(digitalProducts.id, id));
}

// ─────────────────────────────────────────────
// DOWNLOAD TOKENS
// ─────────────────────────────────────────────

export async function createDownloadToken(token: InsertDownloadToken): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(downloadTokens).values(token);
}

export async function getDownloadToken(token: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(downloadTokens).where(eq(downloadTokens.token, token));
  return rows[0] ?? null;
}

export async function incrementDownloadCount(token: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(downloadTokens)
    .set({ downloadCount: sql`${downloadTokens.downloadCount} + 1` })
    .where(eq(downloadTokens.token, token));
}

// ─────────────────────────────────────────────
// FEATURED ITEMS
// ─────────────────────────────────────────────

export async function getActiveFeaturedItems() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(featuredItems)
    .where(eq(featuredItems.isActive, true))
    .orderBy(featuredItems.displayOrder);
}

export async function upsertFeaturedItem(item: InsertFeaturedItem): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(featuredItems).values(item);
}

// ─────────────────────────────────────────────
// PRODUCT CATEGORY MAPPINGS
// ─────────────────────────────────────────────

export async function getProductCategoryMappings(): Promise<Record<string, string>> {
  const db = await getDb();
  if (!db) return {};
  const rows = await db.select().from(productCategoryMappings);
  return Object.fromEntries(rows.map((r) => [r.printifyProductId, r.category]));
}

export async function upsertProductCategoryMapping(printifyProductId: string, category: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(productCategoryMappings)
    .values({ printifyProductId, category })
    .onDuplicateKeyUpdate({ set: { category } });
}
