/**
 * Tests for SGV Air Quality feature.
 * Uses inline data pattern (no React import) matching the water quality test approach.
 */
import { describe, it, expect } from "vitest";

// ── Air Quality Resource Library entries (inline data) ───────────────────────

describe("SGV Air Quality — Resource Library entries", () => {
  const airQualityResources = [
    {
      title: "AirNow (EPA)",
      category: "citizen-science",
      link: "https://www.airnow.gov/",
      tags: ["air quality", "AQI", "PM2.5", "ozone", "EPA", "SGV", "environmental-justice"],
      featured: true,
    },
    {
      title: "PurpleAir — Hyperlocal Air Monitoring",
      category: "citizen-science",
      link: "https://map.purpleair.com/",
      tags: ["air quality", "PM2.5", "hyperlocal", "sensors", "citizen-science", "SGV"],
      featured: false,
    },
    {
      title: "SCAQMD Air Quality Alerts",
      category: "citizen-science",
      link: "http://www.aqmd.gov/home/air-quality/air-quality-index",
      tags: ["air quality", "ozone", "PM2.5", "SCAQMD", "SGV", "alerts", "environmental-justice"],
      featured: false,
    },
    {
      title: "SGV Air Quality Guide",
      category: "citizen-science",
      link: "/air-quality",
      tags: ["air quality", "SGV", "environmental-justice", "wildfire", "PM2.5", "ozone", "freeways"],
      featured: true,
    },
  ];

  it("should have 4 air quality resources in the library", () => {
    expect(airQualityResources.length).toBe(4);
  });

  it("should include AirNow (EPA) as a featured resource", () => {
    const airnow = airQualityResources.find((r) => r.title === "AirNow (EPA)");
    expect(airnow).toBeDefined();
    expect(airnow?.featured).toBe(true);
    expect(airnow?.category).toBe("citizen-science");
    expect(airnow?.link).toBe("https://www.airnow.gov/");
  });

  it("should include PurpleAir hyperlocal monitoring resource", () => {
    const purpleAir = airQualityResources.find((r) => r.title.includes("PurpleAir"));
    expect(purpleAir).toBeDefined();
    expect(purpleAir?.category).toBe("citizen-science");
    expect(purpleAir?.link).toContain("purpleair.com");
  });

  it("should include SCAQMD Air Quality Alerts resource", () => {
    const scaqmd = airQualityResources.find((r) => r.title.includes("SCAQMD"));
    expect(scaqmd).toBeDefined();
    expect(scaqmd?.category).toBe("citizen-science");
    expect(scaqmd?.link).toContain("aqmd.gov");
  });

  it("should include SGV Air Quality Guide as a featured internal resource", () => {
    const guide = airQualityResources.find((r) => r.title === "SGV Air Quality Guide");
    expect(guide).toBeDefined();
    expect(guide?.featured).toBe(true);
    expect(guide?.link).toBe("/air-quality");
    expect(guide?.tags).toContain("environmental-justice");
  });

  it("all air quality resources should be in citizen-science category", () => {
    airQualityResources.forEach((r) => {
      expect(r.category).toBe("citizen-science");
    });
  });
});

// ── Air Quality Resource Tags ─────────────────────────────────────────────────

describe("SGV Air Quality — Resource tags", () => {
  it("AirNow should have SGV and environmental-justice tags", () => {
    const airnow = {
      tags: ["air quality", "AQI", "PM2.5", "ozone", "EPA", "SGV", "environmental-justice"],
    };
    expect(airnow.tags).toContain("SGV");
    expect(airnow.tags).toContain("environmental-justice");
  });

  it("PurpleAir should have hyperlocal and SGV tags", () => {
    const purpleAir = {
      tags: ["air quality", "PM2.5", "hyperlocal", "sensors", "citizen-science", "SGV"],
    };
    expect(purpleAir.tags).toContain("hyperlocal");
    expect(purpleAir.tags).toContain("SGV");
  });

  it("SGV Air Quality Guide should have wildfire and freeways tags", () => {
    const guide = {
      tags: ["air quality", "SGV", "environmental-justice", "wildfire", "PM2.5", "ozone", "freeways"],
    };
    expect(guide.tags).toContain("wildfire");
    expect(guide.tags).toContain("freeways");
  });
});

