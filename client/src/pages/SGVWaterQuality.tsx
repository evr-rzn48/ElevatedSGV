import { useState } from "react";
import { Link } from "wouter";
import SiteHeader from "@/components/SiteHeader";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/contexts/CartContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Beaker,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Droplets,
  ExternalLink,
  FlaskConical,
  Info,
  MapPin,
  Microscope,
  Search,
  Shield,
  ShieldAlert,
  TriangleAlert,
  Waves,
} from "lucide-react";

// ── Contaminant data ──────────────────────────────────────────────────────────

interface Contaminant {
  name: string;
  category: "industrial" | "disinfection" | "agricultural" | "pfas" | "radiological";
  riskLevel: "critical" | "high" | "moderate";
  detectedPpb?: string;
  ewgGuidelinePpb?: string;
  legalLimitPpb?: string;
  exceedsFactor?: string;
  healthEffects: string;
  sources: string;
  sgvContext: string;
  filterSolution: string;
}

const contaminants: Contaminant[] = [
  {
    name: "Hexavalent Chromium (Chromium-6)",
    category: "industrial",
    riskLevel: "critical",
    detectedPpb: "2.91 ppb",
    ewgGuidelinePpb: "0.02 ppb",
    legalLimitPpb: "10 ppb (CA)",
    exceedsFactor: "145x",
    healthEffects:
      "Known carcinogen linked to stomach and gastrointestinal cancers. The 'Erin Brockovich' chemical. No safe level established.",
    sources:
      "Industrial discharge from chrome plating, leather tanning, and aerospace manufacturing. Naturally occurring in some soils.",
    sgvContext:
      "Found at elevated levels in SGV groundwater, particularly in El Monte and surrounding areas. California's legal limit is 500x higher than EWG's health guideline.",
    filterSolution: "Reverse osmosis (NSF/ANSI Standard 58) is most effective. Activated carbon has limited effectiveness.",
  },
  {
    name: "PFAS (Forever Chemicals)",
    category: "pfas",
    riskLevel: "critical",
    detectedPpb: "PFOS: 1.33 ppt · PFOA: 1.02 ppt · PFHXS: 0.235 ppt",
    ewgGuidelinePpb: "PFOS/PFOA: 0.3 ppt · PFHXS: 0.001 ppt",
    legalLimitPpb: "4 ppt (proposed EPA)",
    exceedsFactor: "Up to 235x",
    healthEffects:
      "Linked to cancer, immune system disruption, thyroid disease, developmental delays in children, and reproductive harm. Do not break down in the environment or human body.",
    sources:
      "Firefighting foam (AFFF) used at airports and military bases, non-stick cookware manufacturing, industrial coatings, and consumer products.",
    sgvContext:
      "Detected in El Monte water supply. SGV's proximity to former military installations and industrial corridors contributes to PFAS contamination in groundwater.",
    filterSolution:
      "Reverse osmosis is most effective. Activated carbon with NSF/ANSI Standard 53 or 58 certification can reduce PFAS levels.",
  },
  {
    name: "1,4-Dioxane",
    category: "industrial",
    riskLevel: "critical",
    detectedPpb: "Detected (SGV Superfund sites)",
    ewgGuidelinePpb: "0.35 ppb (CA)",
    legalLimitPpb: "No federal limit",
    exceedsFactor: "Varies by location",
    healthEffects:
      "Probable human carcinogen (EPA Group B2). Linked to liver and kidney damage. Highly water-soluble and mobile in groundwater.",
    sources:
      "Industrial solvent and byproduct of manufacturing processes. Found in some personal care products as a contaminant.",
    sgvContext:
      "A primary contaminant at SGV Superfund Area 2 and Area 4. Extremely difficult to filter — standard carbon filters do not remove it. EPA has active remediation projects in the SGV.",
    filterSolution:
      "Advanced oxidation processes (AOP) required for full removal. Standard home filters are largely ineffective. Bottled water or UV/AOP systems recommended if detected.",
  },
  {
    name: "Perchlorate",
    category: "industrial",
    riskLevel: "high",
    detectedPpb: "Detected (SGV groundwater)",
    ewgGuidelinePpb: "1 ppb (CA MCL)",
    legalLimitPpb: "6 ppb (CA)",
    exceedsFactor: "Varies by location",
    healthEffects:
      "Disrupts thyroid function by blocking iodine uptake. Particularly harmful to pregnant women, infants, and people with thyroid conditions.",
    sources:
      "Rocket fuel and explosives manufacturing. SGV's aerospace and defense industry history is a primary source.",
    sgvContext:
      "Historically elevated in SGV groundwater near former aerospace manufacturing sites. California has stricter limits than federal standards. Active cleanup projects ongoing.",
    filterSolution:
      "Ion exchange systems are most effective. Reverse osmosis also removes perchlorate. Activated carbon is not effective.",
  },
  {
    name: "Nitrates",
    category: "agricultural",
    riskLevel: "high",
    detectedPpb: "3.05 ppm (El Monte)",
    ewgGuidelinePpb: "0.14 ppm",
    legalLimitPpb: "10 ppm",
    exceedsFactor: "22x EWG guideline",
    healthEffects:
      "Causes 'blue baby syndrome' (methemoglobinemia) in infants under 6 months. Linked to colorectal cancer and thyroid disease in adults. Particularly dangerous for pregnant women.",
    sources:
      "Agricultural fertilizer runoff, septic systems, and animal waste. Urban stormwater can also carry nitrates into groundwater.",
    sgvContext:
      "Detected at 22x EWG's health guideline in El Monte water supply. SGV's mix of agricultural history and urban development contributes to nitrate loading in groundwater.",
    filterSolution:
      "Reverse osmosis and ion exchange are effective. Do NOT boil water to reduce nitrates — boiling concentrates them.",
  },
  {
    name: "Trihalomethanes (TTHMs) & Haloacetic Acids (HAAs)",
    category: "disinfection",
    riskLevel: "high",
    detectedPpb: "TTHMs: 16.7 ppb · HAA5: 36.2 ppb",
    ewgGuidelinePpb: "TTHMs: 0.15 ppb · HAA5: 0.1 ppb",
    legalLimitPpb: "TTHMs: 80 ppb · HAA5: 60 ppb",
    exceedsFactor: "Up to 362x EWG guideline",
    healthEffects:
      "Disinfection byproducts linked to bladder cancer, colorectal cancer, and adverse reproductive outcomes. Formed when chlorine reacts with organic matter in water.",
    sources:
      "Formed during water treatment when chlorine or chloramine disinfectants react with naturally occurring organic compounds in source water.",
    sgvContext:
      "Detected across multiple SGV utilities including Montebello and El Monte service areas. These are byproducts of necessary disinfection — the water is treated, but treatment creates secondary risks.",
    filterSolution:
      "Activated carbon filters (NSF/ANSI Standard 53) are highly effective. Reverse osmosis also removes TTHMs and HAAs. Let tap water sit uncovered for 30 minutes to reduce chloroform.",
  },
  {
    name: "Volatile Organic Compounds (VOCs)",
    category: "industrial",
    riskLevel: "high",
    detectedPpb: "TCE, PCE, benzene detected (Superfund sites)",
    ewgGuidelinePpb: "Varies by compound",
    legalLimitPpb: "Varies by compound",
    exceedsFactor: "Varies by location",
    healthEffects:
      "Trichloroethylene (TCE) and perchloroethylene (PCE) are known carcinogens. Benzene causes leukemia. Liver and kidney damage from chronic exposure.",
    sources:
      "Industrial solvents, dry cleaning operations, metal degreasing, and manufacturing. SGV's industrial history is the primary source.",
    sgvContext:
      "The SGV Superfund Areas 1–4 were designated due to widespread VOC contamination of the groundwater basin. Over 30 square miles of groundwater have been affected. Active EPA remediation has been ongoing since the 1980s.",
    filterSolution:
      "Activated carbon (NSF/ANSI Standard 53) removes most VOCs. Reverse osmosis provides additional protection. Whole-house filters are recommended for TCE/PCE.",
  },
  {
    name: "Uranium",
    category: "radiological",
    riskLevel: "moderate",
    detectedPpb: "3.00 pCi/L (El Monte)",
    ewgGuidelinePpb: "0.43 pCi/L",
    legalLimitPpb: "20 pCi/L",
    exceedsFactor: "7x EWG guideline",
    healthEffects:
      "Kidney damage from chemical toxicity. Radiation exposure linked to increased cancer risk. Naturally occurring but concentrated by industrial activity.",
    sources:
      "Naturally occurring in rock and soil. Can be concentrated by uranium mining, phosphate fertilizer use, and industrial processes.",
    sgvContext:
      "Detected at 7x EWG's health guideline in El Monte groundwater. California's legal limit is 46x higher than EWG's guideline.",
    filterSolution:
      "Reverse osmosis is most effective (removes 90%+). Ion exchange also effective. Activated carbon has limited effectiveness.",
  },
];

