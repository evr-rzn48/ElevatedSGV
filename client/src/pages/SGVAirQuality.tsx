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
  ChevronDown,
  ChevronUp,
  Cloud,
  ExternalLink,
  Eye,
  Flame,
  Info,
  MapPin,
  Search,
  Shield,
  ShieldAlert,
  TriangleAlert,
  Wind,
  Zap,
} from "lucide-react";

// ── Pollutant data ─────────────────────────────────────────────────────────────

interface Pollutant {
  name: string;
  category: "particulate" | "ozone" | "toxic" | "wildfire" | "traffic";
  riskLevel: "critical" | "high" | "moderate";
  aqiRange?: string;
  epaStandard?: string;
  healthEffects: string;
  sources: string;
  sgvContext: string;
  protectYourself: string;
}

const pollutants: Pollutant[] = [
  {
    name: "PM2.5 (Fine Particulate Matter)",
    category: "particulate",
    riskLevel: "critical",
    aqiRange: "Frequently Unhealthy (101–150) during wildfire season",
    epaStandard: "9 µg/m³ annual average (2024 update)",
    healthEffects:
      "Microscopic particles that penetrate deep into the lungs and bloodstream. Linked to heart disease, stroke, lung cancer, asthma, and premature death. Children and elderly are especially vulnerable.",
    sources:
      "Vehicle exhaust (especially diesel), wildfire smoke, industrial emissions, construction dust, wood burning, and secondary formation from chemical reactions.",
    sgvContext:
      "The SGV is trapped between the San Gabriel Mountains and the prevailing westerly winds from the LA Basin. PM2.5 accumulates in the valley, especially in Azusa, Baldwin Park, El Monte, and Pomona. The 10, 60, and 210 freeways are major point sources. CalEnviroScreen ranks many SGV zip codes in the top 10% for pollution burden statewide.",
    protectYourself:
      "Check AirNow daily. Use N95/KN95 masks outdoors on Unhealthy days. Run HEPA air purifiers indoors. Keep windows closed during high-pollution periods. Avoid outdoor exercise near freeways.",
  },
  {
    name: "Ground-Level Ozone (O₃)",
    category: "ozone",
    riskLevel: "critical",
    aqiRange: "Frequently Unhealthy (101–150) in summer months",
    epaStandard: "70 ppb 8-hour average",
    healthEffects:
      "Irritates the respiratory system, worsens asthma and COPD, reduces lung function, and increases susceptibility to respiratory infections. Long-term exposure is linked to premature death.",
    sources:
      "Not emitted directly — forms when NOx (from vehicles and industry) reacts with VOCs in sunlight. Peaks on hot, sunny afternoons.",
    sgvContext:
      "The SGV has some of the highest ozone levels in the nation. Hot summers, abundant sunlight, and vehicle emissions from the 10/60/210 freeways create ideal ozone formation conditions. The mountains trap pollutants, preventing dispersal. The South Coast Air Quality Management District (SCAQMD) regularly issues Ozone Advisories for the SGV.",
    protectYourself:
      "Avoid strenuous outdoor activity between 12 PM–6 PM in summer. Check SCAQMD Air Quality Alerts. Keep windows closed on high-ozone days. Indoor air filtration with activated carbon helps with ozone.",
  },
  {
    name: "Wildfire Smoke (PM2.5 + Toxic Compounds)",
    category: "wildfire",
    riskLevel: "critical",
    aqiRange: "Can reach Hazardous (301+) during active fires",
    epaStandard: "No safe level during active wildfire events",
    healthEffects:
      "Wildfire smoke contains PM2.5, carbon monoxide, benzene, formaldehyde, acrolein, and heavy metals from burned structures. Short-term exposure causes eye/throat irritation, headaches, and worsened asthma. Long-term exposure increases cancer risk.",
    sources:
      "Wildfires in the San Gabriel Mountains, Angeles National Forest, and throughout Southern California. Smoke can travel hundreds of miles.",
    sgvContext:
      "The SGV sits at the base of the San Gabriel Mountains, directly in the path of smoke from Angeles National Forest fires. The Bobcat Fire (2020), Eaton Fire (2025), and numerous smaller fires have repeatedly blanketed the valley in hazardous smoke. Climate change is extending fire season year-round.",
    protectYourself:
      "Use N95/KN95 respirators — not cloth masks — during wildfire smoke events. Create a clean air room with a HEPA purifier. Follow LA County evacuation orders. Sign up for AlertLACounty notifications.",
  },
  {
    name: "Diesel Particulate Matter (DPM)",
    category: "traffic",
    riskLevel: "high",
    aqiRange: "Elevated near freeways and freight corridors",
    epaStandard: "Classified as a probable human carcinogen by EPA",
    healthEffects:
      "Diesel exhaust is a complex mixture of gases and particles. Long-term exposure is linked to lung cancer, cardiovascular disease, and neurological effects. Children living near freeways show reduced lung development.",
    sources:
      "Heavy-duty trucks, buses, freight trains, and older diesel vehicles. The 10, 60, and 210 freeways carry some of the highest diesel truck traffic in the nation.",
    sgvContext:
      "The I-10 (San Bernardino Freeway) and SR-60 (Pomona Freeway) are major freight corridors connecting the Ports of LA/Long Beach to inland distribution centers. Communities within 1,000 feet of these freeways — including El Monte, Baldwin Park, West Covina, and Pomona — face disproportionate diesel exposure. CalEnviroScreen's 'traffic' indicator ranks these areas in the top 5% statewide.",
    protectYourself:
      "Avoid living or exercising within 500 feet of major freeways. Use HEPA air purifiers at home. Support SCAQMD's Clean Trucks programs. Advocate for zero-emission freight corridors.",
  },
  {
    name: "Toxic Air Contaminants (TACs)",
    category: "toxic",
    riskLevel: "high",
    aqiRange: "Not measured by standard AQI — requires AQMD monitoring",
    epaStandard: "Multiple standards by compound",
    healthEffects:
      "Benzene, formaldehyde, 1,3-butadiene, and acetaldehyde are classified carcinogens. Long-term exposure increases cancer risk, particularly for communities near industrial facilities and freeways.",
    sources:
      "Vehicle exhaust, industrial facilities, dry cleaners, auto body shops, and chrome plating operations (historically significant in the SGV).",
    sgvContext:
      "The SGV has a legacy of chrome plating, aerospace manufacturing, and industrial activity that has left elevated levels of toxic air contaminants. SCAQMD's AB 2588 Air Toxics 'Hot Spots' program has identified multiple facilities in the SGV as significant emitters. Cumulative exposure to TACs combined with PM2.5 and ozone creates a compounding health burden.",
    protectYourself:
      "Use SCAQMD's facility locator to identify nearby emission sources. Support community air monitoring programs. Advocate for AB 617 Community Air Protection programs in your neighborhood.",
  },
  {
    name: "PM10 (Coarse Particulate Matter)",
    category: "particulate",
    riskLevel: "moderate",
    aqiRange: "Elevated during Santa Ana wind events",
    epaStandard: "150 µg/m³ 24-hour average",
    healthEffects:
      "Larger particles that irritate the nose, throat, and upper respiratory tract. Can trigger asthma attacks and worsen allergies. Less penetrating than PM2.5 but still a health concern.",
    sources:
      "Dust from construction, unpaved roads, agriculture, and wind-blown soil. Santa Ana winds dramatically increase PM10 levels across the SGV.",
    sgvContext:
      "Santa Ana wind events in fall and winter can push PM10 levels to Unhealthy ranges across the SGV. The dry, hot conditions also increase wildfire risk simultaneously. The SGV's geography funnels wind through the valley, concentrating dust.",
    protectYourself:
      "Monitor AirNow during Santa Ana wind events. Keep windows closed. Use air purifiers with HEPA filters. Wear N95 masks outdoors during high-dust events.",
  },
];

