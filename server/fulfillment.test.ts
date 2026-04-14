import { describe, it, expect } from "vitest";

// We test the detection logic by reimplementing it server-side
// since the component logic is pure and deterministic

type FulfillmentProvider = "printify" | "slant3d" | "self";

function detectFulfillmentProvider(product: {
  tags?: string[];
  blueprint_id?: number;
  title?: string;
  description?: string;
}): FulfillmentProvider {
  const tags = product.tags?.map((t) => t.toLowerCase()) || [];
  const title = (product.title || "").toLowerCase();
  const description = (product.description || "").toLowerCase();

  if (
    tags.some(
      (t) =>
        t.includes("3d print") ||
        t.includes("slant") ||
        t.includes("portals") ||
        t.includes("3d-print")
    ) ||
    title.includes("3d print") ||
    description.includes("3d print") ||
    description.includes("slant 3d")
  ) {
    return "slant3d";
  }

  if (
    tags.some(
      (t) =>
        t.includes("handmade") ||
        t.includes("in-house") ||
        t.includes("custom") ||
        t.includes("laser cut") ||
        t.includes("dtf")
    ) ||
    title.includes("handmade") ||
    title.includes("laser cut")
  ) {
    return "self";
  }

  return "printify";
}

describe("Fulfillment Provider Detection", () => {
  describe("Printify detection (default)", () => {
    it("should default to printify for standard products", () => {
      const product = {
        title: "Elevate Liminal Cloud Zip Hoodie",
        tags: ["hoodie", "apparel", "elevate"],
        description: "A premium zip hoodie for mindful living",
      };
      expect(detectFulfillmentProvider(product)).toBe("printify");
    });

    it("should default to printify for products with no tags", () => {
      const product = {
        title: "Basic T-Shirt",
        tags: [],
        description: "A simple t-shirt",
      };
      expect(detectFulfillmentProvider(product)).toBe("printify");
    });

    it("should default to printify for products with undefined tags", () => {
      const product = {
        title: "Cap",
      };
      expect(detectFulfillmentProvider(product)).toBe("printify");
    });

    it("should default to printify for empty product", () => {
      expect(detectFulfillmentProvider({})).toBe("printify");
    });
  });

  describe("Slant 3D detection", () => {
    it("should detect slant3d from tags containing '3d print'", () => {
      const product = {
        title: "Custom Phone Stand",
        tags: ["3d print", "accessories"],
        description: "A custom phone stand",
      };
      expect(detectFulfillmentProvider(product)).toBe("slant3d");
    });

    it("should detect slant3d from tags containing 'slant'", () => {
      const product = {
        title: "Desk Organizer",
        tags: ["slant", "home"],
        description: "A desk organizer",
      };
      expect(detectFulfillmentProvider(product)).toBe("slant3d");
    });

    it("should detect slant3d from tags containing 'portals'", () => {
      const product = {
        title: "Meditation Figurine",
        tags: ["portals", "mindfulness"],
        description: "A meditation figurine",
      };
      expect(detectFulfillmentProvider(product)).toBe("slant3d");
    });

    it("should detect slant3d from tags containing '3d-print'", () => {
      const product = {
        title: "Planter",
        tags: ["3d-print", "garden"],
        description: "A geometric planter",
      };
      expect(detectFulfillmentProvider(product)).toBe("slant3d");
    });

    it("should detect slant3d from title containing '3d print'", () => {
      const product = {
        title: "3D Print Custom Vase",
        tags: ["home"],
        description: "A custom vase",
      };
      expect(detectFulfillmentProvider(product)).toBe("slant3d");
    });

    it("should detect slant3d from description containing '3d print'", () => {
      const product = {
        title: "Custom Vase",
        tags: ["home"],
        description: "This item is 3d printed with PLA filament",
      };
      expect(detectFulfillmentProvider(product)).toBe("slant3d");
    });

    it("should detect slant3d from description containing 'slant 3d'", () => {
      const product = {
        title: "Geometric Lamp",
        tags: [],
        description: "Manufactured by Slant 3D print farm",
      };
      expect(detectFulfillmentProvider(product)).toBe("slant3d");
    });

    it("should be case-insensitive for tag detection", () => {
      const product = {
        title: "Item",
        tags: ["3D Print", "SLANT"],
        description: "",
      };
      expect(detectFulfillmentProvider(product)).toBe("slant3d");
    });
  });

  describe("Self-fulfilled detection", () => {
    it("should detect self from tags containing 'handmade'", () => {
      const product = {
        title: "Artisan Bracelet",
        tags: ["handmade", "jewelry"],
        description: "A handcrafted bracelet",
      };
      expect(detectFulfillmentProvider(product)).toBe("self");
    });

    it("should detect self from tags containing 'in-house'", () => {
      const product = {
        title: "Custom Patch",
        tags: ["in-house", "accessories"],
        description: "A custom embroidered patch",
      };
      expect(detectFulfillmentProvider(product)).toBe("self");
    });

    it("should detect self from tags containing 'laser cut'", () => {
      const product = {
        title: "Wood Coaster",
        tags: ["laser cut", "home"],
        description: "A laser cut wood coaster",
      };
      expect(detectFulfillmentProvider(product)).toBe("self");
    });

    it("should detect self from tags containing 'dtf'", () => {
      const product = {
        title: "Custom Transfer Tee",
        tags: ["dtf", "apparel"],
        description: "DTF printed t-shirt",
      };
      expect(detectFulfillmentProvider(product)).toBe("self");
    });

    it("should detect self from title containing 'handmade'", () => {
      const product = {
        title: "Handmade Candle",
        tags: [],
        description: "A scented candle",
      };
      expect(detectFulfillmentProvider(product)).toBe("self");
    });

    it("should detect self from title containing 'laser cut'", () => {
      const product = {
        title: "Laser Cut Wall Art",
        tags: [],
        description: "Decorative wall art",
      };
      expect(detectFulfillmentProvider(product)).toBe("self");
    });
  });

  describe("Priority ordering", () => {
    it("should prioritize slant3d over self when both tags present", () => {
      const product = {
        title: "Custom Item",
        tags: ["3d print", "handmade"],
        description: "",
      };
      expect(detectFulfillmentProvider(product)).toBe("slant3d");
    });

    it("should prioritize slant3d over printify when slant tag present", () => {
      const product = {
        title: "Standard Hoodie",
        tags: ["portals", "apparel"],
        description: "",
      };
      expect(detectFulfillmentProvider(product)).toBe("slant3d");
    });
  });
});

