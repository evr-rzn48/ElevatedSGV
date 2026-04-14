import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Radio,
  Users,
  Shield,
  Wifi,
  AlertTriangle,
  ExternalLink,
  Lock,
  Eye,
  Key,
  Globe,
  FileText,
  Phone,
  Home,
  Droplets,
  Wind,
  Flame,
  MapPin,
} from "lucide-react";
import { useState } from "react";
import EmergencyDirectory from "./EmergencyDirectory";

type HubTab = "organizing" | "emergency" | "privacy" | "directory";
type PrivacyLevel = "beginner" | "intermediate" | "advanced";

export default function SGVCommunityHub() {
  const [activeTab, setActiveTab] = useState<HubTab>("organizing");
  const [privacyLevel, setPrivacyLevel] = useState<PrivacyLevel>("beginner");

  return (
    <section className="py-16 bg-secondary/10 border-y border-border">
      <div className="container">
        {/* Section Header */}
        <div className="text-center mb-12">
          <p className="text-xs tracking-[0.3em] uppercase mb-4 text-accent" style={{ display: "none" }}>
            San Gabriel Valley
          </p>
          <h2 className="font-serif text-3xl md:text-5xl font-bold tracking-tight mb-4" style={{ display: "none" }}>
            Community <span className="italic font-light">Hub</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed" style={{ display: "none" }}>
            Essential resources for organizing, emergency preparedness, and
            digital security in Greater Los Angeles and the San Gabriel Valley.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-col sm:flex-row gap-2 mb-8 border-b border-border">
          <button
            onClick={() => setActiveTab("organizing")}
            className={`flex items-center justify-center gap-2 px-6 py-4 text-sm font-medium tracking-wide uppercase transition-all ${
              activeTab === "organizing"
                ? "bg-accent text-accent-foreground border-b-2 border-accent"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Community Organizing</span>
          </button>
          <button
            onClick={() => setActiveTab("emergency")}
            className={`flex items-center justify-center gap-2 px-6 py-4 text-sm font-medium tracking-wide uppercase transition-all ${
              activeTab === "emergency"
                ? "bg-accent text-accent-foreground border-b-2 border-accent"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
            }`}
          >
            <Radio className="h-4 w-4" />
            <span>Emergency Prep</span>
          </button>
          <button
            onClick={() => setActiveTab("privacy")}
            className={`flex items-center justify-center gap-2 px-6 py-4 text-sm font-medium tracking-wide uppercase transition-all ${
              activeTab === "privacy"
                ? "bg-accent text-accent-foreground border-b-2 border-accent"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
            }`}
          >
            <Shield className="h-4 w-4" />
            <span>Privacy & Security</span>
          </button>
          <button
            onClick={() => setActiveTab("directory")}
            className={`flex items-center justify-center gap-2 px-6 py-4 text-sm font-medium tracking-wide uppercase transition-all ${
              activeTab === "directory"
                ? "bg-accent text-accent-foreground border-b-2 border-accent"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
            }`}
          >
            <Phone className="h-4 w-4" />
            <span>Emergency Contacts</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="mt-8">
          {/* COMMUNITY ORGANIZING TAB */}
          {activeTab === "organizing" && (
            <div className="space-y-12">
              {/* Hero Section */}
              <div className="text-center max-w-3xl mx-auto">
                <h3 className="font-serif text-2xl md:text-3xl font-bold mb-4">
                  Building Power for Housing Justice
                </h3>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  Tenant organizing is transforming communities across Greater
                  Los Angeles. From rent control victories to portfolio-wide
                  campaigns, renters are coming together to demand dignified,
                  affordable housing.
                </p>

                {/* More Perfect Union Video Embed */}
                <div className="aspect-video bg-secondary/20 border border-border rounded-sm overflow-hidden mb-4">
                  <iframe
                    width="100%"
                    height="100%"
                    src="https://www.youtube.com/embed/unSBLkk2FKc"
                    title="More Perfect Union: Tenant Organizing"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
                <p className="text-xs text-muted-foreground">
                  Video: More Perfect Union — How Tenants Are Fighting Back
                </p>
              </div>

              {/* LA & SGV Renters Unions */}
              <div>
                <h4 className="font-serif text-xl font-bold mb-6 text-center">
                  Greater LA & San Gabriel Valley Renters Unions
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* LA Tenants Union */}
                  <Card className="p-6 border-accent/50 hover:border-accent transition-all">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 flex items-center justify-center bg-accent/10 border border-accent">
                        <Home className="h-6 w-6 text-accent" />
                      </div>
                      <div className="flex-1">
                        <h5 className="font-bold text-lg mb-1">
                          LA Tenants Union
                        </h5>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">
                          Citywide
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      The largest tenant union in Los Angeles, fighting for
                      rent control, just cause eviction protections, and
                      tenant power through collective action.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      asChild
                    >
                      <a
                        href="https://latenantsunion.org/"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Join LATU <ExternalLink className="h-3 w-3 ml-2" />
                      </a>
                    </Button>
                  </Card>

                  {/* SGV Tenants Alliance (Placeholder) */}
                  <Card className="p-6 hover:border-accent/50 transition-all">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 flex items-center justify-center bg-secondary border border-border">
                        <Users className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <h5 className="font-bold text-lg mb-1">
                          SGV Tenants' Alliance
                        </h5>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">
                          San Gabriel Valley
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      Organizing renters across the San Gabriel Valley for
                      affordable housing, tenant protections, and community
                      control.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      disabled
                    >
                      Contact Info Coming Soon
                    </Button>
                  </Card>

                  {/* Local Chapters */}
                  <Card className="p-6 hover:border-accent/50 transition-all">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 flex items-center justify-center bg-secondary border border-border">
                        <MapPin className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <h5 className="font-bold text-lg mb-1">
                          Local Chapters
                        </h5>
                        <p className="text-xs text-muted-foreground uppercase tracking-wide">
                          Pasadena, Glendale, Burbank
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      Neighborhood-based tenant organizing in Pasadena,
                      Altadena, South Pasadena, Glendale, and Burbank.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      asChild
                    >
                      <a
                        href="https://latenantsunion.org/en/chapters/"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Find Your Chapter{" "}
                        <ExternalLink className="h-3 w-3 ml-2" />
                      </a>
                    </Button>
                  </Card>
                </div>
              </div>

              {/* Key Takeaways */}
              <div className="bg-accent/5 border-l-4 border-accent p-6">
                <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-accent" />
                  Key Organizing Strategies
                </h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-accent mt-1">•</span>
                    <span>
                      <strong>Portfolio Organizing:</strong> Target landlords
                      who own multiple buildings to amplify tenant power
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent mt-1">•</span>
                    <span>
                      <strong>Rent Control Campaigns:</strong> Fight for local
                      rent stabilization ordinances and just cause eviction
                      protections
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent mt-1">•</span>
                    <span>
                      <strong>Tenant Associations:</strong> Form building-level
                      groups to negotiate collectively with landlords
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-accent mt-1">•</span>
                    <span>
                      <strong>Know Your Rights:</strong> Understand California
                      tenant law, habitability standards, and eviction
                      protections
                    </span>
                  </li>
                </ul>
              </div>

              {/* FULU Foundation - Right to Repair */}
              <div>
                <h4 className="font-serif text-xl font-bold mb-6 text-center">
                  Digital Rights & Consumer Freedom
                </h4>
                <Card className="p-8 border-accent/50">
                  <div className="flex items-start gap-6 mb-6">
                    <div className="w-16 h-16 flex items-center justify-center bg-accent/10 border-2 border-accent">
                      <Key className="h-8 w-8 text-accent" />
                    </div>
                    <div className="flex-1">
                      <h5 className="font-bold text-2xl mb-2">FULU Foundation</h5>
                      <p className="text-sm text-muted-foreground uppercase tracking-wide mb-4">
                        Foothill Unity for Liberty and Usability
                      </p>
                      <p className="text-muted-foreground leading-relaxed mb-4">
                        FULU Foundation fights for digital ownership rights and consumer rights, leading the Right to Repair movement to ensure you can fix what you own. Founded by Louis Rossmann and Kevin O'Reilly, FULU has achieved landmark legislation in Colorado and California, challenging manufacturer lockouts that affect farmers, hospitals, and everyday consumers.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="bg-secondary/30 p-4 border border-border">
                      <h6 className="font-bold mb-2 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-accent" />
                        Key Initiatives
                      </h6>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Right to Repair legislation</li>
                        <li>• Consumer Rights Wiki</li>
                        <li>• FULU Bounties program</li>
                        <li>• Repair Preservation Group</li>
                      </ul>
                    </div>
                    <div className="bg-secondary/30 p-4 border border-border">
                      <h6 className="font-bold mb-2 flex items-center gap-2">
                        <Users className="h-4 w-4 text-accent" />
                        Leadership
                      </h6>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>• Louis Rossmann (Founder)</li>
                        <li>• Kevin O'Reilly (Executive Director)</li>
                        <li>• Maria Palazzo (Operations)</li>
                        <li>• Kevin Yardley (Wiki Manager)</li>
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Button variant="default" size="sm" asChild>
                      <a href="https://fulu.org" target="_blank" rel="noopener noreferrer">
                        Visit FULU <ExternalLink className="h-3 w-3 ml-2" />
                      </a>
                    </Button>
                    <Button variant="outline" size="sm" asChild>
                      <a href="https://www.youtube.com/@rossmanngroup" target="_blank" rel="noopener noreferrer">
                        Louis Rossmann on YouTube <ExternalLink className="h-3 w-3 ml-2" />
                      </a>
                    </Button>
                  </div>
                </Card>
              </div>

              {/* Get Involved CTA */}
              <div className="text-center">
                <h4 className="font-serif text-xl font-bold mb-4">
                  Ready to Organize?
                </h4>
                <div className="flex flex-wrap gap-4 justify-center">
                  <Button variant="default" asChild>
                    <a
                      href="https://latenantsunion.org/en/join/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Join a Tenant Union
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a
                      href="https://latenantsunion.org/en/resources/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Know Your Rights
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* EMERGENCY PREPAREDNESS TAB */}
          {activeTab === "emergency" && (
            <div className="space-y-12">
              {/* Hero */}
              <div className="text-center max-w-3xl mx-auto">
                <h3 className="font-serif text-2xl md:text-3xl font-bold mb-4">
                  Stay Connected When It Matters Most
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Los Angeles faces earthquakes, wildfires, floods, and other
                  emergencies. Mesh networks and preparedness protocols ensure
                  you can communicate and respond when traditional
                  infrastructure fails.
                </p>
              </div>

              {/* Meshtastic Section */}
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <Wifi className="h-6 w-6 text-accent" />
                  <h4 className="font-serif text-xl font-bold">
                    Meshtastic Mesh Networks
                  </h4>
                </div>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Meshtastic is an open-source mesh network system for
                  off-grid communication using inexpensive LoRa radio
                  hardware. It enables encrypted messaging, tracking, and
                  basic communication in remote areas or during emergencies
                  when cellular networks are unavailable.
                </p>

                {/* Hardware Options */}
                <h5 className="font-bold mb-4">Hardware Options</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                  <Card className="p-6">
                    <h6 className="font-bold mb-2">Starter Kits</h6>
                    <p className="text-sm text-muted-foreground mb-3">
                      WisMesh RAK4631 or RAK3312 kits include everything to
                      get started. Pre-flashed firmware, modular design.
                    </p>
                    <p className="text-lg font-bold text-accent mb-3">
                      $25-$61
                    </p>
                    <Button variant="outline" size="sm" className="w-full" asChild>
                      <a
                        href="https://store.rakwireless.com/collections/meshtastic"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View Kits <ExternalLink className="h-3 w-3 ml-2" />
                      </a>
                    </Button>
                  </Card>

                  <Card className="p-6">
                    <h6 className="font-bold mb-2">Ready-to-Use Devices</h6>
                    <p className="text-sm text-muted-foreground mb-3">
                      WisMesh Pocket V2, WisMesh Tag, or WisMesh TAP with
                      OLED displays, GPS, and weatherproof enclosures.
                    </p>
                    <p className="text-lg font-bold text-accent mb-3">
                      $40-$110
                    </p>
                    <Button variant="outline" size="sm" className="w-full" asChild>
                      <a
                        href="https://store.rakwireless.com/collections/meshtastic"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Shop Devices <ExternalLink className="h-3 w-3 ml-2" />
                      </a>
                    </Button>
                  </Card>

                  <Card className="p-6">
                    <h6 className="font-bold mb-2">Range Extenders</h6>
                    <p className="text-sm text-muted-foreground mb-3">
                      WisMesh Repeater with solar panels and IP67
                      weatherproofing extends network coverage over large
                      areas.
                    </p>
                    <p className="text-lg font-bold text-accent mb-3">
                      Professional-grade
                    </p>
                    <Button variant="outline" size="sm" className="w-full" asChild>
                      <a
                        href="https://store.rakwireless.com/collections/meshtastic"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Learn More <ExternalLink className="h-3 w-3 ml-2" />
                      </a>
                    </Button>
                  </Card>
                </div>

                {/* Setup Guide */}
                <div className="bg-secondary/20 border border-border p-6 rounded-sm">
                  <h5 className="font-bold mb-4">Quick Setup Guide</h5>
                  <ol className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex items-start gap-3">
                      <span className="font-bold text-accent">1.</span>
                      <span>
                        Purchase compatible LoRa device from RAK Wireless or
                        other suppliers
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="font-bold text-accent">2.</span>
                      <span>
                        Download Meshtastic mobile app (iOS/Android) or use
                        web interface
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="font-bold text-accent">3.</span>
                      <span>
                        Connect device via Bluetooth and configure channel
                        settings
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="font-bold text-accent">4.</span>
                      <span>
                        Join or create mesh network with other users in your
                        area
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="font-bold text-accent">5.</span>
                      <span>
                        Test range and connectivity, add repeaters to extend
                        coverage
                      </span>
                    </li>
                  </ol>
                </div>
              </div>

              {/* LA Emergency Protocols */}
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <AlertTriangle className="h-6 w-6 text-accent" />
                  <h4 className="font-serif text-xl font-bold">
                    LA Emergency Protocols
                  </h4>
                </div>

                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="earthquake">
                    <AccordionTrigger className="text-left">
                      <div className="flex items-center gap-3">
                        <AlertTriangle className="h-5 w-5 text-accent" />
                        <span className="font-bold">
                          Earthquake Preparedness
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground space-y-3 pt-4">
                      <p>
                        <strong>Before:</strong> Secure heavy furniture,
                        create emergency kit, identify safe spots (under
                        sturdy tables, doorways).
                      </p>
                      <p>
                        <strong>During:</strong> Drop, Cover, Hold On. Stay
                        indoors if inside, move away from buildings if
                        outside.
                      </p>
                      <p>
                        <strong>After:</strong> Check for injuries, turn on
                        radio for tsunami warnings, expect aftershocks.
                      </p>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="wildfire">
                    <AccordionTrigger className="text-left">
                      <div className="flex items-center gap-3">
                        <Flame className="h-5 w-5 text-accent" />
                        <span className="font-bold">
                          Wildfire: Ready! Set! Go!
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground space-y-3 pt-4">
                      <p>
                        <strong>READY:</strong> Create defensible space (100+
                        feet), harden home with fire-resistant materials,
                        prepare emergency kit.
                      </p>
                      <p>
                        <strong>SET:</strong> Monitor fire danger levels,
                        stay aware of evacuation zones, pack essentials in
                        car.
                      </p>
                      <p>
                        <strong>GO:</strong> Evacuate immediately when
                        ordered. Don't wait—fires move faster than you think.
                      </p>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="flood">
                    <AccordionTrigger className="text-left">
                      <div className="flex items-center gap-3">
                        <Droplets className="h-5 w-5 text-accent" />
                        <span className="font-bold">
                          Flood & Mudslide Safety
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground space-y-3 pt-4">
                      <p>
                        Post-wildfire areas are especially vulnerable to
                        debris flows. Even light rain can trigger mudslides
                        on burned hillsides.
                      </p>
                      <p>
                        <strong>Warning signs:</strong> Rapid water rise,
                        unusual sounds (rumbling, trees cracking), sudden
                        decrease in stream flow.
                      </p>
                      <p>
                        <strong>Action:</strong> Move to higher ground
                        immediately. Never drive through flooded roads—turn
                        around, don't drown.
                      </p>
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="air-quality">
                    <AccordionTrigger className="text-left">
                      <div className="flex items-center gap-3">
                        <Wind className="h-5 w-5 text-accent" />
                        <span className="font-bold">Air Quality & Smoke</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground space-y-3 pt-4">
                      <p>
                        Wildfire smoke and urban air pollution pose serious
                        health risks, especially for children, elderly, and
                        those with respiratory conditions.
                      </p>
                      <p>
                        <strong>Monitor:</strong> Check AirNow.gov or Purple
                        Air for real-time air quality index (AQI).
                      </p>
                      <p>
                        <strong>Protect yourself:</strong> Stay indoors when
                        AQI &gt; 150, use HEPA air purifiers, wear N95 masks
                        if you must go outside.
                      </p>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>

              {/* SGV Superfund Sites */}
              <div className="bg-destructive/5 border-l-4 border-destructive p-6">
                <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  Know Your Hazards: SGV Superfund Sites
                </h4>
                <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                  The San Gabriel Valley contains <strong>four EPA Superfund
                  sites</strong> covering approximately <strong>170 square
                  miles</strong> of contaminated groundwater—one of the
                  largest groundwater contamination plumes in the United
                  States.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-bold mb-1">Affected Cities:</p>
                    <p className="text-muted-foreground">
                      El Monte, Azusa, Irwindale, Baldwin Park, West Covina,
                      La Puente, Industry, Alhambra, Arcadia, Monterey Park,
                      Temple City
                    </p>
                  </div>
                  <div>
                    <p className="font-bold mb-1">Contaminants:</p>
                    <p className="text-muted-foreground">
                      TCE, PCE, CTC (probable human carcinogens), industrial
                      solvents
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href="https://cumulis.epa.gov/supercpad/cursites/csitinfo.cfm?id=0901951"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      EPA Site Information{" "}
                      <ExternalLink className="h-3 w-3 ml-2" />
                    </a>
                  </Button>
                </div>
              </div>

              {/* Emergency Resources */}
              <div>
                <h4 className="font-bold mb-4">Emergency Resources</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Button variant="outline" className="h-auto py-4" asChild>
                    <a
                      href="https://ready.lacounty.gov/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-2"
                    >
                      <Globe className="h-6 w-6" />
                      <span className="text-xs">Ready LA County</span>
                    </a>
                  </Button>
                  <Button variant="outline" className="h-auto py-4" asChild>
                    <a
                      href="https://emergency.lacity.gov/readyla"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-2"
                    >
                      <FileText className="h-6 w-6" />
                      <span className="text-xs">LA Emergency Guide</span>
                    </a>
                  </Button>
                  <Button variant="outline" className="h-auto py-4" asChild>
                    <a
                      href="https://lafd.org/disaster-preparedness"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-2"
                    >
                      <Users className="h-6 w-6" />
                      <span className="text-xs">LAFD CERT Training</span>
                    </a>
                  </Button>
                  <Button variant="outline" className="h-auto py-4" asChild>
                    <a
                      href="https://lacounty.gov/emergency/preparedness/emergency-survival-guide/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-2"
                    >
                      <FileText className="h-6 w-6" />
                      <span className="text-xs">Survival Guide</span>
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* PRIVACY & SECURITY TAB */}
          {activeTab === "privacy" && (
            <div className="space-y-12">
              {/* Hero */}
              <div className="text-center max-w-3xl mx-auto">
                <h3 className="font-serif text-2xl md:text-3xl font-bold mb-4">
                  Protect Your Community, Protect Your Data
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Digital security is essential for organizers, activists, and
                  community members. These tools and practices help protect
                  your communications, data, and identity from surveillance
                  and threats.
                </p>
              </div>

              {/* Skill Level Selector */}
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => setPrivacyLevel("beginner")}
                  className={`px-6 py-3 text-sm font-medium uppercase tracking-wide transition-all ${
                    privacyLevel === "beginner"
                      ? "bg-accent text-accent-foreground"
                      : "bg-secondary text-secondary-foreground hover:bg-accent/20"
                  }`}
                >
                  Beginner
                </button>
                <button
                  onClick={() => setPrivacyLevel("intermediate")}
                  className={`px-6 py-3 text-sm font-medium uppercase tracking-wide transition-all ${
                    privacyLevel === "intermediate"
                      ? "bg-accent text-accent-foreground"
                      : "bg-secondary text-secondary-foreground hover:bg-accent/20"
                  }`}
                >
                  Intermediate
                </button>
                <button
                  onClick={() => setPrivacyLevel("advanced")}
                  className={`px-6 py-3 text-sm font-medium uppercase tracking-wide transition-all ${
                    privacyLevel === "advanced"
                      ? "bg-accent text-accent-foreground"
                      : "bg-secondary text-secondary-foreground hover:bg-accent/20"
                  }`}
                >
                  Advanced
                </button>
              </div>

              {/* Beginner Level */}
              {privacyLevel === "beginner" && (
                <div className="space-y-8">
                  {/* Secure Messaging */}
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <Phone className="h-6 w-6 text-accent" />
                      <h4 className="font-bold text-lg">Secure Messaging</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card className="p-6 border-accent/50">
                        <h5 className="font-bold mb-2">Signal (Recommended)</h5>
                        <p className="text-sm text-muted-foreground mb-4">
                          End-to-end encrypted messaging, calls, and video.
                          Open-source, easy to use, trusted by security
                          experts worldwide.
                        </p>
                        <Button variant="outline" size="sm" className="w-full" asChild>
                          <a
                            href="https://signal.org/"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Download Signal{" "}
                            <ExternalLink className="h-3 w-3 ml-2" />
                          </a>
                        </Button>
                      </Card>

                      <Card className="p-6">
                        <h5 className="font-bold mb-2">What to Avoid</h5>
                        <p className="text-sm text-muted-foreground mb-4">
                          SMS/text messages, Facebook Messenger, and WhatsApp
                          (Meta-owned) are not secure for organizing.
                        </p>
                        <p className="text-xs text-muted-foreground italic">
                          Use Signal or SimpleX for sensitive communications.
                        </p>
                      </Card>
                    </div>
                  </div>

                  {/* Password Security */}
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <Key className="h-6 w-6 text-accent" />
                      <h4 className="font-bold text-lg">Password Security</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <Card className="p-6">
                        <h5 className="font-bold mb-2">Bitwarden</h5>
                        <p className="text-sm text-muted-foreground mb-4">
                          Open-source, free password manager with cloud sync
                          and browser extensions.
                        </p>
                        <Button variant="outline" size="sm" className="w-full" asChild>
                          <a
                            href="https://bitwarden.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Get Bitwarden{" "}
                            <ExternalLink className="h-3 w-3 ml-2" />
                          </a>
                        </Button>
                      </Card>

                      <Card className="p-6">
                        <h5 className="font-bold mb-2">1Password</h5>
                        <p className="text-sm text-muted-foreground mb-4">
                          Premium password manager with family sharing and
                          advanced features.
                        </p>
                        <Button variant="outline" size="sm" className="w-full" asChild>
                          <a
                            href="https://1password.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Try 1Password{" "}
                            <ExternalLink className="h-3 w-3 ml-2" />
                          </a>
                        </Button>
                      </Card>

                      <Card className="p-6">
                        <h5 className="font-bold mb-2">KeePassXC</h5>
                        <p className="text-sm text-muted-foreground mb-4">
                          Offline password manager—no cloud, maximum privacy
                          for sensitive data.
                        </p>
                        <Button variant="outline" size="sm" className="w-full" asChild>
                          <a
                            href="https://keepassxc.org/"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Download KeePassXC{" "}
                            <ExternalLink className="h-3 w-3 ml-2" />
                          </a>
                        </Button>
                      </Card>
                    </div>
                    <div className="mt-4 bg-accent/5 border-l-4 border-accent p-4">
                      <p className="text-sm text-muted-foreground">
                        <strong>Pro tip:</strong> Enable two-factor
                        authentication (2FA) on all accounts. Use strong,
                        unique passwords (12+ characters) for each service.
                      </p>
                    </div>
                  </div>

                  {/* Device Security */}
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <Lock className="h-6 w-6 text-accent" />
                      <h4 className="font-bold text-lg">Device Security</h4>
                    </div>
                    <div className="bg-secondary/20 border border-border p-6 rounded-sm">
                      <h5 className="font-bold mb-4">Essential Checklist</h5>
                      <ul className="space-y-3 text-sm text-muted-foreground">
                        <li className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            className="mt-1"
                            id="encryption"
                          />
                          <label htmlFor="encryption">
                            <strong>Enable full-disk encryption</strong> on
                            all devices (FileVault for Mac, BitLocker for
                            Windows, built-in for iOS/Android)
                          </label>
                        </li>
                        <li className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            className="mt-1"
                            id="passcode"
                          />
                          <label htmlFor="passcode">
                            <strong>Use strong device passcodes</strong> (6+
                            digits, not patterns or simple PINs)
                          </label>
                        </li>
                        <li className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            className="mt-1"
                            id="updates"
                          />
                          <label htmlFor="updates">
                            <strong>Keep software updated</strong> — install
                            security patches promptly
                          </label>
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Web Browsing */}
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <Globe className="h-6 w-6 text-accent" />
                      <h4 className="font-bold text-lg">
                        Privacy-Focused Browsing
                      </h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card className="p-6">
                        <h5 className="font-bold mb-2">
                          Firefox (Hardened)
                        </h5>
                        <p className="text-sm text-muted-foreground mb-4">
                          Install uBlock Origin, Privacy Badger, and HTTPS
                          Everywhere extensions for maximum privacy.
                        </p>
                        <Button variant="outline" size="sm" className="w-full" asChild>
                          <a
                            href="https://www.mozilla.org/firefox/"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Get Firefox{" "}
                            <ExternalLink className="h-3 w-3 ml-2" />
                          </a>
                        </Button>
                      </Card>

                      <Card className="p-6">
                        <h5 className="font-bold mb-2">Brave Browser</h5>
                        <p className="text-sm text-muted-foreground mb-4">
                          Built-in ad/tracker blocking, privacy-first design,
                          Chromium-based for compatibility.
                        </p>
                        <Button variant="outline" size="sm" className="w-full" asChild>
                          <a
                            href="https://brave.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Try Brave <ExternalLink className="h-3 w-3 ml-2" />
                          </a>
                        </Button>
                      </Card>
                    </div>
                  </div>

                  {/* Grayjay - Platform-Free Video */}
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <Eye className="h-6 w-6 text-accent" />
                      <h4 className="font-bold text-lg">Platform-Free Video Watching</h4>
                    </div>
                    <Card className="p-8 border-accent/50">
                      <div className="flex items-start gap-6 mb-6">
                        <div className="w-16 h-16 flex items-center justify-center bg-accent/10 border-2 border-accent">
                          <Globe className="h-8 w-8 text-accent" />
                        </div>
                        <div className="flex-1">
                          <h5 className="font-bold text-2xl mb-2">Grayjay</h5>
                          <p className="text-sm text-muted-foreground uppercase tracking-wide mb-4">
                            Follow Creators, Not Platforms
                          </p>
                          <p className="text-muted-foreground leading-relaxed mb-4">
                            Grayjay is a video player and source aggregator developed by FUTO that combines content from YouTube, PeerTube, Twitch, Rumble, Odysee, and 40+ other platforms into one app. Watch your favorite creators without platform monopolies, algorithmic manipulation, or tracking. Your watch history stays on your device, and you retain full ownership and control over what you watch.
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div className="bg-secondary/30 p-4 border border-border">
                          <h6 className="font-bold mb-2 flex items-center gap-2">
                            <Shield className="h-4 w-4 text-accent" />
                            Privacy Features
                          </h6>
                          <ul className="text-sm text-muted-foreground space-y-1">
                            <li>• Locally stored watch history</li>
                            <li>• No tracking or data collection</li>
                            <li>• Open source (GitLab)</li>
                            <li>• Ad-free viewing experience</li>
                          </ul>
                        </div>
                        <div className="bg-secondary/30 p-4 border border-border">
                          <h6 className="font-bold mb-2 flex items-center gap-2">
                            <Users className="h-4 w-4 text-accent" />
                            Key Features
                          </h6>
                          <ul className="text-sm text-muted-foreground space-y-1">
                            <li>• Universal feed (all subscriptions)</li>
                            <li>• Offline playlists & downloads</li>
                            <li>• Background play & PiP</li>
                            <li>• FCast, Chromecast, Airplay</li>
                          </ul>
                        </div>
                      </div>

                      <div className="bg-accent/5 border-l-4 border-accent p-4 mb-4">
                        <p className="text-sm text-muted-foreground">
                          <strong>Why it matters:</strong> Grayjay empowers you to break free from platform monopolies and algorithmic manipulation. Follow creators across multiple platforms, support their work directly, and watch content on your terms without corporate surveillance.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <Button variant="default" size="sm" asChild>
                          <a href="https://grayjay.app" target="_blank" rel="noopener noreferrer">
                            Download Grayjay <ExternalLink className="h-3 w-3 ml-2" />
                          </a>
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                          <a href="https://grayjay.app/faq.html" target="_blank" rel="noopener noreferrer">
                            View FAQ <ExternalLink className="h-3 w-3 ml-2" />
                          </a>
                        </Button>
                      </div>
                    </Card>
                  </div>
                </div>
              )}

              {/* Intermediate Level */}
              {privacyLevel === "intermediate" && (
                <div className="space-y-8">
                  <div className="text-center text-muted-foreground mb-8">
                    <p>
                      You've mastered the basics. Now level up with VPNs,
                      encrypted file storage, and secure collaboration tools.
                    </p>
                  </div>

                  {/* VPNs */}
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <Shield className="h-6 w-6 text-accent" />
                      <h4 className="font-bold text-lg">
                        Virtual Private Networks (VPNs)
                      </h4>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      VPNs hide your IP address and encrypt internet traffic,
                      protecting your browsing from ISPs, governments, and
                      hackers.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <Card className="p-6">
                        <h5 className="font-bold mb-2">Mullvad VPN</h5>
                        <p className="text-sm text-muted-foreground mb-4">
                          Privacy-focused, anonymous payment options, no
                          logging policy.
                        </p>
                        <Button variant="outline" size="sm" className="w-full" asChild>
                          <a
                            href="https://mullvad.net/"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Try Mullvad{" "}
                            <ExternalLink className="h-3 w-3 ml-2" />
                          </a>
                        </Button>
                      </Card>

                      <Card className="p-6">
                        <h5 className="font-bold mb-2">ProtonVPN</h5>
                        <p className="text-sm text-muted-foreground mb-4">
                          From the ProtonMail team, Swiss privacy laws, free
                          tier available.
                        </p>
                        <Button variant="outline" size="sm" className="w-full" asChild>
                          <a
                            href="https://protonvpn.com/"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Get ProtonVPN{" "}
                            <ExternalLink className="h-3 w-3 ml-2" />
                          </a>
                        </Button>
                      </Card>

                      <Card className="p-6">
                        <h5 className="font-bold mb-2">IVPN</h5>
                        <p className="text-sm text-muted-foreground mb-4">
                          Transparent privacy practices, multi-hop
                          connections, no email required.
                        </p>
                        <Button variant="outline" size="sm" className="w-full" asChild>
                          <a
                            href="https://www.ivpn.net/"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Try IVPN <ExternalLink className="h-3 w-3 ml-2" />
                          </a>
                        </Button>
                      </Card>
                    </div>
                    <div className="mt-4 bg-destructive/5 border-l-4 border-destructive p-4">
                      <p className="text-sm text-muted-foreground">
                        <strong>Warning:</strong> Avoid free VPNs—they often
                        sell your data. Paid VPNs with no-logging policies are
                        essential for real privacy.
                      </p>
                    </div>
                  </div>

                  {/* Encrypted File Storage */}
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <FileText className="h-6 w-6 text-accent" />
                      <h4 className="font-bold text-lg">
                        Encrypted File Storage
                      </h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card className="p-6">
                        <h5 className="font-bold mb-2">ProtonDrive</h5>
                        <p className="text-sm text-muted-foreground mb-4">
                          End-to-end encrypted cloud storage from ProtonMail,
                          Swiss privacy laws.
                        </p>
                        <Button variant="outline" size="sm" className="w-full" asChild>
                          <a
                            href="https://proton.me/drive"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Try ProtonDrive{" "}
                            <ExternalLink className="h-3 w-3 ml-2" />
                          </a>
                        </Button>
                      </Card>

                      <Card className="p-6">
                        <h5 className="font-bold mb-2">
                          VeraCrypt (Local)
                        </h5>
                        <p className="text-sm text-muted-foreground mb-4">
                          Create encrypted containers on your computer for
                          maximum security—no cloud.
                        </p>
                        <Button variant="outline" size="sm" className="w-full" asChild>
                          <a
                            href="https://www.veracrypt.fr/"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Download VeraCrypt{" "}
                            <ExternalLink className="h-3 w-3 ml-2" />
                          </a>
                        </Button>
                      </Card>
                    </div>
                  </div>

                  {/* Metadata Awareness */}
                  <div className="bg-accent/5 border-l-4 border-accent p-6">
                    <h4 className="font-bold mb-4 flex items-center gap-2">
                      <Eye className="h-5 w-5 text-accent" />
                      Metadata Awareness
                    </h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      Photos and documents contain hidden metadata (location,
                      device info, timestamps) that can reveal sensitive
                      information. Strip metadata before sharing.
                    </p>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>
                        <strong>ExifTool:</strong> Command-line tool to view
                        and remove metadata
                      </li>
                      <li>
                        <strong>MAT2:</strong> Metadata Anonymisation Toolkit
                        for multiple file types
                      </li>
                      <li>
                        <strong>Disable GPS tagging:</strong> Turn off
                        location services for camera app during protests
                      </li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Advanced Level */}
              {privacyLevel === "advanced" && (
                <div className="space-y-8">
                  <div className="text-center text-muted-foreground mb-8">
                    <p>
                      Advanced operational security for high-risk organizing.
                      Threat modeling, compartmentalization, and legal
                      considerations.
                    </p>
                  </div>

                  {/* Threat Modeling */}
                  <div className="bg-secondary/20 border border-border p-6 rounded-sm">
                    <h4 className="font-bold text-lg mb-4">
                      Threat Modeling Framework
                    </h4>
                    <ol className="space-y-3 text-sm text-muted-foreground">
                      <li>
                        <strong>1. What are you protecting?</strong> Data,
                        communications, identities, physical safety
                      </li>
                      <li>
                        <strong>2. From whom?</strong> Law enforcement,
                        employers, far-right groups, hackers, surveillance
                        capitalism
                      </li>
                      <li>
                        <strong>3. How likely is each threat?</strong> Assess
                        probability based on your activities and adversaries
                      </li>
                      <li>
                        <strong>4. What are the consequences?</strong> Arrest,
                        job loss, doxxing, physical harm, community exposure
                      </li>
                      <li>
                        <strong>5. What resources can you invest?</strong>{" "}
                        Time, money, technical skill to implement protections
                      </li>
                    </ol>
                  </div>

                  {/* Compartmentalization */}
                  <div>
                    <h4 className="font-bold text-lg mb-4">
                      Compartmentalization Strategies
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card className="p-6">
                        <h5 className="font-bold mb-2">
                          Separate Identities
                        </h5>
                        <p className="text-sm text-muted-foreground">
                          Use different accounts, devices, and personas for
                          organizing vs. personal life. Prevent cross-linking
                          through browser fingerprinting and metadata.
                        </p>
                      </Card>

                      <Card className="p-6">
                        <h5 className="font-bold mb-2">
                          Need-to-Know Basis
                        </h5>
                        <p className="text-sm text-muted-foreground">
                          Limit information sharing within groups. Not
                          everyone needs to know all details—compartmentalize
                          to reduce exposure if one member is compromised.
                        </p>
                      </Card>
                    </div>
                  </div>

                  {/* Physical Security */}
                  <div className="bg-destructive/5 border-l-4 border-destructive p-6">
                    <h4 className="font-bold mb-4">Physical Security</h4>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>
                        <strong>Device seizure:</strong> Know your rights
                        during police encounters. Use strong encryption—don't
                        unlock devices under pressure.
                      </li>
                      <li>
                        <strong>Surveillance:</strong> Be aware of cameras,
                        facial recognition, and IMSI catchers (Stingrays) at
                        protests.
                      </li>
                      <li>
                        <strong>Social engineering:</strong> Train members to
                        recognize phishing, pretexting, and infiltration
                        attempts.
                      </li>
                    </ul>
                  </div>

                  {/* Legal Considerations */}
                  <div>
                    <h4 className="font-bold text-lg mb-4">
                      Legal Considerations
                    </h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      Understand your rights and legal obligations when
                      organizing. Have a lawyer's contact information ready,
                      and establish document retention policies for deleting
                      sensitive communications.
                    </p>
                    <Button variant="outline" asChild>
                      <a
                        href="https://www.eff.org/issues/know-your-rights"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        EFF: Know Your Rights{" "}
                        <ExternalLink className="h-3 w-3 ml-2" />
                      </a>
                    </Button>
                  </div>
                </div>
              )}

              {/* Additional Resources (All Levels) */}
              <div className="border-t border-border pt-8">
                <h4 className="font-bold mb-4">Additional Resources</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Button variant="outline" className="h-auto py-4" asChild>
                    <a
                      href="https://www.eff.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-2"
                    >
                      <Shield className="h-6 w-6" />
                      <span className="text-xs text-center">
                        Electronic Frontier Foundation
                      </span>
                    </a>
                  </Button>
                  <Button variant="outline" className="h-auto py-4" asChild>
                    <a
                      href="https://www.privacyguides.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-2"
                    >
                      <Eye className="h-6 w-6" />
                      <span className="text-xs text-center">
                        Privacy Guides
                      </span>
                    </a>
                  </Button>
                  <Button variant="outline" className="h-auto py-4" asChild>
                    <a
                      href="https://activistchecklist.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-2"
                    >
                      <FileText className="h-6 w-6" />
                      <span className="text-xs text-center">
                        Activist Checklist
                      </span>
                    </a>
                  </Button>
                  <Button variant="outline" className="h-auto py-4" asChild>
                    <a
                      href="https://activisthandbook.org/tools"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center gap-2"
                    >
                      <Globe className="h-6 w-6" />
                      <span className="text-xs text-center">
                        Activist Handbook
                      </span>
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* EMERGENCY CONTACTS DIRECTORY TAB */}
          {activeTab === "directory" && (
            <EmergencyDirectory />
          )}
        </div>
      </div>
    </section>
  );
}