// ── Freeway hotspots ──────────────────────────────────────────────────────────

const freewayHotspots = [
  {
    name: "I-10 (San Bernardino Freeway)",
    segment: "El Monte to Pomona",
    pollutants: "Diesel PM, NOx, PM2.5",
    communities: "El Monte, Baldwin Park, West Covina, Pomona",
    context:
      "One of the busiest freight corridors in the US. Connects Ports of LA/Long Beach to the Inland Empire. Communities within 1,000 feet face elevated diesel exposure.",
    calenviroRank: "Top 5% statewide",
    color: "text-red-400",
    bg: "bg-red-950/20 border-red-800/30",
  },
  {
    name: "SR-60 (Pomona Freeway)",
    segment: "Montebello to Diamond Bar",
    pollutants: "Diesel PM, NOx, PM2.5",
    communities: "Montebello, Pico Rivera, Hacienda Heights, Rowland Heights",
    context:
      "Secondary freight corridor parallel to I-10. Carries significant truck traffic from distribution centers in the eastern SGV.",
    calenviroRank: "Top 10% statewide",
    color: "text-orange-400",
    bg: "bg-orange-950/20 border-orange-800/30",
  },
  {
    name: "I-210 (Foothill Freeway)",
    segment: "Pasadena to Pomona",
    pollutants: "PM2.5, NOx, Ozone precursors",
    communities: "Pasadena, Arcadia, Monrovia, Azusa, Glendora",
    context:
      "Runs along the base of the San Gabriel Mountains. Trapped pollutants from this corridor accumulate against the mountain range, creating elevated concentrations in foothill communities.",
    calenviroRank: "Top 15% statewide",
    color: "text-amber-400",
    bg: "bg-amber-950/20 border-amber-800/30",
  },
];

