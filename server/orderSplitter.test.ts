import { describe, it, expect } from "vitest";

// Replicate the order splitting logic for server-side testing
// This mirrors the client-side logic in client/src/lib/orderSplitter.ts

type FulfillmentProvider = "printify" | "slant3d" | "self";

interface CartItem {
  productId: string;
  variantId?: number;
  title: string;
  price: number;
  quantity: number;
  image: string;
  variantTitle?: string;
}

interface ShipmentGroup {
  provider: FulfillmentProvider;
  label: string;
  items: CartItem[];
  subtotal: number;
  itemCount: number;
}

function detectProvider(item: CartItem): FulfillmentProvider {
  const title = (item.title || "").toLowerCase();
  const variant = (item.variantTitle || "").toLowerCase();
  const combined = `${title} ${variant}`;

  if (
    combined.includes("3d print") ||
    combined.includes("slant") ||
    combined.includes("portals") ||
    combined.includes("3d-print") ||
    combined.includes("filament") ||
    combined.includes("pla ")
  ) {
    return "slant3d";
  }

  if (
    combined.includes("handmade") ||
    combined.includes("in-house") ||
    combined.includes("laser cut") ||
    combined.includes("dtf") ||
    combined.includes("custom order") ||
    combined.includes("studio made")
  ) {
    return "self";
  }

  return "printify";
}

function splitOrderByProvider(items: CartItem[]): ShipmentGroup[] {
  const groups = new Map<FulfillmentProvider, CartItem[]>();

  for (const item of items) {
    const provider = detectProvider(item);
    if (!groups.has(provider)) {
      groups.set(provider, []);
    }
    groups.get(provider)!.push(item);
  }

  const shipmentGroups: ShipmentGroup[] = [];
  const providers: FulfillmentProvider[] = Array.from(groups.keys());

  for (const provider of providers) {
    const groupItems = groups.get(provider)!;
    const subtotal = groupItems.reduce(
      (sum: number, item: CartItem) => sum + item.price * item.quantity,
      0
    );
    const itemCount = groupItems.reduce(
      (sum: number, item: CartItem) => sum + item.quantity,
      0
    );

    shipmentGroups.push({
      provider,
      label: provider,
      items: groupItems,
      subtotal,
      itemCount,
    });
  }

  shipmentGroups.sort((a, b) => b.itemCount - a.itemCount);
  return shipmentGroups;
}

function isMixedProviderCart(items: CartItem[]): boolean {
  const providers = new Set(items.map(detectProvider));
  return providers.size > 1;
}

// Test data factory
function makeItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    productId: "1",
    title: "Test Product",
    price: 2999,
    quantity: 1,
    image: "/test.jpg",
    ...overrides,
  };
}

describe("Order Splitting - Provider Detection", () => {
  it("should default to printify for standard apparel", () => {
    const item = makeItem({ title: "Elevate Liminal Cloud Zip Hoodie" });
    expect(detectProvider(item)).toBe("printify");
  });

  it("should default to printify for products with no special keywords", () => {
    const item = makeItem({ title: "Basic T-Shirt" });
    expect(detectProvider(item)).toBe("printify");
  });

  it("should detect slant3d from title with '3d print'", () => {
    const item = makeItem({ title: "3D Print Custom Phone Stand" });
    expect(detectProvider(item)).toBe("slant3d");
  });

  it("should detect slant3d from title with 'slant'", () => {
    const item = makeItem({ title: "Slant Geometric Planter" });
    expect(detectProvider(item)).toBe("slant3d");
  });

  it("should detect slant3d from title with 'portals'", () => {
    const item = makeItem({ title: "Portals Meditation Figurine" });
    expect(detectProvider(item)).toBe("slant3d");
  });

  it("should detect slant3d from variant title", () => {
    const item = makeItem({
      title: "Custom Vase",
      variantTitle: "3D Print - White PLA",
    });
    expect(detectProvider(item)).toBe("slant3d");
  });

  it("should detect slant3d from filament keyword", () => {
    const item = makeItem({ title: "Filament Art Sculpture" });
    expect(detectProvider(item)).toBe("slant3d");
  });

  it("should detect self from 'handmade' keyword", () => {
    const item = makeItem({ title: "Handmade Artisan Bracelet" });
    expect(detectProvider(item)).toBe("self");
  });

  it("should detect self from 'laser cut' keyword", () => {
    const item = makeItem({ title: "Laser Cut Wood Coaster Set" });
    expect(detectProvider(item)).toBe("self");
  });

  it("should detect self from 'dtf' keyword", () => {
    const item = makeItem({ title: "DTF Premium Transfer Tee" });
    expect(detectProvider(item)).toBe("self");
  });

  it("should detect self from 'custom order' keyword", () => {
    const item = makeItem({ title: "Custom Order Meditation Mat" });
    expect(detectProvider(item)).toBe("self");
  });

  it("should detect self from 'studio made' keyword", () => {
    const item = makeItem({ title: "Studio Made Incense Holder" });
    expect(detectProvider(item)).toBe("self");
  });

  it("should be case-insensitive", () => {
    const item = makeItem({ title: "3D PRINT Custom Stand" });
    expect(detectProvider(item)).toBe("slant3d");
  });

  it("should prioritize slant3d over self when both keywords present", () => {
    const item = makeItem({ title: "3D Print Handmade Hybrid" });
    expect(detectProvider(item)).toBe("slant3d");
  });
});