// ── SGV Water Utilities ───────────────────────────────────────────────────────

const utilities = [
  {
    name: "San Gabriel Valley Water Company — El Monte",
    area: "El Monte, Montebello, and surrounding areas",
    serves: "254,300",
    source: "Groundwater",
    contaminantsAboveGuideline: 15,
    totalDetected: 39,
    ewgUrl: "https://www.ewg.org/tapwater/system.php?pws=CA1910039",
    ccr: "https://www.sgvwater.com/water-quality/",
    riskLevel: "high" as const,
  },
  {
    name: "San Gabriel Valley Water Co — Montebello 2",
    area: "Montebello",
    serves: "5,300",
    source: "Purchased surface water",
    contaminantsAboveGuideline: 9,
    totalDetected: 10,
    ewgUrl: "https://www.ewg.org/tapwater/system.php?pws=CA1910117",
    ccr: "https://www.sgvwater.com/water-quality/",
    riskLevel: "moderate" as const,
  },
  {
    name: "Golden State Water — Multiple SGV Districts",
    area: "Alhambra, San Gabriel, Temple City, Arcadia, Azusa, Covina, Glendora, Monrovia, Monterey Park, Rosemead, San Dimas, West Covina",
    serves: "~500,000+",
    source: "Groundwater + imported",
    contaminantsAboveGuideline: null,
    totalDetected: null,
    ewgUrl: "https://www.ewg.org/tapwater/state.php?stab=CA",
    ccr: "https://www.gswater.com/water-quality/",
    riskLevel: "moderate" as const,
  },
  {
    name: "California American Water — SGV Service Areas",
    area: "Parts of San Gabriel Valley",
    serves: "Varies",
    source: "Groundwater + imported",
    contaminantsAboveGuideline: null,
    totalDetected: null,
    ewgUrl: "https://www.ewg.org/tapwater/state.php?stab=CA",
    ccr: "https://www.amwater.com/caaw/water-quality",
    riskLevel: "moderate" as const,
  },
];