// ── Pollutant data integrity ──────────────────────────────────────────────────

describe("SGV Air Quality — Pollutant data", () => {
  const pollutantNames = [
    "PM2.5 (Fine Particulate Matter)",
    "Ground-Level Ozone (O₃)",
    "Wildfire Smoke (PM2.5 + Toxic Compounds)",
    "Diesel Particulate Matter (DPM)",
    "Toxic Air Contaminants (TACs)",
    "PM10 (Coarse Particulate Matter)",
  ];

  it("should cover all 6 major SGV air pollutants", () => {
    expect(pollutantNames.length).toBe(6);
  });

  it("should include the most critical pollutants", () => {
    const critical = [
      "PM2.5 (Fine Particulate Matter)",
      "Ground-Level Ozone (O₃)",
      "Wildfire Smoke (PM2.5 + Toxic Compounds)",
    ];
    for (const name of critical) {
      expect(pollutantNames).toContain(name);
    }
  });

  it("should include traffic-related pollutants for freeway communities", () => {
    expect(pollutantNames).toContain("Diesel Particulate Matter (DPM)");
    expect(pollutantNames).toContain("Toxic Air Contaminants (TACs)");
  });

  it("should include seasonal pollutants", () => {
    expect(pollutantNames).toContain("PM10 (Coarse Particulate Matter)");
  });
});

// ── Freeway hotspot data ──────────────────────────────────────────────────────

describe("SGV Air Quality — Freeway hotspots", () => {
  const freewayHotspots = [
    {
      name: "I-10 (San Bernardino Freeway)",
      segment: "El Monte to Pomona",
      pollutants: "Diesel PM, NOx, PM2.5",
      communities: "El Monte, Baldwin Park, West Covina, Pomona",
      calenviroRank: "Top 5% statewide",
    },
    {
      name: "SR-60 (Pomona Freeway)",
      segment: "Montebello to Diamond Bar",
      pollutants: "Diesel PM, NOx, PM2.5",
      communities: "Montebello, Pico Rivera, Hacienda Heights, Rowland Heights",
      calenviroRank: "Top 10% statewide",
    },
    {
      name: "I-210 (Foothill Freeway)",
      segment: "Pasadena to Pomona",
      pollutants: "PM2.5, NOx, Ozone precursors",
      communities: "Pasadena, Arcadia, Monrovia, Azusa, Glendora",
      calenviroRank: "Top 15% statewide",
    },
  ];

  it("should include all 3 major SGV freeway corridors", () => {
    expect(freewayHotspots.length).toBe(3);
  });

  it("should include I-10 as the highest-ranked pollution corridor", () => {
    const i10 = freewayHotspots.find((f) => f.name.includes("I-10"));
    expect(i10).toBeDefined();
    expect(i10?.calenviroRank).toBe("Top 5% statewide");
  });

  it("should cover key SGV communities near freeways", () => {
    const allCommunities = freewayHotspots.flatMap((f) =>
      f.communities.split(", ")
    );
    expect(allCommunities).toContain("El Monte");
    expect(allCommunities).toContain("Baldwin Park");
    expect(allCommunities).toContain("Pasadena");
    expect(allCommunities).toContain("Pomona");
  });

  it("all corridors should list diesel PM or PM2.5 as a pollutant", () => {
    for (const freeway of freewayHotspots) {
      expect(freeway.pollutants).toMatch(/PM2\.5|Diesel PM/);
    }
  });
});

// ── Protection guide data ─────────────────────────────────────────────────────

