import { bigint, boolean, int, mysqlEnum, mysqlTable, primaryKey, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Blog posts table for "The Practice" section
 */
export const blogPosts = mysqlTable("blog_posts", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  excerpt: text("excerpt"),
  content: text("content").notNull(),
  coverImage: varchar("cover_image", { length: 512 }),
  authorId: int("author_id").references(() => users.id),
  tags: varchar("tags", { length: 512 }), // Comma-separated tags
  status: mysqlEnum("status", ["draft", "published", "archived"]).default("draft").notNull(),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = typeof blogPosts.$inferInsert;

/**
 * Orders table for e-commerce transactions
 */
export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  orderNumber: varchar("order_number", { length: 64 }).notNull().unique(),
  userId: int("user_id").references(() => users.id),
  // Customer info (for guest checkout)
  customerEmail: varchar("customer_email", { length: 320 }).notNull(),
  customerName: varchar("customer_name", { length: 255 }).notNull(),
  // Shipping address
  shippingAddress1: varchar("shipping_address_1", { length: 255 }).notNull(),
  shippingAddress2: varchar("shipping_address_2", { length: 255 }),
  shippingCity: varchar("shipping_city", { length: 100 }).notNull(),
  shippingState: varchar("shipping_state", { length: 100 }).notNull(),
  shippingZip: varchar("shipping_zip", { length: 20 }).notNull(),
  shippingCountry: varchar("shipping_country", { length: 2 }).notNull(), // ISO country code
  // Order details
  items: text("items").notNull(), // JSON string of cart items
  subtotal: int("subtotal").notNull(), // In cents
  shipping: int("shipping").notNull(), // In cents
  tax: int("tax").notNull(), // In cents
  total: int("total").notNull(), // In cents
  // Payment (Stripe)
  stripePaymentIntentId: varchar("stripe_payment_intent_id", { length: 128 }),
  stripeCheckoutSessionId: varchar("stripe_checkout_session_id", { length: 128 }),
  paymentStatus: mysqlEnum("payment_status", ["pending", "paid", "failed", "refunded"]).default("pending").notNull(),
  paidAt: timestamp("paid_at"),
  // Fulfillment
  status: mysqlEnum("status", ["pending", "processing", "shipped", "delivered", "cancelled"]).default("pending").notNull(),
  printifyOrderId: varchar("printify_order_id", { length: 64 }),
  // Printify submission tracking
  printifySubmissionStatus: mysqlEnum("printify_submission_status", ["pending", "submitted", "failed", "skipped"]).default("pending"),
  printifySubmissionError: text("printify_submission_error"),
  printifySubmittedAt: timestamp("printify_submitted_at"),
  trackingNumber: varchar("tracking_number", { length: 128 }),
  trackingUrl: varchar("tracking_url", { length: 512 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

/**
 * Newsletter subscribers
 */
export const subscribers = mysqlTable("subscribers", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  status: mysqlEnum("status", ["active", "unsubscribed"]).default("active").notNull(),
  subscribedAt: timestamp("subscribed_at").defaultNow().notNull(),
  unsubscribedAt: timestamp("unsubscribed_at"),
});

export type Subscriber = typeof subscribers.$inferSelect;
export type InsertSubscriber = typeof subscribers.$inferInsert;

/**
 * Mindfulness prompts for 84-day journey
 */
export const mindfulnessPrompts = mysqlTable("mindfulness_prompts", {
  id: int("id").autoincrement().primaryKey(),
  day: int("day").notNull(), // 1-84
  phase: int("phase").notNull(), // 1-3 (each phase is 28 days)
  theme: varchar("theme", { length: 255 }),
  title: varchar("title", { length: 255 }).notNull(),
  subtitle: text("subtitle"),
  category: varchar("category", { length: 100 }), // strategic_planning, creative_visualization, etc.
  durationMinutes: int("duration_minutes"),
  intro: text("intro"),
  prompt1: text("prompt_1"),
  prompt2: text("prompt_2"),
  prompt3: text("prompt_3"),
  reflection1: text("reflection_1"),
  reflection2: text("reflection_2"),
  reflection3: text("reflection_3"),
  deepQuestion1: text("deep_question_1"),
  deepQuestion2: text("deep_question_2"),
  actionQuestion1: text("action_question_1"),
  actionQuestion2: text("action_question_2"),
  practiceQuestion: text("practice_question"),
  promptType: mysqlEnum("prompt_type", ["context_dependent", "creative_activity", "dynamic_journal", "emotional_checkin"]).notNull(),
  emotions: varchar("emotions", { length: 512 }), // Pipe-separated emotions for emotional check-ins
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type MindfulnessPrompt = typeof mindfulnessPrompts.$inferSelect;
export type InsertMindfulnessPrompt = typeof mindfulnessPrompts.$inferInsert;

/**
 * User practice tracking for mindfulness journey
 */
export const userPractices = mysqlTable("user_practices", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().references(() => users.id),
  promptId: int("prompt_id").notNull().references(() => mindfulnessPrompts.id),
  journeyDay: int("journey_day").notNull(), // User's current day in their personal 84-day journey
  completedAt: timestamp("completed_at").notNull(),
  notes: text("notes"), // User's reflection notes
  emotionSelected: varchar("emotion_selected", { length: 100 }), // For emotional check-ins
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type UserPractice = typeof userPractices.$inferSelect;
export type InsertUserPractice = typeof userPractices.$inferInsert;

/**
 * Emotional check-ins for daily mood tracking
 */
export const emotionalCheckins = mysqlTable("emotional_checkins", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").references(() => users.id),
  day: int("day").notNull(), // Day in 84-day journey
  phase: int("phase").notNull(), // 1-3
  emotions: varchar("emotions", { length: 512 }), // Comma-separated selected emotions
  reflectionNotes: text("reflection_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type EmotionalCheckin = typeof emotionalCheckins.$inferSelect;
export type InsertEmotionalCheckin = typeof emotionalCheckins.$inferInsert;

/**
 * User journey progress tracking
 */
export const userJourneys = mysqlTable("user_journeys", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().references(() => users.id),
  startDate: timestamp("start_date").notNull(),
  currentDay: int("current_day").notNull().default(1), // 1-84
  currentPhase: int("current_phase").notNull().default(1), // 1-3
  status: mysqlEnum("status", ["active", "paused", "completed"]).default("active").notNull(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type UserJourney = typeof userJourneys.$inferSelect;
export type InsertUserJourney = typeof userJourneys.$inferInsert;

/**
 * Contact form messages
 */
export const contactMessages = mysqlTable("contact_messages", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  subject: varchar("subject", { length: 255 }),
  message: text("message").notNull(),
  status: mysqlEnum("status", ["new", "read", "replied", "archived"]).default("new").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ContactMessage = typeof contactMessages.$inferSelect;
export type InsertContactMessage = typeof contactMessages.$inferInsert;

/**
 * Community resource submissions — visitor-suggested resources pending admin review
 */
export const resourceSubmissions = mysqlTable("resource_submissions", {
  id: int("id").autoincrement().primaryKey(),
  // Submitted resource details
  title: varchar("title", { length: 255 }).notNull(),
  url: varchar("url", { length: 512 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 64 }).notNull(), // matches ResourceCategory keys
  // Submitter info (optional — anonymous allowed)
  submitterName: varchar("submitter_name", { length: 255 }),
  submitterEmail: varchar("submitter_email", { length: 320 }),
  // Admin review
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  adminNotes: text("admin_notes"),
  reviewedAt: timestamp("reviewed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ResourceSubmission = typeof resourceSubmissions.$inferSelect;
export type InsertResourceSubmission = typeof resourceSubmissions.$inferInsert;

/**
 * Cached Printify products for improved performance and offline resilience
 * Synced daily from Printify API
 */
export const cachedProducts = mysqlTable("cached_products", {
  id: varchar("id", { length: 64 }).primaryKey(), // Printify product ID
  title: varchar("title", { length: 512 }).notNull(),
  description: text("description"),
  tags: text("tags"), // JSON array of tags
  visible: boolean("visible").default(true).notNull(),
  blueprintId: int("blueprint_id"),
  printProviderId: int("print_provider_id"),
  shopId: int("shop_id").notNull(),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  lastSyncedAt: timestamp("last_synced_at").defaultNow().notNull(),
  shippingData: text("shipping_data"), // JSON: { handling_time: { value, unit }, profiles: [...] }
  productionTimeDays: int("production_time_days"), // Cached handling time in days
});

export type CachedProduct = typeof cachedProducts.$inferSelect;
export type InsertCachedProduct = typeof cachedProducts.$inferInsert;

/**
 * Product variants for cached products
 */
export const cachedProductVariants = mysqlTable("cached_product_variants", {
  id: bigint("id", { mode: "number" }).notNull(), // Printify variant ID (reused across products)
  productId: varchar("product_id", { length: 64 }).notNull().references(() => cachedProducts.id, { onDelete: "cascade" }),
  sku: varchar("sku", { length: 255 }),
  cost: int("cost").notNull(), // In cents
  price: int("price").notNull(), // In cents
  title: varchar("title", { length: 512 }).notNull(),
  grams: int("grams"),
  isEnabled: boolean("is_enabled").default(true).notNull(),
  isDefault: boolean("is_default").default(false).notNull(),
  isAvailable: boolean("is_available").default(true).notNull(),
  options: text("options"), // JSON array of option IDs
}, (table) => ({
  pk: primaryKey({ columns: [table.id, table.productId] }),
}));

export type CachedProductVariant = typeof cachedProductVariants.$inferSelect;
export type InsertCachedProductVariant = typeof cachedProductVariants.$inferInsert;

/**
 * Product images for cached products
 */
export const cachedProductImages = mysqlTable("cached_product_images", {
  id: int("id").autoincrement().primaryKey(),
  productId: varchar("product_id", { length: 64 }).notNull().references(() => cachedProducts.id, { onDelete: "cascade" }),
  src: varchar("src", { length: 1024 }).notNull(),
  variantIds: text("variant_ids"), // JSON array of variant IDs
  position: varchar("position", { length: 32 }),
  isDefault: boolean("is_default").default(false).notNull(),
});

export type CachedProductImage = typeof cachedProductImages.$inferSelect;
export type InsertCachedProductImage = typeof cachedProductImages.$inferInsert;

/**
 * Sync status tracking for Printify product cache
 */
export const printifySyncStatus = mysqlTable("printify_sync_status", {
  id: int("id").autoincrement().primaryKey(),
  lastSyncAt: timestamp("last_sync_at").notNull(),
  productsCount: int("products_count").notNull(),
  variantsCount: int("variants_count").notNull(),
  imagesCount: int("images_count").notNull(),
  status: mysqlEnum("status", ["success", "partial", "failed"]).notNull(),
  errorMessage: text("error_message"),
  durationMs: int("duration_ms"),
});

export type PrintifySyncStatus = typeof printifySyncStatus.$inferSelect;
export type InsertPrintifySyncStatus = typeof printifySyncStatus.$inferInsert;

/**
 * Media asset registry — single source of truth for all portfolio content.
 * Art, poetry (text), audio recordings, and video are all registered here.
 * The frontend MediaLibraryInsert component randomly surfaces these across
 * every page to weave the creative IP through the commerce experience.
 */
export const mediaAssets = mysqlTable("media_assets", {
  id: int("id").autoincrement().primaryKey(),
  type: mysqlEnum("type", ["image", "poem", "audio", "video"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  fileUrl: varchar("file_url", { length: 512 }).notNull(),       // S3 URL
  thumbnailUrl: varchar("thumbnail_url", { length: 512 }),       // Optional preview image for audio/poem cards
  tags: varchar("tags", { length: 512 }),                        // Comma-separated
  collection: varchar("collection", { length: 128 }),            // e.g., "inner-narrative", "sgv-series", "gratitude"
  displayWeight: int("display_weight").default(1).notNull(),     // Higher = more likely to be randomly surfaced
  isPublished: boolean("is_published").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type MediaAsset = typeof mediaAssets.$inferSelect;
export type InsertMediaAsset = typeof mediaAssets.$inferInsert;

/**
 * Digital products (non-Printify) — ebooks, PDFs, audio bundles, courses.
 * Revenue is collected via Stripe Checkout; delivery via time-limited download tokens.
 */
export const digitalProducts = mysqlTable("digital_products", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  coverImageUrl: varchar("cover_image_url", { length: 512 }),
  fileUrl: varchar("file_url", { length: 512 }).notNull(),       // S3 — presigned on purchase, never public
  price: int("price").notNull(),                                  // In cents
  type: mysqlEnum("type", ["ebook", "pdf", "audio", "bundle", "course"]).notNull(),
  stripePriceId: varchar("stripe_price_id", { length: 128 }),    // Stripe Product Price ID
  isPublished: boolean("is_published").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type DigitalProduct = typeof digitalProducts.$inferSelect;
export type InsertDigitalProduct = typeof digitalProducts.$inferInsert;

/**
 * Download tokens — time-limited, download-count-limited access to purchased digital files.
 * Generated on Stripe checkout.session.completed webhook.
 */
export const downloadTokens = mysqlTable("download_tokens", {
  id: int("id").autoincrement().primaryKey(),
  token: varchar("token", { length: 128 }).notNull().unique(),
  digitalProductId: int("digital_product_id").references(() => digitalProducts.id).notNull(),
  orderId: int("order_id").references(() => orders.id),          // Nullable for digital-only orders
  customerEmail: varchar("customer_email", { length: 320 }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  downloadCount: int("download_count").default(0).notNull(),
  maxDownloads: int("max_downloads").default(3).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type DownloadToken = typeof downloadTokens.$inferSelect;
export type InsertDownloadToken = typeof downloadTokens.$inferInsert;

/**
 * Featured items — manually curated products surfaced in the editorial section
 * of the shop with a narrative note explaining the story behind each piece.
 */
export const featuredItems = mysqlTable("featured_items", {
  id: int("id").autoincrement().primaryKey(),
  printifyProductId: varchar("printify_product_id", { length: 64 }),     // References Printify product
  digitalProductId: int("digital_product_id").references(() => digitalProducts.id),
  narrativeNote: text("narrative_note"),   // "The story behind this piece" — displayed on the shop
  displayOrder: int("display_order").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type FeaturedItem = typeof featuredItems.$inferSelect;
export type InsertFeaturedItem = typeof featuredItems.$inferInsert;

/**
 * Product category mappings — DB-backed category assignments for Printify products.
 * Replaces fragile title string-parsing in the frontend.
 */
export const productCategoryMappings = mysqlTable("product_category_mappings", {
  id: int("id").autoincrement().primaryKey(),
  printifyProductId: varchar("printify_product_id", { length: 64 }).notNull().unique(),
  category: varchar("category", { length: 64 }).notNull(),        // hoodies, tshirts, hats, mugs, etc.
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type ProductCategoryMapping = typeof productCategoryMappings.$inferSelect;
export type InsertProductCategoryMapping = typeof productCategoryMappings.$inferInsert;

/**
 * Emergency contacts directory for San Gabriel Valley
 */
export const emergencyContacts = mysqlTable("emergency_contacts", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  category: mysqlEnum("category", [
    "emergency", // 911, fire, police
    "health", // Clinics, hospitals, urgent care
    "mental_health", // Crisis lines, counseling
    "legal", // Legal aid, tenant rights
    "mutual_aid", // Community support, food banks
    "housing", // Homeless services, shelters
    "domestic_violence", // DV hotlines, shelters
    "senior", // Senior services
    "other" // Miscellaneous
  ]).notNull(),
  phone: varchar("phone", { length: 32 }),
  phoneSecondary: varchar("phone_secondary", { length: 32 }),
  email: varchar("email", { length: 320 }),
  website: varchar("website", { length: 512 }),
  address: text("address"),
  city: varchar("city", { length: 128 }),
  zipCode: varchar("zip_code", { length: 16 }),
  description: text("description"),
  services: text("services"), // Comma-separated list
  languages: text("languages"), // Comma-separated list
  hours: text("hours"), // e.g., "Mon-Fri 9am-5pm" or "24/7"
  is24_7: boolean("is_24_7").default(false).notNull(),
  isFree: boolean("is_free").default(true).notNull(),
  requiresAppointment: boolean("requires_appointment").default(false).notNull(),
  acceptsMediCal: boolean("accepts_medi_cal").default(false).notNull(),
  acceptsMedicare: boolean("accepts_medicare").default(false).notNull(),
  featured: boolean("featured").default(false).notNull(),
  verified: boolean("verified").default(true).notNull(),
  lastVerified: timestamp("last_verified").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type EmergencyContact = typeof emergencyContacts.$inferSelect;
export type InsertEmergencyContact = typeof emergencyContacts.$inferInsert;