// ── Testing guide ─────────────────────────────────────────────────────────────

const testingOptions = [
  {
    title: "Annual Water Quality Report (CCR)",
    cost: "Free",
    timeframe: "Published annually",
    detects: "All regulated contaminants in your utility's system",
    howTo:
      "Your water utility is legally required to send you a Consumer Confidence Report (CCR) every year. If you haven't received one, contact your utility or search online for '[your utility name] water quality report'.",
    bestFor: "Understanding what your utility has detected system-wide",
    link: "https://www.ewg.org/tapwater/",
    linkLabel: "Search EWG Database",
    icon: <Info className="h-5 w-5" />,
  },
  {
    title: "Home Test Strips",
    cost: "$10–$30",
    timeframe: "Results in minutes",
    detects: "pH, hardness, chlorine, lead, bacteria, nitrates (basic panels)",
    howTo:
      "Dip a test strip in a water sample and compare color changes to the included chart. Available at hardware stores and online. Good for quick baseline checks but limited accuracy.",
    bestFor: "Quick, affordable screening for common issues",
    link: "https://www.amazon.com/s?k=drinking+water+test+strips",
    linkLabel: "Find Test Strips",
    icon: <Beaker className="h-5 w-5" />,
  },
  {
    title: "Tap Score Mail-to-Lab Kit",
    cost: "$50–$200",
    timeframe: "5–7 business days",
    detects: "100+ contaminants including PFAS, chromium-6, VOCs, heavy metals",
    howTo:
      "Order a kit online, collect a water sample at home, and mail it to a certified lab. Tap Score provides detailed results with health context and filter recommendations.",
    bestFor: "Comprehensive testing for SGV-specific contaminants",
    link: "https://mytapscore.com/",
    linkLabel: "Order Tap Score Kit",
    icon: <FlaskConical className="h-5 w-5" />,
  },
  {
    title: "EPA-Certified Lab Testing",
    cost: "$100–$400+",
    timeframe: "1–2 weeks",
    detects: "Any specific contaminant panel you request",
    howTo:
      "Find a certified lab through your state health department or the EPA's Safe Drinking Water Hotline (1-800-426-4791). Labs can test for specific contaminants of concern in your area.",
    bestFor: "Targeted testing for specific SGV contaminants (chromium-6, PFAS, VOCs)",
    link: "https://www.epa.gov/ground-water-and-drinking-water/safe-drinking-water-hotline",
    linkLabel: "EPA Hotline Info",
    icon: <Microscope className="h-5 w-5" />,
  },
];

// ── Filter guide ──────────────────────────────────────────────────────────────

const filterOptions = [
  {
    name: "Reverse Osmosis (RO)",
    certification: "NSF/ANSI Standard 58",
    cost: "$150–$600 installed",
    removes: ["Chromium-6", "PFAS", "Nitrates", "Uranium", "VOCs", "TTHMs", "Heavy metals"],
    doesNotRemove: ["1,4-Dioxane (partially)", "Some VOCs at high concentrations"],
    pros: "Most comprehensive protection. Removes 90–99% of most contaminants.",
    cons: "Higher upfront cost. Wastes 3–4 gallons per gallon filtered. Requires maintenance.",
    recommended: true,
  },
  {
    name: "Activated Carbon Filter",
    certification: "NSF/ANSI Standard 53",
    cost: "$20–$200",
    removes: ["TTHMs", "HAAs", "Chlorine", "Some VOCs", "Some PFAS"],
    doesNotRemove: ["Chromium-6 (limited)", "Nitrates", "PFAS (partially)", "1,4-Dioxane", "Uranium"],
    pros: "Affordable. Improves taste and odor. Widely available.",
    cons: "Does not remove many SGV-specific contaminants. Must be replaced regularly.",
    recommended: false,
  },
  {
    name: "Ion Exchange",
    certification: "NSF/ANSI Standard 44",
    cost: "$400–$1,500",
    removes: ["Nitrates", "Perchlorate", "Some heavy metals", "Hardness"],
    doesNotRemove: ["PFAS", "VOCs", "TTHMs", "Chromium-6"],
    pros: "Excellent for nitrates and perchlorate. Softens hard water.",
    cons: "Does not address most SGV contaminants. Requires salt regeneration.",
    recommended: false,
  },
];

// ── Superfund context ─────────────────────────────────────────────────────────