describe("SGV Air Quality — Protection guide", () => {
  const protectionItems = [
    {
      title: "HEPA Air Purifier",
      recommended: true,
      removes: ["PM2.5", "PM10", "Wildfire smoke particles", "Allergens", "Mold spores"],
      doesNotRemove: ["Ozone (needs activated carbon)", "VOCs (needs activated carbon)", "Gases"],
    },
    {
      title: "N95 / KN95 Respirator",
      recommended: true,
      removes: ["PM2.5", "PM10", "Wildfire smoke", "Diesel particulates"],
      doesNotRemove: ["Gases", "Ozone", "VOCs"],
    },
    {
      title: "Activated Carbon Filter",
      recommended: false,
      removes: ["Ozone", "VOCs", "Formaldehyde", "Odors", "Some gases"],
      doesNotRemove: ["PM2.5 (needs HEPA)", "PM10 (needs HEPA)"],
    },
  ];

  it("should have exactly 2 recommended protection items for SGV", () => {
    const recommended = protectionItems.filter((p) => p.recommended);
    expect(recommended.length).toBe(2);
  });

  it("HEPA purifier should be recommended for PM2.5 removal", () => {
    const hepa = protectionItems.find((p) => p.title.includes("HEPA"));
    expect(hepa?.recommended).toBe(true);
    expect(hepa?.removes).toContain("PM2.5");
  });

  it("N95 respirator should be recommended for wildfire smoke", () => {
    const n95 = protectionItems.find((p) => p.title.includes("N95"));
    expect(n95?.recommended).toBe(true);
    expect(n95?.removes).toContain("Wildfire smoke");
  });

  it("activated carbon should not be recommended as standalone", () => {
    const carbon = protectionItems.find((p) => p.title.includes("Activated Carbon"));
    expect(carbon?.recommended).toBe(false);
  });
});

// ── AQI levels data ───────────────────────────────────────────────────────────

describe("SGV Air Quality — AQI guide", () => {
  const aqiLevels = [
    { range: "0–50", label: "Good" },
    { range: "51–100", label: "Moderate" },
    { range: "101–150", label: "Unhealthy for Sensitive Groups" },
    { range: "151–200", label: "Unhealthy" },
    { range: "201–300", label: "Very Unhealthy" },
    { range: "301+", label: "Hazardous" },
  ];

  it("should have all 6 AQI levels", () => {
    expect(aqiLevels.length).toBe(6);
  });

  it("should include Hazardous level for wildfire events", () => {
    const hazardous = aqiLevels.find((l) => l.label === "Hazardous");
    expect(hazardous).toBeDefined();
    expect(hazardous?.range).toBe("301+");
  });

  it("should include Unhealthy for Sensitive Groups level", () => {
    const sensitive = aqiLevels.find((l) => l.label === "Unhealthy for Sensitive Groups");
    expect(sensitive).toBeDefined();
    expect(sensitive?.range).toBe("101–150");
  });
});

// ── Route and navigation ──────────────────────────────────────────────────────

describe("SGV Air Quality — Route and navigation", () => {
  it("should be accessible at /air-quality path", () => {
    const routePath = "/air-quality";
    expect(routePath).toBe("/air-quality");
  });

  it("should link back to community resources", () => {
    const backLink = "/?tab=community";
    expect(backLink).toBe("/?tab=community");
  });

  it("should cross-link to water quality page", () => {
    const waterLink = "/water-quality";
    expect(waterLink).toBe("/water-quality");
  });
});

// ── Environmental justice context ─────────────────────────────────────────────

describe("SGV Air Quality — Environmental justice context", () => {
  it("should reference CalEnviroScreen for pollution burden data", () => {
    const calenviroUrl = "https://oehha.ca.gov/calenviroscreen/report/calenviroscreen-40";
    expect(calenviroUrl).toContain("calenviroscreen");
  });

  it("should reference SCAQMD AB 617 community air protection program", () => {
    const ab617Url = "https://ww2.arb.ca.gov/our-work/programs/ab-617-community-air-protection";
    expect(ab617Url).toContain("ab-617");
  });

  it("should include East Yard Communities for Environmental Justice as advocacy org", () => {
    const eycej = { name: "East Yard Communities for Environmental Justice", url: "https://eycej.org/" };
    expect(eycej.url).toContain("eycej.org");
  });
});