// ── Monitoring resources ──────────────────────────────────────────────────────

const monitoringResources = [
  {
    title: "AirNow (EPA)",
    description:
      "Real-time AQI for your zip code. Shows PM2.5, ozone, and overall air quality index with color-coded health guidance.",
    url: "https://www.airnow.gov/",
    urlLabel: "Check AirNow",
    icon: <Wind className="h-5 w-5" />,
    cost: "Free",
  },
  {
    title: "SCAQMD Air Quality Alerts",
    description:
      "South Coast Air Quality Management District alerts for the SGV. Sign up for email/SMS notifications for Ozone and PM2.5 advisories.",
    url: "http://www.aqmd.gov/home/air-quality/air-quality-index",
    urlLabel: "SCAQMD AQI",
    icon: <ShieldAlert className="h-5 w-5" />,
    cost: "Free",
  },
  {
    title: "PurpleAir (Hyperlocal)",
    description:
      "Community-operated sensor network with hyperlocal PM2.5 data. Find sensors near your home for real-time neighborhood-level readings.",
    url: "https://map.purpleair.com/",
    urlLabel: "PurpleAir Map",
    icon: <MapPin className="h-5 w-5" />,
    cost: "Free",
  },
  {
    title: "CalEnviroScreen 4.0",
    description:
      "California's environmental justice mapping tool. See how your zip code ranks for pollution burden, including air quality, traffic, and cumulative impacts.",
    url: "https://oehha.ca.gov/calenviroscreen/report/calenviroscreen-40",
    urlLabel: "CalEnviroScreen",
    icon: <Eye className="h-5 w-5" />,
    cost: "Free",
  },
  {
    title: "IQAir (Global AQI)",
    description:
      "World Air Quality Index with historical data, forecasts, and city rankings. Useful for tracking SGV air quality trends over time.",
    url: "https://www.iqair.com/us/california/los-angeles",
    urlLabel: "IQAir SGV",
    icon: <Cloud className="h-5 w-5" />,
    cost: "Free",
  },
  {
    title: "AB 617 Community Air Monitoring",
    description:
      "California's Community Air Protection Program deploys enhanced monitoring in the most impacted communities. Check if your neighborhood has an AB 617 program.",
    url: "https://ww2.arb.ca.gov/our-work/programs/ab-617-community-air-protection",
    urlLabel: "AB 617 Program",
    icon: <Zap className="h-5 w-5" />,
    cost: "Free",
  },
];

// ── Protection guide ──────────────────────────────────────────────────────────

const protectionGuide = [
  {
    title: "HEPA Air Purifier",
    cost: "$50–$400",
    removes: ["PM2.5", "PM10", "Wildfire smoke particles", "Allergens", "Mold spores"],
    doesNotRemove: ["Ozone (needs activated carbon)", "VOCs (needs activated carbon)", "Gases"],
    recommended: true,
    note: "Look for HEPA + activated carbon combination units for comprehensive protection. Size the unit for your room (check CADR rating).",
  },
  {
    title: "N95 / KN95 Respirator",
    cost: "$1–$5 per mask",
    removes: ["PM2.5", "PM10", "Wildfire smoke", "Diesel particulates"],
    doesNotRemove: ["Gases", "Ozone", "VOCs"],
    recommended: true,
    note: "Must be properly fitted. Cloth and surgical masks do not filter PM2.5. N95s are essential during wildfire smoke events.",
  },
  {
    title: "Activated Carbon Filter",
    cost: "$20–$150 (add-on or standalone)",
    removes: ["Ozone", "VOCs", "Formaldehyde", "Odors", "Some gases"],
    doesNotRemove: ["PM2.5 (needs HEPA)", "PM10 (needs HEPA)"],
    recommended: false,
    note: "Best used in combination with HEPA filtration. Standalone carbon filters do not remove particles.",
  },
];

// ── Color maps ────────────────────────────────────────────────────────────────

const riskColors = {
  critical: "border-red-800/50 bg-red-950/20 text-red-200",
  high: "border-amber-800/50 bg-amber-950/20 text-amber-200",
  moderate: "border-yellow-800/50 bg-yellow-950/20 text-yellow-200",
};

