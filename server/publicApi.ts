/**
 * Public REST API for Emergency Contacts Directory
 * 
 * This module provides a read-only REST API that external organizations
 * can use to access and display the San Gabriel Valley emergency contact directory.
 * 
 * Endpoints:
 * - GET /api/public/emergency-contacts - Get all contacts
 * - GET /api/public/emergency-contacts/:id - Get specific contact
 * - GET /api/public/emergency-contacts/category/:category - Get contacts by category
 * - GET /api/public/emergency-contacts/24-7 - Get 24/7 available contacts
 * - GET /api/public/emergency-contacts/featured - Get featured contacts
 */

import { Router, Request, Response } from "express";
import * as db from "./db";

const router = Router();

// Rate limiting configuration (simple in-memory implementation)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 60; // 60 requests per minute

function checkRateLimit(req: Request, res: Response): boolean {
  const clientIp = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  
  let clientData = rateLimitMap.get(clientIp);
  
  if (!clientData || now > clientData.resetTime) {
    // Reset or create new entry
    clientData = { count: 1, resetTime: now + RATE_LIMIT_WINDOW };
    rateLimitMap.set(clientIp, clientData);
    return true;
  }
  
  if (clientData.count >= RATE_LIMIT_MAX_REQUESTS) {
    res.status(429).json({
      error: "Rate limit exceeded",
      message: `Maximum ${RATE_LIMIT_MAX_REQUESTS} requests per minute allowed`,
      retryAfter: Math.ceil((clientData.resetTime - now) / 1000),
    });
    return false;
  }
  
  clientData.count++;
  return true;
}

// Middleware to add CORS headers
router.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  
  next();
});

// Middleware for rate limiting
router.use((req, res, next) => {
  if (!checkRateLimit(req, res)) {
    return;
  }
  next();
});

/**
 * GET /api/public/emergency-contacts
 * Get all emergency contacts
 * 
 * Query parameters:
 * - featured: boolean - Filter for featured contacts only
 * - available24_7: boolean - Filter for 24/7 contacts only
 * 
 * Response: Array of emergency contact objects
 */
router.get("/emergency-contacts", async (req: Request, res: Response) => {
  try {
    let contacts = await db.getAllEmergencyContacts();
    
    // Apply filters if provided
    if (req.query.featured === "true") {
      contacts = contacts.filter(c => c.featured);
    }
    
    if (req.query.available24_7 === "true") {
      contacts = contacts.filter(c => c.is24_7);
    }
    
    res.json({
      success: true,
      count: contacts.length,
      data: contacts,
    });
  } catch (error) {
    console.error("[Public API] Error fetching emergency contacts:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: "Failed to fetch emergency contacts",
    });
  }
});

/**
 * GET /api/public/emergency-contacts/:id
 * Get a specific emergency contact by ID
 * 
 * Parameters:
 * - id: number - Contact ID
 * 
 * Response: Single emergency contact object
 */
router.get("/emergency-contacts/:id", async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid ID",
        message: "Contact ID must be a number",
      });
    }
    
    const contacts = await db.getAllEmergencyContacts();
    const contact = contacts.find(c => c.id === id);
    
    if (!contact) {
      return res.status(404).json({
        success: false,
        error: "Not found",
        message: `Contact with ID ${id} not found`,
      });
    }
    
    res.json({
      success: true,
      data: contact,
    });
  } catch (error) {
    console.error("[Public API] Error fetching emergency contact:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: "Failed to fetch emergency contact",
    });
  }
});

/**
 * GET /api/public/emergency-contacts/category/:category
 * Get emergency contacts by category
 * 
 * Parameters:
 * - category: string - Category name (emergency, health, legal, mental_health, mutual_aid, crisis_support, housing, food, other)
 * 
 * Response: Array of emergency contact objects
 */
router.get("/emergency-contacts/category/:category", async (req: Request, res: Response) => {
  try {
    const category = req.params.category;
    const contacts = await db.getEmergencyContactsByCategory(category);
    
    res.json({
      success: true,
      category,
      count: contacts.length,
      data: contacts,
    });
  } catch (error) {
    console.error("[Public API] Error fetching contacts by category:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: "Failed to fetch contacts by category",
    });
  }
});