describe("Order Splitting - Group Logic", () => {
  it("should return empty array for empty cart", () => {
    const groups = splitOrderByProvider([]);
    expect(groups).toHaveLength(0);
  });

  it("should create single group for single-provider cart", () => {
    const items = [
      makeItem({ productId: "1", title: "Hoodie", quantity: 2 }),
      makeItem({ productId: "2", title: "T-Shirt", quantity: 1 }),
    ];
    const groups = splitOrderByProvider(items);
    expect(groups).toHaveLength(1);
    expect(groups[0].provider).toBe("printify");
    expect(groups[0].items).toHaveLength(2);
    expect(groups[0].itemCount).toBe(3);
  });

  it("should split into two groups for mixed Printify + Slant 3D cart", () => {
    const items = [
      makeItem({ productId: "1", title: "Elevate Hoodie", price: 4848 }),
      makeItem({
        productId: "2",
        title: "3D Print Phone Stand",
        price: 1999,
      }),
    ];
    const groups = splitOrderByProvider(items);
    expect(groups).toHaveLength(2);

    const printifyGroup = groups.find((g) => g.provider === "printify");
    const slantGroup = groups.find((g) => g.provider === "slant3d");

    expect(printifyGroup).toBeDefined();
    expect(slantGroup).toBeDefined();
    expect(printifyGroup!.items).toHaveLength(1);
    expect(slantGroup!.items).toHaveLength(1);
  });

  it("should split into three groups for all-provider cart", () => {
    const items = [
      makeItem({ productId: "1", title: "Elevate Hoodie" }),
      makeItem({ productId: "2", title: "3D Print Vase" }),
      makeItem({ productId: "3", title: "Handmade Bracelet" }),
    ];
    const groups = splitOrderByProvider(items);
    expect(groups).toHaveLength(3);

    const providers = groups.map((g) => g.provider).sort();
    expect(providers).toEqual(["printify", "self", "slant3d"]);
  });

  it("should calculate correct subtotals per group", () => {
    const items = [
      makeItem({
        productId: "1",
        title: "Hoodie",
        price: 4848,
        quantity: 2,
      }),
      makeItem({
        productId: "2",
        title: "T-Shirt",
        price: 3248,
        quantity: 1,
      }),
      makeItem({
        productId: "3",
        title: "3D Print Stand",
        price: 1999,
        quantity: 3,
      }),
    ];
    const groups = splitOrderByProvider(items);

    const printifyGroup = groups.find((g) => g.provider === "printify")!;
    const slantGroup = groups.find((g) => g.provider === "slant3d")!;

    expect(printifyGroup.subtotal).toBe(4848 * 2 + 3248 * 1); // 12944
    expect(slantGroup.subtotal).toBe(1999 * 3); // 5997
  });

  it("should calculate correct item counts per group", () => {
    const items = [
      makeItem({ productId: "1", title: "Hoodie", quantity: 2 }),
      makeItem({ productId: "2", title: "Cap", quantity: 3 }),
      makeItem({ productId: "3", title: "3D Print Stand", quantity: 1 }),
    ];
    const groups = splitOrderByProvider(items);

    const printifyGroup = groups.find((g) => g.provider === "printify")!;
    const slantGroup = groups.find((g) => g.provider === "slant3d")!;

    expect(printifyGroup.itemCount).toBe(5); // 2 + 3
    expect(slantGroup.itemCount).toBe(1);
  });

  it("should sort groups by item count descending", () => {
    const items = [
      makeItem({ productId: "1", title: "3D Print Stand", quantity: 1 }),
      makeItem({ productId: "2", title: "Hoodie", quantity: 5 }),
      makeItem({ productId: "3", title: "Handmade Ring", quantity: 3 }),
    ];
    const groups = splitOrderByProvider(items);

    expect(groups[0].provider).toBe("printify"); // 5 items
    expect(groups[1].provider).toBe("self"); // 3 items
    expect(groups[2].provider).toBe("slant3d"); // 1 item
  });
});