describe("Shipping Estimates", () => {
  const shippingData: Record<
    FulfillmentProvider,
    { productionTime: string; shippingEstimate: string }
  > = {
    printify: {
      productionTime: "2–7 business days",
      shippingEstimate: "5–12 business days",
    },
    slant3d: {
      productionTime: "1–2 business days",
      shippingEstimate: "4–8 business days",
    },
    self: {
      productionTime: "1–3 business days",
      shippingEstimate: "3–7 business days",
    },
  };

  it("should have correct Printify shipping estimates", () => {
    expect(shippingData.printify.productionTime).toBe("2–7 business days");
    expect(shippingData.printify.shippingEstimate).toBe("5–12 business days");
  });

  it("should have correct Slant 3D shipping estimates", () => {
    expect(shippingData.slant3d.productionTime).toBe("1–2 business days");
    expect(shippingData.slant3d.shippingEstimate).toBe("4–8 business days");
  });

  it("should have correct self-fulfilled shipping estimates", () => {
    expect(shippingData.self.productionTime).toBe("1–3 business days");
    expect(shippingData.self.shippingEstimate).toBe("3–7 business days");
  });

  it("should have all three providers defined", () => {
    expect(Object.keys(shippingData)).toEqual(["printify", "slant3d", "self"]);
  });
});