const riskBadgeColors = {
  critical: "border-red-500/40 text-red-400",
  high: "border-amber-500/40 text-amber-400",
  moderate: "border-yellow-500/40 text-yellow-400",
};

const categoryColors: Record<Pollutant["category"], string> = {
  particulate: "border-gray-500/30 text-gray-400",
  ozone: "border-blue-500/30 text-blue-400",
  toxic: "border-purple-500/30 text-purple-400",
  wildfire: "border-orange-500/30 text-orange-400",
  traffic: "border-red-500/30 text-red-400",
};

const categoryLabels: Record<Pollutant["category"], string> = {
  particulate: "Particulate Matter",
  ozone: "Ground-Level Ozone",
  toxic: "Toxic Air Contaminant",
  wildfire: "Wildfire Smoke",
  traffic: "Traffic-Related",
};

// ── AQI color guide ───────────────────────────────────────────────────────────

const aqiLevels = [
  { range: "0–50", label: "Good", color: "bg-green-500", text: "Air quality is satisfactory. Outdoor activities are safe." },
  { range: "51–100", label: "Moderate", color: "bg-yellow-400", text: "Acceptable. Unusually sensitive people should consider reducing prolonged outdoor exertion." },
  { range: "101–150", label: "Unhealthy for Sensitive Groups", color: "bg-orange-500", text: "Sensitive groups (children, elderly, asthma) should reduce prolonged outdoor exertion." },
  { range: "151–200", label: "Unhealthy", color: "bg-red-500", text: "Everyone may experience health effects. Sensitive groups should avoid outdoor exertion." },
  { range: "201–300", label: "Very Unhealthy", color: "bg-purple-600", text: "Health alert. Everyone should avoid prolonged outdoor exertion." },
  { range: "301+", label: "Hazardous", color: "bg-rose-900", text: "Health emergency. Everyone should avoid all outdoor exertion." },
];

// ── Component ─────────────────────────────────────────────────────────────────

