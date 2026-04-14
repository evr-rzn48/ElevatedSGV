import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, adminProcedure, router } from "./_core/trpc";
import {
  getAllProducts,
  getProducts as getPrintifyProducts,
  getProduct as getPrintifyProduct,
  getShops,
  testConnection as testPrintifyConnection,
} from "./printify";
import { ENV } from "./_core/env";
import * as db from "./db";
import * as webflow from "./webflow";
import { getWebhookLog } from "./webhookHandler";
import Stripe from "stripe";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Printify Product Routes
  printify: router({
    // Get all shops
    shops: publicProcedure.query(async () => {
      return getShops();
    }),

    // Get products from a specific shop
    products: publicProcedure
      .input(
        z.object({
          shopId: z.number().optional(),
          page: z.number().optional().default(1),
          limit: z.number().optional().default(12),
        })
      )
      .query(async ({ input }) => {
        const shopId =
          input.shopId ||
          parseInt(ENV.printifyShopIdWooCommerce || "0", 10);
        if (!shopId) {
          throw new Error("Shop ID not configured");
        }
        const result = await getPrintifyProducts(shopId, {
          page: input.page,
          limit: input.limit,
        });
        
        // Filter for visible products with enabled variants
        const visibleProducts = result.products.filter(product => {
          if (!product.visible) return false;
          const hasEnabledVariants = product.variants.some(v => v.is_enabled);
          return hasEnabledVariants;
        });
        
        return {
          ...result,
          products: visibleProducts,
          total: visibleProducts.length,
        };
      }),

    // Get all products from all shops (uses cache with API fallback)
    allProducts: publicProcedure
      .input(
        z
          .object({
            page: z.number().optional().default(1),
            limit: z.number().optional().default(12),
            useCache: z.boolean().optional().default(true),
          })
          .optional()
      )
      .query(async ({ input }) => {
        const { useCache = true, ...params } = input || {};
        
        // Try cache first if enabled
        if (useCache) {
          const { getCachedProducts } = await import("./printifySync");
          const cachedProducts = await getCachedProducts();
          
          if (cachedProducts.length > 0) {
            console.log(`[Products] Serving ${cachedProducts.length} products from cache`);
            return cachedProducts;
          }
          
          console.log("[Products] Cache empty, falling back to Printify API");
        }
        
        // Fallback to live API
        return getAllProducts(params);
      }),

    // Get a single product by Printify ID (cache-first with live API fallback)
    getProductById: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input }) => {
        // Try cache first
        const { getCachedProductById } = await import("./printifySync");
        const cached = await getCachedProductById(input.id);
        if (cached) {
          console.log(`[Products] Serving product ${input.id} from cache`);
          return cached;
        }

        // Fallback to live Printify API — try Etsy shop first (primary), then WooCommerce
        console.log(`[Products] Product ${input.id} not in cache, fetching from Printify API`);
        const etsyShopId = parseInt(ENV.printifyShopIdEtsy || "0", 10);
        const wooShopId = parseInt(ENV.printifyShopIdWooCommerce || "0", 10);
        const primaryShopId = etsyShopId || wooShopId;
        if (!primaryShopId) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Shop ID not configured" });
        }
        try {
          return await getPrintifyProduct(primaryShopId, input.id);
        } catch (err) {
          // Try WooCommerce shop as fallback if Etsy was primary
          if (etsyShopId && wooShopId && wooShopId !== etsyShopId) {
            try {
              return await getPrintifyProduct(wooShopId, input.id);
            } catch {
              // both failed
            }
          }
          throw new TRPCError({ code: "NOT_FOUND", message: "Product not found" });
        }
      }),
    // Test Printify connection
    testConnection: publicProcedure.query(async () => {
      return testPrintifyConnection();
    }),

    // Sync products to cache
    syncProducts: protectedProcedure.mutation(async ({ ctx }) => {
      // Only admins can trigger sync
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
      }
      const { syncPrintifyProducts } = await import("./printifySync");
      return syncPrintifyProducts();
    }),

    // Get cached products
    cachedProducts: publicProcedure.query(async () => {
      const { getCachedProducts } = await import("./printifySync");
      return getCachedProducts();
    }),

    // Get last sync status
    syncStatus: publicProcedure.query(async () => {
      const { getLastSyncStatus } = await import("./printifySync");
      return getLastSyncStatus();
    }),
    // Get sync history (last 10 records)
    syncHistory: publicProcedure.query(async () => {
      const { getSyncHistory } = await import("./printifySync");
      return getSyncHistory(10);
    }),
  }),

  // Blog routes
  blog: router({
    list: publicProcedure.query(async () => {
      return await db.getAllBlogPosts();
    }),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getBlogPostBySlug(input.slug);
      }),
  }),

  // Newsletter subscription
  newsletter: router({
    subscribe: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          name: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        // Check if already subscribed
        const existing = await db.getSubscriberByEmail(input.email);
        if (existing) {
          if (existing.status === "unsubscribed") {
            return { success: false, message: "You previously unsubscribed. Please contact support to resubscribe." };
          }
          return { success: false, message: "You're already subscribed to our newsletter!" };
        }

        await db.addSubscriber({
          email: input.email,
          name: input.name,
        });

        return { success: true, message: "Successfully subscribed to the newsletter!" };
      }),
  }),

  // Order routes
  orders: router({
    // Create Stripe checkout session
    createCheckoutSession: publicProcedure
      .input(
        z.object({
          customerEmail: z.string().email(),
          customerName: z.string(),
          shippingAddress: z.object({
            line1: z.string(),
            line2: z.string().optional(),
            city: z.string(),
            state: z.string(),
            postal_code: z.string(),
            country: z.string(),
          }),
          items: z.array(
            z.object({
              productId: z.string(),
              title: z.string(),
              quantity: z.number(),
              price: z.number(), // in cents
              image: z.string().optional(),
              variantId: z.number().optional(),
              variantTitle: z.string().optional(),
            })
          ),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const stripe = new Stripe(ENV.stripeSecretKey, { apiVersion: "2026-01-28.clover" });
        
        // Calculate totals
        const subtotal = input.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const shipping = 0; // Free shipping
        const tax = Math.round(subtotal * 0.08); // 8% tax estimate
        const total = subtotal + shipping + tax;

        // Generate order number
        const orderNumber = `VST48-${Date.now().toString().slice(-6)}`;

        // Create line items for Stripe
        const lineItems = input.items.map((item) => ({
          price_data: {
            currency: "usd",
            product_data: {
              name: item.title,
              description: item.variantTitle || undefined,
              images: item.image ? [item.image] : undefined,
            },
            unit_amount: item.price,
          },
          quantity: item.quantity,
        }));

        // Add tax as a line item if applicable
        if (tax > 0) {
          lineItems.push({
            price_data: {
              currency: "usd",
              product_data: {
                name: "Tax (estimated)",
                description: undefined,
                images: undefined,
              },
              unit_amount: tax,
            },
            quantity: 1,
          });
        }

        // Create pending order in database
        await db.createOrder({
          orderNumber,
          customerEmail: input.customerEmail,
          customerName: input.customerName,
          shippingAddress1: input.shippingAddress.line1,
          shippingAddress2: input.shippingAddress.line2,
          shippingCity: input.shippingAddress.city,
          shippingState: input.shippingAddress.state,
          shippingZip: input.shippingAddress.postal_code,
          shippingCountry: input.shippingAddress.country,
          items: JSON.stringify(input.items),
          subtotal,
          shipping,
          tax,
          total,
          paymentStatus: "pending",
        });

        // Create Stripe checkout session
        const origin = ctx.req.headers.origin || "http://localhost:3000";
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items: lineItems,
          mode: "payment",
          success_url: `${origin}/order-confirmation?orderNumber=${orderNumber}&session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${origin}/checkout`,
          customer_email: input.customerEmail,
          client_reference_id: orderNumber,
          metadata: {
            orderNumber,
            customerName: input.customerName,
            customerEmail: input.customerEmail,
          },
          shipping_address_collection: {
            allowed_countries: ["US", "CA"],
          },
          allow_promotion_codes: true,
        });

        // Update order with Stripe session ID
        await db.updateOrderStripeSession(orderNumber, session.id);

        if (!session.url) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create checkout session URL" });
        }

        return { 
          success: true, 
          checkoutUrl: session.url,
          orderNumber,
        };
      }),

    // Get all orders (admin only)
    getAll: protectedProcedure
      .input(
        z.object({
          page: z.number().default(1),
          limit: z.number().default(20),
          paymentStatus: z.enum(["all", "pending", "paid", "failed", "refunded"]).optional(),
          status: z.enum(["all", "pending", "processing", "shipped", "delivered", "cancelled"]).optional(),
        })
      )
      .query(async ({ input, ctx }) => {
        // Check if user is admin
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }

        const orders = await db.getAllOrders({
          page: input.page,
          limit: input.limit,
          paymentStatus: input.paymentStatus === "all" ? undefined : input.paymentStatus,
          status: input.status === "all" ? undefined : input.status,
        });

        return orders;
      }),

    // Get single order by ID (admin only)
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        // Check if user is admin
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }

        const order = await db.getOrderById(input.id);
        if (!order) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
        }

        return order;
      }),

    // Update order status (admin only)
    updateStatus: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["pending", "processing", "shipped", "delivered", "cancelled"]),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Check if user is admin
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }

        await db.updateOrderStatus(input.id, input.status);
        return { success: true };
      }),

    // Get customer's own orders
    myOrders: protectedProcedure
      .input(
        z.object({
          page: z.number().default(1),
          limit: z.number().default(10),
        })
      )
      .query(async ({ input, ctx }) => {
        if (!ctx.user.email) {
          throw new TRPCError({ code: "UNAUTHORIZED", message: "Email required" });
        }

        const orders = await db.getOrdersByCustomerEmail(ctx.user.email, {
          page: input.page,
          limit: input.limit,
        });

        return orders;
      }),

    // Submit order to Printify for fulfillment (admin only)
    submitToPrintify: protectedProcedure
      .input(z.object({ orderId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        // Check if user is admin
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }

        // Get order details
        const order = await db.getOrderById(input.orderId);
        if (!order) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
        }

        // Check if order is paid
        if (order.paymentStatus !== "paid") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Order must be paid before submitting to Printify" });
        }

        // Check if already submitted
        if (order.printifyOrderId) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Order already submitted to Printify" });
        }

        // Parse order items
        const items = JSON.parse(order.items);
        
        // Submit to Printify
        const { submitOrderToPrintify } = await import("./printifyFulfillment");
        const printifyOrder = await submitOrderToPrintify({
          orderId: order.orderNumber,
          items: items.map((item: any) => ({
            printifyProductId: item.productId,
            printifyVariantId: item.variantId || 0,
            quantity: item.quantity,
          })),
          shipping: {
            firstName: order.customerName.split(" ")[0] || "",
            lastName: order.customerName.split(" ").slice(1).join(" ") || "",
            email: order.customerEmail,
            phone: "", // Phone not stored in current schema
            address1: order.shippingAddress1,
            address2: order.shippingAddress2 || undefined,
            city: order.shippingCity,
            state: order.shippingState,
            zip: order.shippingZip,
            country: order.shippingCountry,
          },
        });

        // Update order with Printify order ID
        await db.updateOrderPrintifyId(input.orderId, printifyOrder.id);

        // Update order status to processing
        await db.updateOrderStatus(input.orderId, "processing");

        return { success: true, printifyOrderId: printifyOrder.id };
      }),

    // Retry Printify submission for orders that failed automatic submission
    retryPrintifySubmission: protectedProcedure
      .input(z.object({ orderId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        // Admin only
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
        }

        const order = await db.getOrderById(input.orderId);
        if (!order) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
        }

        if (order.paymentStatus !== "paid") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Only paid orders can be submitted to Printify",
          });
        }

        // Allow retry only when the previous attempt failed or was skipped.
        // If already successfully submitted, block to prevent duplicate fulfillment.
        const submissionStatus = (order as any).printifySubmissionStatus;
        if (order.printifyOrderId && submissionStatus === "submitted") {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `Order already submitted to Printify (ID: ${order.printifyOrderId})`,
          });
        }

        // Parse cart items and filter to Printify-compatible line items
        const cartItems: any[] = JSON.parse(order.items);
        const lineItems = cartItems
          .filter((item: any) => item.productId && item.variantId)
          .map((item: any) => ({
            productId: String(item.productId),
            variantId: Number(item.variantId),
            quantity: Number(item.quantity) || 1,
          }));

        if (lineItems.length === 0) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "No Printify-compatible items found in this order",
          });
        }

        const { submitOrderToPrintify } = await import("./printify");
        const result = await submitOrderToPrintify({
          orderNumber: order.orderNumber,
          customerName: order.customerName,
          customerEmail: order.customerEmail,
          shippingAddress: {
            address1: order.shippingAddress1,
            address2: order.shippingAddress2,
            city: order.shippingCity,
            state: order.shippingState,
            zip: order.shippingZip,
            country: order.shippingCountry,
          },
          items: lineItems,
        });

        // Persist result back to the database
        await db.updateOrderPrintifySubmission(order.orderNumber, {
          status: result.success ? "submitted" : "failed",
          printifyOrderId: result.printifyOrderId,
          error: result.error,
        });

        if (!result.success) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: result.error || "Printify submission failed",
          });
        }

        console.log(
          `[Admin] Retry submission succeeded for order ${order.orderNumber} → Printify ID: ${result.printifyOrderId}`
        );

        return { success: true, printifyOrderId: result.printifyOrderId };
      }),

    // Get single order details for customer
    myOrderById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const order = await db.getOrderById(input.id);
        
        if (!order) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Order not found" });
        }

        // Verify the order belongs to the customer
        if (order.customerEmail !== ctx.user.email) {
          throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
        }

        return order;
      }),
  }),

  // Contact form
  contact: router({
    submit: publicProcedure
      .input(
        z.object({
          name: z.string().min(1),
          email: z.string().email(),
          subject: z.string().optional(),
          message: z.string().min(1),
        })
      )
      .mutation(async ({ input }) => {
        // Save to database
        await db.createContactMessage({
          name: input.name,
          email: input.email,
          subject: input.subject,
          message: input.message,
        });

        // Send notification to owner
        const { notifyOwner } = await import("./_core/notification");
        const notificationTitle = `New Contact Form Submission from ${input.name}`;
        const notificationContent = `
Name: ${input.name}
Email: ${input.email}
${input.subject ? `Subject: ${input.subject}\n` : ""}Message:
${input.message}

Reply to: ${input.email}
`;
        
        await notifyOwner({
          title: notificationTitle,
          content: notificationContent,
        });

        return { success: true, message: "Thank you! Your message has been received." };
      }),
  }),

  // Webflow CMS routes
  webflow: router({
    // Get all blog posts from Webflow CMS
    blogPosts: publicProcedure.query(() => {
      return webflow.getBlogPosts();
    }),

    // Get a single blog post by slug
    blogPostBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(({ input }) => {
        return webflow.getBlogPostBySlug(input.slug);
      }),

    // Get featured blog posts
    featuredBlogPosts: publicProcedure.query(() => {
      return webflow.getFeaturedBlogPosts();
    }),

    // Get all portfolio items from Webflow CMS
    portfolioItems: publicProcedure.query(() => {
      return webflow.getPortfolioItems();
    }),

    // Get portfolio items by category
    portfolioByCategory: publicProcedure
      .input(z.object({ category: z.string() }))
      .query(({ input }) => {
        return webflow.getPortfolioByCategory(input.category);
      }),

    // Get all resources from Webflow CMS
    resources: publicProcedure.query(() => {
      return webflow.getResources();
    }),

    // Get resources by category
    resourcesByCategory: publicProcedure
      .input(z.object({ category: z.string() }))
      .query(({ input }) => {
        return webflow.getResourcesByCategory(input.category);
      }),

    // Get featured resources
    featuredResources: publicProcedure.query(() => {
      return webflow.getFeaturedResources();
    }),

    // Get CMS stats (total items, collection counts, cache status)
    stats: publicProcedure.query(() => {
      return webflow.getCMSStats();
    }),

    // Get recent webhook events
    webhookLog: publicProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(({ input }) => {
        return getWebhookLog(input?.limit);
      }),

    // Trigger manual sync
    syncCollection: publicProcedure
      .input(z.object({ collection: z.enum(["blogPosts", "portfolio", "resources", "all"]) }))
      .mutation(async ({ input }) => {
        if (input.collection === "all") {
          const success = await webflow.syncAllCollections();
          return { success, collection: "all" };
        } else {
          const success = await webflow.syncCollection(input.collection);
          return { success, collection: input.collection };
        }
      }),
  }),

  // Emergency contacts directory
  emergencyContacts: router({ 
    getAll: publicProcedure.query(async () => {
      return await db.getAllEmergencyContacts();
    }),

    getByCategory: publicProcedure
      .input(z.object({ category: z.string() }))
      .query(async ({ input }) => {
        return await db.getEmergencyContactsByCategory(input.category);
      }),

    get24_7: publicProcedure.query(async () => {
      return await db.get24_7EmergencyContacts();
    }),
  }),

  // Admin routes
  admin: router({
    emergencyContacts: router({
      // Get all contacts (admin view, no filtering)
      getAll: adminProcedure.query(async () => {
        return await db.getAllEmergencyContacts();
      }),

      // Create new emergency contact
      create: adminProcedure
        .input(z.object({
          name: z.string().min(1),
          category: z.string().min(1),
          phone: z.string().min(1),
          email: z.string().email().optional().nullable(),
          website: z.string().url().optional().nullable(),
          address: z.string().optional().nullable(),
          city: z.string().min(1),
          zipCode: z.string().optional().nullable(),
          servicesOffered: z.string().optional().nullable(),
          languages: z.string().optional().nullable(),
          hours: z.string().optional().nullable(),
          available24_7: z.boolean().default(false),
          acceptsInsurance: z.boolean().default(false),
          insuranceTypes: z.string().optional().nullable(),
          wheelchairAccessible: z.boolean().default(false),
          featured: z.boolean().default(false),
          notes: z.string().optional().nullable(),
        }))
        .mutation(async ({ input }) => {
          return await db.createEmergencyContact(input);
        }),

      // Update existing emergency contact
      update: adminProcedure
        .input(z.object({
          id: z.number(),
          name: z.string().min(1),
          category: z.string().min(1),
          phone: z.string().min(1),
          email: z.string().email().optional().nullable(),
          website: z.string().url().optional().nullable(),
          address: z.string().optional().nullable(),
          city: z.string().min(1),
          zipCode: z.string().optional().nullable(),
          servicesOffered: z.string().optional().nullable(),
          languages: z.string().optional().nullable(),
          hours: z.string().optional().nullable(),
          available24_7: z.boolean().default(false),
          acceptsInsurance: z.boolean().default(false),
          insuranceTypes: z.string().optional().nullable(),
          wheelchairAccessible: z.boolean().default(false),
          featured: z.boolean().default(false),
          notes: z.string().optional().nullable(),
        }))
        .mutation(async ({ input }) => {
          return await db.updateEmergencyContact(input.id, input);
        }),

      // Delete emergency contact
      delete: adminProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          return await db.deleteEmergencyContact(input.id);
        }),
    }),
  }),

  // Mindfulness practice routes
  mindfulness: router({
    // Get today's prompt for a user's journey day
    getDailyPrompt: publicProcedure
      .input(z.object({ day: z.number().min(1).max(84) }))
      .query(async ({ input }) => {
        const prompts = await db.getPromptByDay(input.day);
        return prompts;
      }),

    // Get all prompts for a specific phase
    getPhasePrompts: publicProcedure
      .input(z.object({ phase: z.number().min(1).max(3) }))
      .query(async ({ input }) => {
        return await db.getPromptsByPhase(input.phase);
      }),

    // Get prompts by type
    getPromptsByType: publicProcedure
      .input(z.object({ type: z.enum(["context_dependent", "creative_activity", "dynamic_journal", "emotional_checkin"]) }))
      .query(async ({ input }) => {
        return await db.getPromptsByType(input.type);
      }),

     // Get all prompts
    getAllPrompts: publicProcedure.query(async () => {
      return await db.getAllPrompts();
    }),
  }),

  // ─── Media Library ───────────────────────────────────────────────────────
  // Powers the MediaLibraryInsert component — randomly surfaces art, poetry,
  // and audio throughout the site to weave the inner narrative IP into every page.
  media: router({
    // Public: get N randomly-weighted assets, optionally filtered by type/collection
    random: publicProcedure
      .input(
        z.object({
          count: z.number().min(1).max(12).default(3),
          type: z.enum(["image", "poem", "audio", "video"]).optional(),
          collection: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        const assets = await db.getRandomMediaAssets({
          count: input.count,
          type: input.type,
          collection: input.collection,
        });
        return { assets };
      }),

    // Public: list published digital products (for Shop page Digital Products section)
    digitalProducts: publicProcedure.query(async () => {
      return db.getPublishedDigitalProducts();
    }),

    // Public: get featured items (editorial section)
    featured: publicProcedure.query(async () => {
      return db.getActiveFeaturedItems();
    }),

    // Public: get product category mappings (used by Shop filter tabs)
    categoryMappings: publicProcedure.query(async () => {
      return db.getProductCategoryMappings();
    }),

    // Admin: list all media assets with pagination
    list: adminProcedure
      .input(
        z.object({
          page: z.number().default(1),
          limit: z.number().default(20),
          type: z.enum(["image", "poem", "audio", "video"]).optional(),
        })
      )
      .query(async ({ input }) => {
        return db.getAllMediaAssets(input);
      }),

    // Admin: create a new media asset
    create: adminProcedure
      .input(
        z.object({
          type: z.enum(["image", "poem", "audio", "video"]),
          title: z.string().min(1),
          description: z.string().optional(),
          fileUrl: z.string().url(),
          thumbnailUrl: z.string().url().optional(),
          tags: z.string().optional(),
          collection: z.string().optional(),
          displayWeight: z.number().min(1).max(10).default(1),
        })
      )
      .mutation(async ({ input }) => {
        await db.createMediaAsset(input);
        return { success: true };
      }),

    // Admin: update asset (boost/suppress display weight, toggle published)
    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          displayWeight: z.number().min(1).max(10).optional(),
          isPublished: z.boolean().optional(),
          collection: z.string().optional(),
          tags: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateMediaAsset(id, data);
        return { success: true };
      }),

    // Admin: delete asset
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteMediaAsset(input.id);
        return { success: true };
      }),

    // Admin: upsert product category mapping
    setProductCategory: adminProcedure
      .input(z.object({ printifyProductId: z.string(), category: z.string() }))
      .mutation(async ({ input }) => {
        await db.upsertProductCategoryMapping(input.printifyProductId, input.category);
        return { success: true };
      }),

    // Admin: create digital product
    createDigitalProduct: adminProcedure
      .input(
        z.object({
          title: z.string().min(1),
          slug: z.string().min(1),
          description: z.string().optional(),
          coverImageUrl: z.string().url().optional(),
          fileUrl: z.string().url(),
          price: z.number().min(0),
          type: z.enum(["ebook", "pdf", "audio", "bundle", "course"]),
          stripePriceId: z.string().optional(),
          isPublished: z.boolean().default(false),
        })
      )
      .mutation(async ({ input }) => {
        await db.createDigitalProduct(input);
        return { success: true };
      }),

    // Admin: toggle digital product published state
    publishDigitalProduct: adminProcedure
      .input(z.object({ id: z.number(), isPublished: z.boolean() }))
      .mutation(async ({ input }) => {
        await db.updateDigitalProduct(input.id, { isPublished: input.isPublished });
        return { success: true };
      }),
  }),

  // Community Resource Submissions
  resourceSubmissions: router({
    // Public: submit a new resource suggestion
    submit: publicProcedure
      .input(
        z.object({
          title: z.string().min(2).max(255),
          url: z.string().url("Please enter a valid URL"),
          description: z.string().max(1000).optional(),
          category: z.string().min(1).max(64),
          submitterName: z.string().max(255).optional(),
          submitterEmail: z.string().email().optional().or(z.literal("")),
        })
      )
      .mutation(async ({ input }) => {
        await db.insertResourceSubmission({
          title: input.title,
          url: input.url,
          description: input.description ?? null,
          category: input.category,
          submitterName: input.submitterName ?? null,
          submitterEmail: input.submitterEmail || null,
        });

        // Notify the owner of the new submission
        const { notifyOwner } = await import("./_core/notification");
        await notifyOwner({
          title: "New Resource Suggestion",
          content: `"${input.title}" was submitted for the ${input.category} category.${input.submitterName ? ` From: ${input.submitterName}` : ""} URL: ${input.url}`,
        }).catch(() => {/* non-blocking */});

        return { success: true };
      }),

    // Admin: list all submissions with optional status filter
    list: adminProcedure
      .input(
        z.object({
          status: z.enum(["pending", "approved", "rejected"]).optional(),
          page: z.number().min(1).default(1),
          limit: z.number().min(1).max(100).default(20),
        }).optional()
      )
      .query(async ({ input }) => {
        return await db.getResourceSubmissions(input ?? {});
      }),

    // Admin: approve or reject a submission
    updateStatus: adminProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["approved", "rejected"]),
          adminNotes: z.string().max(1000).optional(),
        })
      )
      .mutation(async ({ input }) => {
        await db.updateResourceSubmissionStatus(input.id, input.status, input.adminNotes);
        return { success: true };
      }),
  }),
});
export type AppRouter = typeof appRouter;