describe("Order Splitting - Mixed Cart Detection", () => {
  it("should return false for empty cart", () => {
    expect(isMixedProviderCart([])).toBe(false);
  });

  it("should return false for single-provider cart", () => {
    const items = [
      makeItem({ title: "Hoodie" }),
      makeItem({ title: "T-Shirt" }),
    ];
    expect(isMixedProviderCart(items)).toBe(false);
  });

  it("should return true for Printify + Slant 3D cart", () => {
    const items = [
      makeItem({ title: "Hoodie" }),
      makeItem({ title: "3D Print Stand" }),
    ];
    expect(isMixedProviderCart(items)).toBe(true);
  });

  it("should return true for all three providers", () => {
    const items = [
      makeItem({ title: "Hoodie" }),
      makeItem({ title: "3D Print Stand" }),
      makeItem({ title: "Handmade Bracelet" }),
    ];
    expect(isMixedProviderCart(items)).toBe(true);
  });

  it("should return true for Printify + Self cart", () => {
    const items = [
      makeItem({ title: "Hoodie" }),
      makeItem({ title: "Laser Cut Coaster" }),
    ];
    expect(isMixedProviderCart(items)).toBe(true);
  });
});

describe("Order Splitting - Edge Cases", () => {
  it("should handle single item cart", () => {
    const items = [makeItem({ title: "Hoodie" })];
    const groups = splitOrderByProvider(items);
    expect(groups).toHaveLength(1);
    expect(groups[0].itemCount).toBe(1);
  });

  it("should handle items with zero price", () => {
    const items = [makeItem({ title: "Free Sample Hoodie", price: 0 })];
    const groups = splitOrderByProvider(items);
    expect(groups[0].subtotal).toBe(0);
  });

  it("should handle items with large quantities", () => {
    const items = [
      makeItem({ title: "Hoodie", price: 4848, quantity: 100 }),
    ];
    const groups = splitOrderByProvider(items);
    expect(groups[0].subtotal).toBe(4848 * 100);
    expect(groups[0].itemCount).toBe(100);
  });

  it("should handle items with empty titles gracefully", () => {
    const item = makeItem({ title: "" });
    expect(detectProvider(item)).toBe("printify"); // defaults to printify
  });

  it("should handle multiple items from same provider correctly", () => {
    const items = [
      makeItem({ productId: "1", title: "3D Print Vase", quantity: 2 }),
      makeItem({ productId: "2", title: "3D Print Stand", quantity: 3 }),
      makeItem({ productId: "3", title: "Portals Lamp", quantity: 1 }),
    ];
    const groups = splitOrderByProvider(items);
    expect(groups).toHaveLength(1);
    expect(groups[0].provider).toBe("slant3d");
    expect(groups[0].items).toHaveLength(3);
    expect(groups[0].itemCount).toBe(6);
  });
});