const superfundSites = [
  {
    name: "SGV Area 1",
    description: "30+ square miles of contaminated groundwater with VOCs. One of the largest Superfund sites in the country.",
    cities: "Azusa, Irwindale, Baldwin Park, Covina, West Covina",
    primaryContaminants: "TCE, PCE, benzene, other VOCs",
    status: "Active remediation",
    epaUrl: "https://cumulis.epa.gov/supercpad/SiteProfiles/index.cfm?fuseaction=second.cleanup&id=0901951",
  },
  {
    name: "SGV Area 2",
    description: "~10 square miles of contaminated groundwater with VOCs, perchlorate, and 1,4-dioxane.",
    cities: "Azusa, Irwindale, Baldwin Park, West Covina, La Puente, Industry",
    primaryContaminants: "VOCs, perchlorate, 1,4-dioxane, hexavalent chromium",
    status: "Active remediation",
    epaUrl: "https://cumulis.epa.gov/supercpad/SiteProfiles/index.cfm?fuseaction=second.cleanup&id=0902092",
  },
  {
    name: "SGV Area 3",
    description: "19-square-mile area with isolated pockets of contaminated groundwater.",
    cities: "Various SGV cities",
    primaryContaminants: "VOCs and industrial solvents",
    status: "Active remediation",
    epaUrl: "https://cumulis.epa.gov/supercpad/cursites/csitinfo.cfm?id=0902093",
  },
  {
    name: "SGV Area 4",
    description: "Additional contamination zone with 1,4-dioxane, perchlorate, and hexavalent chromium.",
    cities: "Eastern SGV",
    primaryContaminants: "1,4-dioxane, perchlorate, hexavalent chromium",
    status: "Active remediation",
    epaUrl: "https://semspub.epa.gov/work/09/100025465.pdf",
  },
];

// ── Risk level helpers ────────────────────────────────────────────────────────

const riskColors = {
  critical: "text-red-400 border-red-500/40 bg-red-950/20",
  high: "text-amber-400 border-amber-500/40 bg-amber-950/20",
  moderate: "text-yellow-400 border-yellow-500/40 bg-yellow-950/20",
};

const riskBadgeColors = {
  critical: "border-red-500/40 text-red-400",
  high: "border-amber-500/40 text-amber-400",
  moderate: "border-yellow-500/40 text-yellow-400",
};

const utilityRiskColors = {
  high: "text-red-400",
  moderate: "text-amber-400",
};

// ── Component ─────────────────────────────────────────────────────────────────