export default function SGVAirQuality() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { totalItems } = useCart();
  const [expandedPollutant, setExpandedPollutant] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<"pollutants" | "freeways" | "monitoring" | "protection" | "aqi">("pollutants");
  const [zipCode, setZipCode] = useState("");

  const togglePollutant = (name: string) => {
    setExpandedPollutant(expandedPollutant === name ? null : name);
  };

  const handleZipLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const zip = zipCode.trim();
    if (!zip || !/^\d{5}$/.test(zip)) return;
    window.open(`https://www.airnow.gov/index.cfm?action=airnow.local_city&zipcode=${zip}&submit=Go`, "_blank", "noopener,noreferrer");
  };

  const navSections = [
    { id: "pollutants", label: "Air Pollutants", icon: <ShieldAlert className="h-4 w-4" /> },
    { id: "freeways", label: "Freeway Hotspots", icon: <Wind className="h-4 w-4" /> },
    { id: "monitoring", label: "Monitor Air Quality", icon: <Eye className="h-4 w-4" /> },
    { id: "protection", label: "Protect Yourself", icon: <Shield className="h-4 w-4" /> },
    { id: "aqi", label: "AQI Guide", icon: <Cloud className="h-4 w-4" /> },
  ] as const;

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <SiteHeader onCartOpen={() => setIsCartOpen(true)} />

      <main className="flex-1">
        {/* Page Header */}
        <section className="border-b border-border/40 py-12 bg-orange-950/10">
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
              className="border-orange-500/40 text-orange-400 text-xs tracking-widest uppercase mb-4"
            >
              Environmental Justice · SGV
            </Badge>
            <h1 className="font-serif text-4xl md:text-5xl font-bold tracking-tight mb-4">
              SGV Air Quality
            </h1>
            <p className="text-muted-foreground max-w-2xl text-lg leading-relaxed mb-6">
              The San Gabriel Valley consistently ranks among the most polluted air basins in the
              United States. Trapped between the San Gabriel Mountains and prevailing westerly winds,
              the SGV accumulates ozone, PM2.5, diesel exhaust, and wildfire smoke at levels that
              disproportionately burden low-income communities of color.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="https://www.airnow.gov/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-orange-400 hover:text-orange-300 transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                Check Today's AQI on AirNow
              </a>
              <span className="text-border">·</span>
              <a
                href="http://www.aqmd.gov/home/air-quality/air-quality-index"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                SCAQMD Alerts
              </a>
              <span className="text-border">·</span>
              <Link
                href="/water-quality"
                className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowRight className="h-4 w-4" />
                Also: SGV Water Quality
              </Link>
            </div>
          </div>
        </section>

        {/* Alert Banner */}
        <div className="bg-orange-950/30 border-b border-orange-800/40">
          <div className="container py-4">
            <div className="flex items-start gap-3">
              <TriangleAlert className="h-5 w-5 text-orange-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-orange-300 mb-1">
                  The SGV is in a non-attainment zone for both ozone and PM2.5.
                </p>
                <p className="text-sm text-muted-foreground">
                  Despite decades of improvement, the South Coast Air Basin — including the SGV —
                  still violates federal health standards for ground-level ozone and fine particles.
                  CalEnviroScreen ranks many SGV communities in the top 10% of cumulative pollution
                  burden statewide. This is an environmental justice issue.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="border-b border-border/40 bg-muted/10">
          <div className="container py-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { value: "#1", label: "Worst Ozone in US", color: "text-red-400" },
                { value: "3×", label: "Federal PM2.5 Limit Exceeded", color: "text-orange-400" },
                { value: "Top 10%", label: "CalEnviroScreen Burden", color: "text-amber-400" },
                { value: "3", label: "Major Freeway Corridors", color: "text-yellow-400" },
              ].map(({ value, label, color }) => (
                <div key={label} className="text-center py-2">
                  <p className={`text-3xl md:text-4xl font-bold font-serif ${color}`}>{value}</p>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">{label}</p>
                </div>
              ))}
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
                      ? "bg-orange-900/40 text-orange-300 border border-orange-700/40"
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

        {/* ── Pollutants Section ── */}
        {activeSection === "pollutants" && (
          <section className="py-12">
            <div className="container">
              <div className="mb-8">
                <h2 className="font-serif text-3xl font-bold mb-3">
                  Air Pollutants of Concern in the SGV
                </h2>
                <p className="text-muted-foreground max-w-2xl">
                  These pollutants are detected at elevated levels in the SGV and pose documented
                  health risks to residents. Data sourced from EPA, SCAQMD, CalEnviroScreen, and
                  peer-reviewed research.
                </p>
              </div>

              <div className="space-y-3">
                {pollutants.map((p) => (
                  <div
                    key={p.name}
                    className={`rounded-xl border transition-all ${riskColors[p.riskLevel]}`}
                  >
                    <button
                      onClick={() => togglePollutant(p.name)}
                      className="w-full text-left p-5 flex items-start justify-between gap-4"
                    >
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <div className="flex-shrink-0 mt-0.5">
                          <ShieldAlert className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-semibold">{p.name}</span>
                            <Badge
                              variant="outline"
                              className={`text-xs ${riskBadgeColors[p.riskLevel]}`}
                            >
                              {p.riskLevel.toUpperCase()}
                            </Badge>
                            <Badge
                              variant="outline"
                              className={`text-xs ${categoryColors[p.category]}`}
                            >
                              {categoryLabels[p.category]}
                            </Badge>
                          </div>
                          <p className="text-sm opacity-80 line-clamp-2">{p.healthEffects}</p>
                          {p.aqiRange && (
                            <p className="text-xs mt-1 opacity-60">AQI: {p.aqiRange}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        {expandedPollutant === p.name ? (
                          <ChevronUp className="h-5 w-5 opacity-60" />
                        ) : (
                          <ChevronDown className="h-5 w-5 opacity-60" />
                        )}
                      </div>
                    </button>

                    {expandedPollutant === p.name && (
                      <div className="px-5 pb-5 border-t border-current/20 pt-4 space-y-4">
                        {p.epaStandard && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-3 rounded-lg bg-background/40 border border-current/20">
                              <p className="text-xs uppercase tracking-wide opacity-60 mb-1">EPA Standard</p>
                              <p className="font-semibold text-sm">{p.epaStandard}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-background/40 border border-current/20">
                              <p className="text-xs uppercase tracking-wide opacity-60 mb-1">SGV AQI Pattern</p>
                              <p className="font-semibold text-sm">{p.aqiRange}</p>
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs uppercase tracking-wide opacity-60 mb-2">Health Effects</p>
                            <p className="text-sm leading-relaxed opacity-90">{p.healthEffects}</p>
                          </div>
                          <div>
                            <p className="text-xs uppercase tracking-wide opacity-60 mb-2">Sources</p>
                            <p className="text-sm leading-relaxed opacity-90">{p.sources}</p>
                          </div>
                        </div>

                        <div className="p-4 rounded-lg bg-background/30 border border-current/20">
                          <p className="text-xs uppercase tracking-wide opacity-60 mb-2">SGV Context</p>
                          <p className="text-sm leading-relaxed opacity-90">{p.sgvContext}</p>
                        </div>

                        <div className="p-4 rounded-lg bg-green-950/20 border border-green-800/30">
                          <p className="text-xs uppercase tracking-wide text-green-400 mb-2">Protect Yourself</p>
                          <p className="text-sm leading-relaxed text-green-200/80">{p.protectYourself}</p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Freeway Hotspots Section ── */}
        {activeSection === "freeways" && (
          <section className="py-12">
            <div className="container">
              <div className="mb-8">
                <h2 className="font-serif text-3xl font-bold mb-3">SGV Freeway Pollution Hotspots</h2>
                <p className="text-muted-foreground max-w-2xl">
                  The I-10, SR-60, and I-210 freeways are the primary sources of traffic-related air
                  pollution in the SGV. Communities within 1,000 feet of these corridors face
                  disproportionate health burdens from diesel exhaust and vehicle emissions.
                </p>
              </div>

              <div className="space-y-6 mb-8">
                {freewayHotspots.map((f) => (
                  <div key={f.name} className={`rounded-xl border p-6 ${f.bg}`}>
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div>
                        <h3 className={`font-bold text-lg mb-1 ${f.color}`}>{f.name}</h3>
                        <p className="text-sm text-muted-foreground">{f.segment}</p>
                      </div>
                      <Badge variant="outline" className={`text-xs ${f.color} border-current/40 flex-shrink-0`}>
                        {f.calenviroRank}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="p-3 rounded-lg bg-background/30 border border-current/20">
                        <p className="text-xs text-muted-foreground mb-1">Primary Pollutants</p>
                        <p className="text-sm font-medium">{f.pollutants}</p>
                      </div>
                      <div className="p-3 rounded-lg bg-background/30 border border-current/20 md:col-span-2">
                        <p className="text-xs text-muted-foreground mb-1">Impacted Communities</p>
                        <p className="text-sm font-medium">{f.communities}</p>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed">{f.context}</p>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-xl border border-orange-800/30 bg-orange-950/10">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-orange-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-orange-300 mb-2">Check Your Address</p>
                    <p className="text-sm text-muted-foreground mb-3">
                      Use CalEnviroScreen to see how your specific address ranks for traffic-related
                      pollution, cumulative environmental burden, and health vulnerability.
                    </p>
                    <a
                      href="https://oehha.ca.gov/calenviroscreen/report/calenviroscreen-40"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-orange-400 hover:text-orange-300 transition-colors"
                    >
                      Open CalEnviroScreen 4.0
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── Monitoring Section ── */}
        {activeSection === "monitoring" && (
          <section className="py-12">
            <div className="container">
              <div className="mb-8">
                <h2 className="font-serif text-3xl font-bold mb-3">Monitor SGV Air Quality</h2>
                <p className="text-muted-foreground max-w-2xl">
                  Real-time air quality data is freely available from multiple sources. Check these
                  resources before outdoor activities, especially during wildfire season and summer
                  ozone season.
                </p>
              </div>

              {/* Zip Code AirNow Lookup */}
              <div className="rounded-xl border border-orange-700/40 bg-orange-950/10 p-6 mb-8">
                <div className="flex items-start gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-orange-900/30 text-orange-400 flex-shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-orange-300 mb-1">Look Up Your Zip Code on AirNow</h3>
                    <p className="text-sm text-muted-foreground">
                      Enter your 5-digit zip code to see today's AQI, pollutant breakdown, and health guidance for your specific area.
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
                    className="bg-background/60 border-orange-700/40 focus:border-orange-500 text-foreground"
                    aria-label="Zip code for AirNow lookup"
                  />
                  <Button
                    type="submit"
                    disabled={zipCode.length !== 5}
                    className="bg-orange-600 hover:bg-orange-700 text-white gap-2 flex-shrink-0"
                  >
                    <Search className="h-4 w-4" />
                    Check AQI
                  </Button>
                </form>
                <p className="text-xs text-muted-foreground mt-2">
                  SGV zip codes: 91010, 91016, 91731, 91732, 91733, 91740, 91741, 91744, 91745, 91746, 91748, 91750, 91754, 91755, 91770, 91775, 91776, 91780, 91790, 91791, 91792
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {monitoringResources.map((resource) => (
                  <div
                    key={resource.title}
                    className="rounded-xl border border-border/40 bg-card p-6 flex flex-col gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-orange-900/30 text-orange-400 flex-shrink-0">
                        {resource.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">{resource.title}</h3>
                        <Badge variant="outline" className="text-xs border-border/40 text-muted-foreground">
                          {resource.cost}
                        </Badge>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                      {resource.description}
                    </p>

                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-orange-400 hover:text-orange-300 transition-colors mt-auto pt-2 border-t border-border/30"
                    >
                      <ExternalLink className="h-4 w-4" />
                      {resource.urlLabel}
                    </a>
                  </div>
                ))}
              </div>

              {/* Wildfire season tip */}
              <div className="mt-8 rounded-xl border border-red-800/30 bg-red-950/10 p-6">
                <h3 className="font-semibold text-red-300 mb-3 flex items-center gap-2">
                  <Flame className="h-5 w-5" />
                  Wildfire Season Preparedness
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                  <div>
                    <p className="font-medium text-foreground mb-2">During active fires near SGV:</p>
                    <p className="leading-relaxed">
                      Sign up for AlertLACounty emergency notifications. Follow LA County Fire
                      Department evacuation orders immediately. Create a clean air room in your home
                      with a HEPA purifier. Keep N95 masks accessible for all household members.
                      Check AirNow every few hours — conditions can change rapidly.
                    </p>
                  </div>
                  <div>
                    <p className="font-medium text-foreground mb-2">Year-round preparedness:</p>
                    <p className="leading-relaxed">
                      The SGV fire season now runs year-round due to climate change. Keep a go-bag
                      ready with N95 masks, medications, and important documents. Know your
                      evacuation routes from the Angeles National Forest. Monitor SCAQMD for
                      Smoke Advisory alerts.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 mt-4">
                  <a href="https://lacounty.gov/emergency/" target="_blank" rel="noopener noreferrer">
                    <Button size="sm" variant="outline" className="border-red-700/40 text-red-300 hover:bg-red-900/20 gap-2">
                      <ExternalLink className="h-4 w-4" />
                      AlertLACounty
                    </Button>
                  </a>
                  <a href="https://www.fire.ca.gov/" target="_blank" rel="noopener noreferrer">
                    <Button size="sm" variant="outline" className="border-red-700/40 text-red-300 hover:bg-red-900/20 gap-2">
                      <ExternalLink className="h-4 w-4" />
                      CAL FIRE
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── Protection Section ── */}
        {activeSection === "protection" && (
          <section className="py-12">
            <div className="container">
              <div className="mb-8">
                <h2 className="font-serif text-3xl font-bold mb-3">Protect Yourself from SGV Air Pollution</h2>
                <p className="text-muted-foreground max-w-2xl">
                  While systemic change is needed, individuals can take steps to reduce their
                  personal exposure. These measures are especially important for children, the
                  elderly, and those with respiratory or cardiovascular conditions.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {protectionGuide.map((item) => (
                  <div
                    key={item.title}
                    className={`rounded-xl border p-6 flex flex-col gap-4 ${
                      item.recommended
                        ? "border-orange-700/40 bg-orange-950/10"
                        : "border-border/40 bg-card"
                    }`}
                  >
                    {item.recommended && (
                      <Badge
                        variant="outline"
                        className="border-orange-500/40 text-orange-400 text-xs w-fit"
                      >
                        Recommended for SGV
                      </Badge>
                    )}
                    <div>
                      <h3 className="font-bold text-lg mb-1">{item.title}</h3>
                      <p className="text-sm text-muted-foreground">{item.cost}</p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-wide text-green-400 mb-2">Removes</p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.removes.map((r) => (
                          <Badge key={r} variant="outline" className="text-xs border-green-700/40 text-green-400">
                            {r}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-wide text-red-400 mb-2">Does Not Remove</p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.doesNotRemove.map((r) => (
                          <Badge key={r} variant="outline" className="text-xs border-red-700/40 text-red-400">
                            {r}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed mt-auto pt-3 border-t border-border/30">
                      {item.note}
                    </p>
                  </div>
                ))}
              </div>

              {/* Advocacy section */}
              <div className="rounded-xl border border-violet-800/30 bg-violet-950/10 p-6">
                <h3 className="font-semibold text-violet-300 mb-3 flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Beyond Individual Action: Advocacy Resources
                </h3>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                  Individual protection measures are important but insufficient. The SGV's air quality
                  crisis requires systemic change — cleaner freight corridors, zero-emission vehicle
                  mandates, and stronger industrial emission controls. These organizations are leading
                  that fight.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { name: "East Yard Communities for Environmental Justice", url: "https://eycej.org/", desc: "SGV/SE LA environmental justice advocacy" },
                    { name: "SCAQMD Community Advisory Council", url: "http://www.aqmd.gov/home/about/public-affairs/community-advisory-council", desc: "Public input to air quality management" },
                    { name: "AB 617 Community Air Protection", url: "https://ww2.arb.ca.gov/our-work/programs/ab-617-community-air-protection", desc: "Enhanced monitoring in impacted communities" },
                    { name: "Sierra Club Angeles Chapter", url: "https://www.sierraclub.org/angeles", desc: "Clean air and wildfire advocacy in the SGV" },
                  ].map(({ name, url, desc }) => (
                    <a
                      key={name}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-3 p-3 rounded-lg border border-violet-700/30 hover:bg-violet-900/10 transition-colors"
                    >
                      <ExternalLink className="h-4 w-4 text-violet-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-violet-300">{name}</p>
                        <p className="text-xs text-muted-foreground">{desc}</p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── AQI Guide Section ── */}
        {activeSection === "aqi" && (
          <section className="py-12">
            <div className="container">
              <div className="mb-8">
                <h2 className="font-serif text-3xl font-bold mb-3">Understanding the Air Quality Index (AQI)</h2>
                <p className="text-muted-foreground max-w-2xl">
                  The AQI is a standardized scale used by the EPA to communicate daily air quality.
                  It ranges from 0 to 500 — the higher the number, the greater the health concern.
                  The SGV regularly reaches Unhealthy levels during summer ozone season and wildfire events.
                </p>
              </div>

              <div className="space-y-3 mb-10">
                {aqiLevels.map((level) => (
                  <div
                    key={level.label}
                    className="rounded-xl border border-border/40 bg-card p-5 flex items-center gap-5"
                  >
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${level.color}`}>
                      <span className="text-xs font-bold text-white text-center leading-tight">{level.range}</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold mb-1">{level.label}</p>
                      <p className="text-sm text-muted-foreground">{level.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-xl border border-blue-800/30 bg-blue-950/10 p-6">
                  <h3 className="font-semibold text-blue-300 mb-3">SGV AQI Patterns</h3>
                  <div className="space-y-3 text-sm text-muted-foreground">
                    <p><span className="text-foreground font-medium">Summer (June–September):</span> Ozone levels frequently reach Unhealthy for Sensitive Groups (101–150) on hot afternoons. Worst days can reach Very Unhealthy.</p>
                    <p><span className="text-foreground font-medium">Fall (October–November):</span> Santa Ana winds bring elevated PM10 and dramatically increase wildfire risk. Smoke events can push AQI to Hazardous (300+).</p>
                    <p><span className="text-foreground font-medium">Winter (December–February):</span> Temperature inversions trap PM2.5 near the ground. Wood-burning stoves worsen air quality on cold nights.</p>
                    <p><span className="text-foreground font-medium">Spring (March–May):</span> Generally the best air quality season, though ozone season begins in April.</p>
                  </div>
                </div>

                <div className="rounded-xl border border-amber-800/30 bg-amber-950/10 p-6">
                  <h3 className="font-semibold text-amber-300 mb-3">Sensitive Groups in the SGV</h3>
                  <div className="space-y-3 text-sm text-muted-foreground">
                    <p><span className="text-foreground font-medium">Children:</span> Developing lungs are especially vulnerable to ozone and PM2.5. Limit outdoor recess and sports on Unhealthy days.</p>
                    <p><span className="text-foreground font-medium">Elderly:</span> Increased risk of cardiovascular and respiratory events. Check AQI before outdoor activities.</p>
                    <p><span className="text-foreground font-medium">Asthma / COPD:</span> Keep rescue inhalers accessible. Avoid outdoor exercise when AQI exceeds 100.</p>
                    <p><span className="text-foreground font-medium">Pregnant women:</span> Air pollution exposure during pregnancy is linked to preterm birth and low birth weight.</p>
                    <p><span className="text-foreground font-medium">Outdoor workers:</span> Construction, landscaping, and delivery workers face elevated exposure. Employers should provide N95 masks on Unhealthy days.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── Footer CTA ── */}
        <section className="py-10 border-t border-border/40 bg-muted/10">
          <div className="container">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <p className="text-xs text-orange-400 uppercase tracking-widest font-medium mb-1">Environmental Justice Suite</p>
                <h3 className="font-serif text-2xl font-bold mb-2">Also Explore: SGV Water Quality</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  The SGV's environmental justice challenges extend underground. Four EPA Superfund
                  sites, chromium-6, and PFAS contaminate the groundwater basin beneath the valley.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/water-quality">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
                    <ArrowRight className="h-4 w-4" />
                    SGV Water Guide
                  </Button>
                </Link>
                <Link href="/?tab=community">
                  <Button variant="outline" className="border-border/40 gap-2">
                    Community Resources
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </div>
  );
}