/**
 * GET /api/public/emergency-contacts/24-7
 * Get all 24/7 available emergency contacts
 * 
 * Response: Array of emergency contact objects
 */
router.get("/emergency-contacts/24-7", async (req: Request, res: Response) => {
  try {
    const contacts = await db.get24_7EmergencyContacts();
    
    res.json({
      success: true,
      count: contacts.length,
      data: contacts,
    });
  } catch (error) {
    console.error("[Public API] Error fetching 24/7 contacts:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: "Failed to fetch 24/7 contacts",
    });
  }
});

/**
 * GET /api/public/emergency-contacts/featured
 * Get all featured emergency contacts
 * 
 * Response: Array of emergency contact objects
 */
router.get("/emergency-contacts/featured", async (req: Request, res: Response) => {
  try {
    const contacts = await db.getAllEmergencyContacts();
    const featuredContacts = contacts.filter(c => c.featured);
    
    res.json({
      success: true,
      count: featuredContacts.length,
      data: featuredContacts,
    });
  } catch (error) {
    console.error("[Public API] Error fetching featured contacts:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error",
      message: "Failed to fetch featured contacts",
    });
  }
});

/**
 * GET /api/public/emergency-contacts/docs
 * API documentation endpoint
 */
router.get("/emergency-contacts/docs", (req: Request, res: Response) => {
  const baseUrl = `${req.protocol}://${req.get("host")}`;
  
  res.json({
    name: "San Gabriel Valley Emergency Contacts API",
    version: "1.0.0",
    description: "Public read-only API for accessing the San Gabriel Valley emergency contact directory",
    baseUrl: `${baseUrl}/api/public`,
    rateLimit: {
      requests: RATE_LIMIT_MAX_REQUESTS,
      window: `${RATE_LIMIT_WINDOW / 1000} seconds`,
    },
    endpoints: [
      {
        method: "GET",
        path: "/emergency-contacts",
        description: "Get all emergency contacts",
        queryParameters: {
          featured: "boolean - Filter for featured contacts only",
          available24_7: "boolean - Filter for 24/7 contacts only",
        },
        example: `${baseUrl}/api/public/emergency-contacts?featured=true`,
      },
      {
        method: "GET",
        path: "/emergency-contacts/:id",
        description: "Get a specific emergency contact by ID",
        parameters: {
          id: "number - Contact ID",
        },
        example: `${baseUrl}/api/public/emergency-contacts/1`,
      },
      {
        method: "GET",
        path: "/emergency-contacts/category/:category",
        description: "Get emergency contacts by category",
        parameters: {
          category: "string - Category name (emergency, health, legal, mental_health, mutual_aid, crisis_support, housing, food, other)",
        },
        example: `${baseUrl}/api/public/emergency-contacts/category/health`,
      },
      {
        method: "GET",
        path: "/emergency-contacts/24-7",
        description: "Get all 24/7 available emergency contacts",
        example: `${baseUrl}/api/public/emergency-contacts/24-7`,
      },
      {
        method: "GET",
        path: "/emergency-contacts/featured",
        description: "Get all featured emergency contacts",
        example: `${baseUrl}/api/public/emergency-contacts/featured`,
      },
      {
        method: "GET",
        path: "/emergency-contacts/docs",
        description: "API documentation (this endpoint)",
        example: `${baseUrl}/api/public/emergency-contacts/docs`,
      },
    ],
    categories: [
      "emergency",
      "health",
      "legal",
      "mental_health",
      "mutual_aid",
      "crisis_support",
      "housing",
      "food",
      "other",
    ],
    responseFormat: {
      success: "boolean - Whether the request was successful",
      data: "object | array - The requested data",
      count: "number - Number of items returned (for list endpoints)",
      error: "string - Error type (only on failure)",
      message: "string - Error message (only on failure)",
    },
    cors: {
      enabled: true,
      allowedOrigins: "*",
      allowedMethods: ["GET", "OPTIONS"],
    },
  });
});

export default router;