export default function SGVWaterQuality() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { totalItems } = useCart();
  const [expandedContaminant, setExpandedContaminant] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<"contaminants" | "utilities" | "testing" | "filters" | "superfund">("contaminants");
  const [zipCode, setZipCode] = useState("");

  const handleZipLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const zip = zipCode.trim();
    if (!zip || !/^\d{5}$/.test(zip)) return;
    window.open(`https://www.ewg.org/tapwater/zip-code-results.php?zip5=${zip}`, "_blank", "noopener,noreferrer");
  };

  const toggleContaminant = (name: string) => {
    setExpandedContaminant(expandedContaminant === name ? null : name);
  };

  const categoryColors: Record<Contaminant["category"], string> = {
    industrial: "border-red-500/30 text-red-400",
    disinfection: "border-orange-500/30 text-orange-400",
    agricultural: "border-yellow-500/30 text-yellow-400",
    pfas: "border-purple-500/30 text-purple-400",
    radiological: "border-blue-500/30 text-blue-400",
  };

  const categoryLabels: Record<Contaminant["category"], string> = {
    industrial: "Industrial",
    disinfection: "Disinfection Byproduct",
    agricultural: "Agricultural",
    pfas: "PFAS / Forever Chemicals",
    radiological: "Radiological",
  };

  const navSections = [
    { id: "contaminants", label: "Contaminants", icon: <ShieldAlert className="h-4 w-4" /> },
    { id: "utilities", label: "Local Utilities", icon: <Droplets className="h-4 w-4" /> },
    { id: "testing", label: "Test Your Water", icon: <FlaskConical className="h-4 w-4" /> },
    { id: "filters", label: "Filter Guide", icon: <Shield className="h-4 w-4" /> },
    { id: "superfund", label: "Superfund Sites", icon: <AlertTriangle className="h-4 w-4" /> },
  ] as const;

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader onCartOpen={() => setIsCartOpen(true)} />

      <main className="flex-1">
        {/* Page Header */}
        <section className="border-b border-border/40 py-12 bg-blue-950/10">
          <div className="container">
            <Link
              href="/?tab=community"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Community Resources
            </Link>
            <Badge
              variant="outline"
              className="border-blue-500/40 text-blue-400 text-xs tracking-widest uppercase mb-4"
            >
              Environmental Justice · SGV
            </Badge>
            <h1 className="font-serif text-4xl md:text-5xl font-bold tracking-tight mb-4">
              SGV Water Quality
            </h1>
            <p className="text-muted-foreground max-w-2xl text-lg leading-relaxed mb-6">
              The San Gabriel Valley sits atop one of the most contaminated groundwater basins in
              the United States. Four active EPA Superfund sites, decades of industrial pollution,
              and regulatory limits set far above health guidelines mean that "legal" does not mean
              "safe" for SGV residents.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="https://www.ewg.org/tapwater/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                Check Your Zip Code on EWG
              </a>
              <span className="text-border">·</span>
              <a
                href="https://www.epa.gov/ground-water-and-drinking-water/safe-drinking-water-hotline"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                EPA Safe Drinking Water Hotline
              </a>
            </div>
          </div>
        </section>

        {/* Alert Banner */}
        <div className="bg-red-950/30 border-b border-red-800/40">
          <div className="container py-4">
            <div className="flex items-start gap-3">
              <TriangleAlert className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-red-300 mb-1">
                  Important: Legal compliance does not equal safety.
                </p>
                <p className="text-sm text-muted-foreground">
                  Federal and California legal limits for many contaminants have not been updated in
                  nearly 20 years. EWG's health guidelines are based on current peer-reviewed
                  science and are often 10–500x stricter than legal limits. Your tap water may pass
                  government tests while still containing contaminants at levels associated with
                  increased cancer risk.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section Navigation */}
        <div className="sticky top-[81px] z-40 bg-background/95 backdrop-blur-sm border-b border-border/40">
          <div className="container">
            <div className="flex gap-1 overflow-x-auto py-3 scrollbar-hide">
              {navSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
                    activeSection === section.id
                      ? "bg-blue-900/40 text-blue-300 border border-blue-700/40"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/20"
                  }`}
                >
                  {section.icon}
                  {section.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Contaminants Section ── */}
        {activeSection === "contaminants" && (
          <section className="py-12">
            <div className="container">
              <div className="mb-8">
                <h2 className="font-serif text-3xl font-bold mb-3">
                  Contaminants of Concern in the SGV
                </h2>
                <p className="text-muted-foreground max-w-2xl">
                  These contaminants have been detected in SGV water supplies at levels exceeding
                  EWG health guidelines. Data sourced from EWG's Tap Water Database and EPA
                  Superfund records.
                </p>
              </div>

              <div className="space-y-3">
                {contaminants.map((c) => (
                  <div
                    key={c.name}
                    className={`rounded-xl border transition-all ${riskColors[c.riskLevel]}`}
                  >
                    <button
                      onClick={() => toggleContaminant(c.name)}
                      className="w-full text-left p-5 flex items-start justify-between gap-4"
                    >
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <div className="flex-shrink-0 mt-0.5">
                          <ShieldAlert className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-semibold">{c.name}</span>
                            <Badge
                              variant="outline"
                              className={`text-xs ${riskBadgeColors[c.riskLevel]}`}
                            >
                              {c.riskLevel.toUpperCase()}
                            </Badge>
                            <Badge
                              variant="outline"
                              className={`text-xs ${categoryColors[c.category]}`}
                            >
                              {categoryLabels[c.category]}
                            </Badge>
                          </div>
                          <p className="text-sm opacity-80 line-clamp-2">{c.healthEffects}</p>
                          {c.exceedsFactor && (
                            <p className="text-xs mt-1 opacity-60">
                              Detected at {c.exceedsFactor} EWG health guideline
                              {c.detectedPpb ? ` · ${c.detectedPpb} detected` : ""}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        {expandedContaminant === c.name ? (
                          <ChevronUp className="h-5 w-5 opacity-60" />
                        ) : (
                          <ChevronDown className="h-5 w-5 opacity-60" />
                        )}
                      </div>
                    </button>

                    {expandedContaminant === c.name && (
                      <div className="px-5 pb-5 border-t border-current/20 pt-4 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {c.detectedPpb && (
                            <div className="p-3 rounded-lg bg-background/40 border border-current/20">
                              <p className="text-xs uppercase tracking-wide opacity-60 mb-1">
                                Detected Level
                              </p>
                              <p className="font-semibold text-sm">{c.detectedPpb}</p>
                            </div>
                          )}
                          {c.ewgGuidelinePpb && (
                            <div className="p-3 rounded-lg bg-background/40 border border-current/20">
                              <p className="text-xs uppercase tracking-wide opacity-60 mb-1">
                                EWG Health Guideline
                              </p>
                              <p className="font-semibold text-sm">{c.ewgGuidelinePpb}</p>
                            </div>
                          )}
                          {c.legalLimitPpb && (
                            <div className="p-3 rounded-lg bg-background/40 border border-current/20">
                              <p className="text-xs uppercase tracking-wide opacity-60 mb-1">
                                Legal Limit
                              </p>
                              <p className="font-semibold text-sm">{c.legalLimitPpb}</p>
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="font-medium mb-1 opacity-80">Sources</p>
                            <p className="text-muted-foreground leading-relaxed">{c.sources}</p>
                          </div>
                          <div>
                            <p className="font-medium mb-1 opacity-80">SGV Context</p>
                            <p className="text-muted-foreground leading-relaxed">{c.sgvContext}</p>
                          </div>
                        </div>

                        <div className="p-3 rounded-lg bg-blue-950/30 border border-blue-700/30">
                          <div className="flex items-start gap-2">
                            <Shield className="h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-xs font-medium text-blue-300 mb-1">
                                Filter Solution
                              </p>
                              <p className="text-sm text-muted-foreground">{c.filterSolution}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-8 p-5 rounded-xl border border-border/40 bg-muted/10">
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Data sources:</span> EWG Tap Water
                  Database (2021–2023 utility data), EPA Superfund Site Profiles, California State
                  Water Resources Control Board. Detected levels represent annual utility averages
                  from the most recent reporting period.{" "}
                  <a
                    href="https://www.ewg.org/tapwater/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline"
                  >
                    Search your zip code on EWG
                  </a>{" "}
                  for the most current data for your specific utility.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ── Utilities Section ── */}
        {activeSection === "utilities" && (
          <section className="py-12">
            <div className="container">
              <div className="mb-8">
                <h2 className="font-serif text-3xl font-bold mb-3">SGV Water Utilities</h2>
                <p className="text-muted-foreground max-w-2xl">
                  Find your water utility and check their EWG profile and Consumer Confidence
                  Report. Contaminant levels vary significantly by utility and source water.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {utilities.map((u) => (
                  <div
                    key={u.name}
                    className="rounded-xl border border-border/40 bg-card p-6 flex flex-col gap-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold mb-1">{u.name}</h3>
                        <p className="text-sm text-muted-foreground">{u.area}</p>
                      </div>
                      <Droplets className={`h-5 w-5 flex-shrink-0 ${utilityRiskColors[u.riskLevel]}`} />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg bg-muted/20 border border-border/30">
                        <p className="text-xs text-muted-foreground mb-1">Serves</p>
                        <p className="text-sm font-medium">{u.serves} people</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/20 border border-border/30">
                        <p className="text-xs text-muted-foreground mb-1">Source</p>
                        <p className="text-sm font-medium">{u.source}</p>
                      </div>
                      {u.contaminantsAboveGuideline !== null && (
                        <div className="p-3 rounded-lg bg-red-950/20 border border-red-800/30">
                          <p className="text-xs text-muted-foreground mb-1">Above EWG Guideline</p>
                          <p className="text-sm font-semibold text-red-400">
                            {u.contaminantsAboveGuideline} contaminants
                          </p>
                        </div>
                      )}
                      {u.totalDetected !== null && (
                        <div className="p-3 rounded-lg bg-muted/20 border border-border/30">
                          <p className="text-xs text-muted-foreground mb-1">Total Detected</p>
                          <p className="text-sm font-medium">{u.totalDetected} contaminants</p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-border/30">
                      <a
                        href={u.ewgUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        EWG Profile
                      </a>
                      <span className="text-border">·</span>
                      <a
                        href={u.ccr}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Water Quality Report
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-xl border border-blue-800/30 bg-blue-950/10">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-blue-300 mb-2">Find Your Utility</p>
                    <p className="text-sm text-muted-foreground mb-3">
                      Not sure which utility serves your address? Enter your zip code on the EWG
                      Tap Water Database to find your specific utility and see its full contaminant
                      profile.
                    </p>
                    <a
                      href="https://www.ewg.org/tapwater/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      Search EWG by Zip Code
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── Testing Section ── */}
        {activeSection === "testing" && (
          <section className="py-12">
            <div className="container">
              <div className="mb-8">
                <h2 className="font-serif text-3xl font-bold mb-3">Test Your Water</h2>
                <p className="text-muted-foreground max-w-2xl">
                  Knowing what's in your water is the first step toward protecting your household.
                  Testing options range from free annual reports to comprehensive lab analysis.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {testingOptions.map((option) => (
                  <div
                    key={option.title}
                    className="rounded-xl border border-border/40 bg-card p-6 flex flex-col gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-blue-900/30 text-blue-400 flex-shrink-0">
                        {option.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">{option.title}</h3>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="outline" className="text-xs border-border/40 text-muted-foreground">
                            {option.cost}
                          </Badge>
                          <Badge variant="outline" className="text-xs border-border/40 text-muted-foreground">
                            {option.timeframe}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 text-sm">
                      <div>
                        <p className="font-medium text-muted-foreground mb-1">Detects</p>
                        <p className="text-foreground/80">{option.detects}</p>
                      </div>
                      <div>
                        <p className="font-medium text-muted-foreground mb-1">How to Use</p>
                        <p className="text-foreground/80 leading-relaxed">{option.howTo}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/20 border border-border/30">
                        <p className="text-xs text-muted-foreground mb-1">Best For</p>
                        <p className="text-sm font-medium">{option.bestFor}</p>
                      </div>
                    </div>

                    <a
                      href={option.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors mt-auto pt-2 border-t border-border/30"
                    >
                      <ExternalLink className="h-4 w-4" />
                      {option.linkLabel}
                    </a>
                  </div>
                ))}
              </div>

              {/* ── Zip Code EWG Lookup Widget ── */}
              <div className="rounded-xl border border-blue-700/40 bg-blue-950/10 p-6 mb-6">
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-blue-900/30 text-blue-400 flex-shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-blue-300 mb-1">Look Up Your Zip Code on EWG</h3>
                    <p className="text-sm text-muted-foreground">
                      Enter your 5-digit zip code to see the full contaminant profile for your specific water utility directly on the EWG Tap Water Database.
                    </p>
                  </div>
                </div>
                <form onSubmit={handleZipLookup} className="flex gap-3 max-w-sm">
                  <Input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{5}"
                    maxLength={5}
                    placeholder="e.g. 91731"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value.replace(/\D/g, "").slice(0, 5))}
                    className="bg-background/60 border-blue-700/40 focus:border-blue-500 text-foreground"
                    aria-label="Zip code for EWG lookup"
                  />
                  <Button
                    type="submit"
                    disabled={zipCode.length !== 5}
                    className="bg-blue-600 hover:bg-blue-700 text-white gap-2 flex-shrink-0"
                  >
                    <Search className="h-4 w-4" />
                    Search EWG
                  </Button>
                </form>
                <p className="text-xs text-muted-foreground mt-2">
                  SGV zip codes: 91010, 91016, 91731, 91732, 91733, 91740, 91741, 91744, 91745, 91746, 91748, 91750, 91754, 91755, 91770, 91775, 91776, 91780, 91790, 91791, 91792
                </p>
              </div>

              {/* ── Tap Score CTA ── */}
              <div className="rounded-xl border border-emerald-700/40 bg-emerald-950/10 p-6 mb-6">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="p-2 rounded-lg bg-emerald-900/30 text-emerald-400 flex-shrink-0">
                      <FlaskConical className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-emerald-300 mb-1">Order a Tap Score Home Test Kit</h3>
                      <p className="text-sm text-muted-foreground">
                        Mail-to-lab testing that covers 100+ contaminants including PFAS, chromium-6, VOCs, and heavy metals. Certified labs, detailed results with health context, and filter recommendations tailored to your water.
                      </p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {["PFAS", "Chromium-6", "1,4-Dioxane", "VOCs", "Heavy Metals", "Nitrates"].map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs border-emerald-700/40 text-emerald-400">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    <a href="https://mytapscore.com/products/city-water-test" target="_blank" rel="noopener noreferrer">
                      <Button className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 w-full">
                        <ExternalLink className="h-4 w-4" />
                        City Water Test — $89
                      </Button>
                    </a>
                    <a href="https://mytapscore.com/products/advanced-city-water-test" target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" className="border-emerald-700/40 text-emerald-300 hover:bg-emerald-900/20 gap-2 w-full">
                        <ExternalLink className="h-4 w-4" />
                        Advanced Test — $149
                      </Button>
                    </a>
                  </div>
                </div>
              </div>

              {/* SGV-specific testing tips */}
              <div className="rounded-xl border border-amber-800/30 bg-amber-950/10 p-6">
                <h3 className="font-semibold text-amber-300 mb-3 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  SGV-Specific Testing Recommendations
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                  <div>
                    <p className="font-medium text-foreground mb-2">If you're in El Monte, Azusa, Baldwin Park, or West Covina:</p>
                    <p className="leading-relaxed">
                      Request testing for chromium-6, PFAS (PFOS/PFOA), 1,4-dioxane, and VOCs
                      (TCE/PCE). These are the primary contaminants from SGV Superfund sites and
                      industrial history. A Tap Score "City Water Test" or EPA-certified lab panel
                      for these specific compounds is recommended.
                    </p>
                  </div>
                  <div>
                    <p className="font-medium text-foreground mb-2">For all SGV residents:</p>
                    <p className="leading-relaxed">
                      Request your utility's Consumer Confidence Report (CCR) annually — it's free
                      and legally required. Compare the detected levels to EWG's health guidelines
                      (not just legal limits) for a more accurate picture of your risk. If you have
                      children under 6 months, test specifically for nitrates.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── Filters Section ── */}
        {activeSection === "filters" && (
          <section className="py-12">
            <div className="container">
              <div className="mb-8">
                <h2 className="font-serif text-3xl font-bold mb-3">Water Filter Guide</h2>
                <p className="text-muted-foreground max-w-2xl">
                  Not all filters address the same contaminants. Given the SGV's specific
                  contamination profile, filter selection matters. Always look for NSF/ANSI
                  certification for the contaminants you're targeting.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {filterOptions.map((f) => (
                  <div
                    key={f.name}
                    className={`rounded-xl border p-6 flex flex-col gap-4 ${
                      f.recommended
                        ? "border-blue-700/40 bg-blue-950/10"
                        : "border-border/40 bg-card"
                    }`}
                  >
                    {f.recommended && (
                      <Badge
                        variant="outline"
                        className="border-blue-500/40 text-blue-400 text-xs w-fit"
                      >
                        RECOMMENDED FOR SGV
                      </Badge>
                    )}
                    <div>
                      <h3 className="font-semibold text-lg mb-1">{f.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        Certification: {f.certification}
                      </p>
                      <p className="text-sm font-medium text-amber-400 mt-1">{f.cost}</p>
                    </div>

                    <div className="space-y-3 text-sm flex-1">
                      <div>
                        <p className="font-medium text-green-400 mb-2 flex items-center gap-1.5">
                          <CheckCircle className="h-4 w-4" />
                          Removes
                        </p>
                        <ul className="space-y-1">
                          {f.removes.map((item) => (
                            <li key={item} className="text-muted-foreground flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-500/60 flex-shrink-0" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-medium text-red-400 mb-2 flex items-center gap-1.5">
                          <AlertTriangle className="h-4 w-4" />
                          Does NOT Remove
                        </p>
                        <ul className="space-y-1">
                          {f.doesNotRemove.map((item) => (
                            <li key={item} className="text-muted-foreground flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500/60 flex-shrink-0" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-border/30 space-y-2 text-sm">
                      <div>
                        <span className="text-green-400 font-medium">Pros: </span>
                        <span className="text-muted-foreground">{f.pros}</span>
                      </div>
                      <div>
                        <span className="text-amber-400 font-medium">Cons: </span>
                        <span className="text-muted-foreground">{f.cons}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-xl border border-border/40 bg-muted/10">
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">NSF/ANSI Certification matters.</span>{" "}
                  Look for the NSF mark and the specific standard number on any filter you purchase.
                  Standard 58 covers reverse osmosis systems. Standard 53 covers activated carbon
                  for health effects. Standard 44 covers ion exchange for softening. Filters without
                  certification may not perform as advertised.{" "}
                  <a
                    href="https://www.nsf.org/consumer-resources/articles/water-filter-guide"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:underline"
                  >
                    NSF Filter Guide
                  </a>
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ── Superfund Section ── */}
        {activeSection === "superfund" && (
          <section className="py-12">
            <div className="container">
              <div className="mb-8">
                <h2 className="font-serif text-3xl font-bold mb-3">SGV Superfund Sites</h2>
                <p className="text-muted-foreground max-w-2xl">
                  The San Gabriel Valley has four active EPA Superfund sites covering over 60 square
                  miles of contaminated groundwater — one of the largest Superfund complexes in the
                  United States. Cleanup has been ongoing since the 1980s.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {superfundSites.map((site) => (
                  <div
                    key={site.name}
                    className="rounded-xl border border-red-800/30 bg-red-950/10 p-6"
                  >
                    <div className="flex items-start gap-3 mb-4">
                      <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-semibold text-red-300 mb-1">{site.name}</h3>
                        <Badge
                          variant="outline"
                          className="border-red-700/40 text-red-400 text-xs"
                        >
                          {site.status}
                        </Badge>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                      {site.description}
                    </p>

                    <div className="space-y-2 text-sm mb-4">
                      <div className="flex gap-2">
                        <span className="text-muted-foreground font-medium flex-shrink-0">Cities:</span>
                        <span className="text-foreground/80">{site.cities}</span>
                      </div>
                      <div className="flex gap-2">
                        <span className="text-muted-foreground font-medium flex-shrink-0">
                          Primary Contaminants:
                        </span>
                        <span className="text-foreground/80">{site.primaryContaminants}</span>
                      </div>
                    </div>

                    <a
                      href={site.epaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-red-400 hover:text-red-300 transition-colors"
                    >
                      <ExternalLink className="h-4 w-4" />
                      EPA Site Profile
                    </a>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-border/40 bg-card p-6">
                <h3 className="font-semibold mb-3">Historical Context</h3>
                <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
                  <p>
                    The SGV's groundwater contamination is a direct result of decades of industrial
                    activity — aerospace manufacturing, metal plating, dry cleaning, and chemical
                    processing — that disposed of solvents and industrial waste in ways that were
                    legal at the time but catastrophically harmful to the groundwater basin.
                  </p>
                  <p>
                    The SGV basin supplies drinking water to over 1 million people. When
                    contamination was discovered in the 1970s and 1980s, dozens of municipal wells
                    had to be shut down, forcing utilities to import more expensive water from
                    Northern California and the Colorado River.
                  </p>
                  <p>
                    Communities of color and lower-income neighborhoods in the eastern SGV bear a
                    disproportionate burden of this contamination — a pattern documented by
                    California's CalEnviroScreen tool and consistent with environmental justice
                    research nationwide.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-border/30">
                  <a
                    href="https://oehha.ca.gov/calenviroscreen"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                    CalEnviroScreen — SGV Pollution Burden
                  </a>
                  <a
                    href="https://www.epa.gov/superfund/san-gabriel-valley-superfund-sites"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                    EPA SGV Superfund Overview
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── Footer CTA ── */}
        <section className="py-12 border-t border-border/40 bg-muted/5">
          <div className="container">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-xl border border-border/40 bg-card p-5">
                <Waves className="h-6 w-6 text-blue-400 mb-3" />
                <h3 className="font-semibold mb-2">Check Your Zip Code</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Search the EWG Tap Water Database for your specific utility's contaminant
                  profile.
                </p>
                <a
                  href="https://www.ewg.org/tapwater/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
                >
                  EWG Tap Water Database
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
              <div className="rounded-xl border border-border/40 bg-card p-5">
                <FlaskConical className="h-6 w-6 text-amber-400 mb-3" />
                <h3 className="font-semibold mb-2">Test Your Water</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Tap Score offers mail-to-lab testing for 100+ contaminants with SGV-relevant
                  panels.
                </p>
                <a
                  href="https://mytapscore.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-amber-400 hover:text-amber-300 transition-colors"
                >
                  Order a Test Kit
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
              <div className="rounded-xl border border-border/40 bg-card p-5">
                <Shield className="h-6 w-6 text-green-400 mb-3" />
                <h3 className="font-semibold mb-2">Take Action</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Support stronger water quality standards and advocate for SGV environmental
                  justice.
                </p>
                <a
                  href="https://www.ewg.org/tapwater/take-action/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-green-400 hover:text-green-300 transition-colors"
                >
                  EWG Take Action
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Back to Community */}
        <div className="container py-6 border-t border-border/40">
          <Link
            href="/?tab=community"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Community Resources
          </Link>
        </div>
      </main>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}
