import { Button } from "@/components/ui/button";
import SGVCommunityHub from "@/components/SGVCommunityHub";
import {
  ArrowRight,
  BookOpen,
  Code,
  ExternalLink,
  Feather,
  Globe,
  Heart,
  Leaf,
  Menu,
  Microscope,
  Music,
  Palette,
  Search,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Sprout,
  Users,
  Wind,
} from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/contexts/CartContext";

type ResourceCategory =
  | "all"
  | "informed-shopping"
  | "citizen-science"
  | "community"
  | "emergency"
  | "foss"
  | "mindfulness"
  | "mutual-aid"
  | "creative-practice";

interface ResourceItem {
  title: string;
  description: string;
  category: ResourceCategory;
  icon: React.ReactNode;
  link?: string;
  linkLabel?: string;
  tags: string[];
  featured?: boolean;
}

const resources: ResourceItem[] = [
  // ─── INFORMED SHOPPING ───────────────────────────────────────
  {
    title: "EWG Skin Deep Cosmetics Database",
    description:
      "Search over 90,000 personal care products and their ingredient safety ratings. Science-backed hazard scores help you make informed choices about what goes on your body.",
    category: "informed-shopping",
    icon: <ShoppingCart className="h-5 w-5" />,
    link: "https://www.ewg.org/skindeep/",
    linkLabel: "Search Products",
    tags: ["cosmetics", "safety", "ingredients"],
  },
  {
    title: "EWG Tap Water Database",
    description:
      "Enter your zip code to see what contaminants are in your local tap water. Compares detected levels against health guidelines and EWG standards.",
    category: "informed-shopping",
    icon: <ShoppingCart className="h-5 w-5" />,
    link: "https://www.ewg.org/tapwater/",
    linkLabel: "Check Your Water",
    tags: ["water", "contaminants", "health"],
  },
  {
    title: "EWG Healthy Living App",
    description:
      "Scan product barcodes while shopping to instantly see safety ratings for food, personal care, and cleaning products. Free for iOS and Android.",
    category: "informed-shopping",
    icon: <ShoppingCart className="h-5 w-5" />,
    link: "https://www.ewg.org/apps/",
    linkLabel: "Download App",
    tags: ["app", "scanning", "ratings"],
  },
  {
    title: "Good On You — Ethical Fashion Ratings",
    description:
      "Rate and discover ethical fashion brands. Evaluates companies on labor practices, environmental impact, and animal welfare with easy-to-understand scores.",
    category: "informed-shopping",
    icon: <ShoppingCart className="h-5 w-5" />,
    link: "https://goodonyou.eco/",
    linkLabel: "Rate Brands",
    tags: ["fashion", "ethical", "sustainability"],
  },
  {
    title: "Ethical Consumer",
    description:
      "Independent, research-based ethical shopping guides covering 100+ product categories. Compare brands on environmental, social, and governance criteria.",
    category: "informed-shopping",
    icon: <ShoppingCart className="h-5 w-5" />,
    link: "https://www.ethicalconsumer.org/",
    linkLabel: "Browse Guides",
    tags: ["ethical", "research", "guides"],
  },
  {
    title: "Buycott — Vote With Your Wallet",
    description:
      "Scan product barcodes to trace them back to parent companies and see if they align with your values. Join campaigns to support or avoid specific corporate practices.",
    category: "informed-shopping",
    icon: <ShoppingCart className="h-5 w-5" />,
    link: "https://www.buycott.com/",
    linkLabel: "Learn More",
    tags: ["boycott", "corporate", "transparency"],
  },
  {
    title: "The Good Shopping Guide",
    description:
      "Compare thousands of brands across ethical ratings tables. Research covers environmental track records, animal welfare, and human rights issues for informed purchasing.",
    category: "informed-shopping",
    icon: <ShoppingCart className="h-5 w-5" />,
    link: "https://thegoodshoppingguide.com/",
    linkLabel: "Compare Brands",
    tags: ["brands", "comparison", "ethics"],
  },
  {
    title: "DoneGood — Shop With Purpose",
    description:
      "A marketplace and browser extension that redirects your everyday purchases to companies that are good for people and the planet. Discover certified B Corps and social enterprises.",
    category: "informed-shopping",
    icon: <ShoppingCart className="h-5 w-5" />,
    link: "https://donegood.co/",
    linkLabel: "Shop Consciously",
    tags: ["B-Corp", "social-enterprise", "marketplace"],
  },
  {
    title: "Open Food Facts",
    description:
      "A free, open database of food products from around the world. Check ingredients, additives, allergens, and nutritional information. Scan barcodes with the free app.",
    category: "informed-shopping",
    icon: <ShoppingCart className="h-5 w-5" />,
    link: "https://world.openfoodfacts.org/",
    linkLabel: "Search Foods",
    tags: ["food", "ingredients", "open-data"],
  },

  // ─── CITIZEN SCIENCE ─────────────────────────────────────────
  {
    title: "iNaturalist",
    description:
      "One of the world's most popular citizen science platforms. Record observations of plants, animals, and fungi. AI-powered identification helps you learn while contributing to global biodiversity research.",
    category: "citizen-science",
    icon: <Microscope className="h-5 w-5" />,
    link: "https://www.inaturalist.org/",
    linkLabel: "Start Observing",
    tags: ["biodiversity", "nature", "identification"],
  },
  {
    title: "Zooniverse",
    description:
      "The world's largest platform for people-powered research. Contribute to real scientific projects in astronomy, ecology, history, and more — no special skills required.",
    category: "citizen-science",
    icon: <Microscope className="h-5 w-5" />,
    link: "https://www.zooniverse.org/",
    linkLabel: "Explore Projects",
    tags: ["research", "volunteer", "multi-discipline"],
  },
  {
    title: "eBird — Cornell Lab of Ornithology",
    description:
      "Log your bird sightings and contribute to one of the largest biodiversity databases in the world. Real-time maps, hotspot guides, and species alerts for birders of all levels.",
    category: "citizen-science",
    icon: <Microscope className="h-5 w-5" />,
    link: "https://ebird.org/",
    linkLabel: "Log Sightings",
    tags: ["birds", "ornithology", "tracking"],
  },
  {
    title: "GLOBE Observer — NASA",
    description:
      "Collect environmental observations for NASA scientists. Measure clouds, land cover, trees, and mosquito habitats. Your data helps validate satellite measurements.",
    category: "citizen-science",
    icon: <Microscope className="h-5 w-5" />,
    link: "https://observer.globe.gov/",
    linkLabel: "Join GLOBE",
    tags: ["NASA", "environment", "satellite"],
  },
  {
    title: "SciStarter — Citizen Science Project Finder",
    description:
      "Discover over 3,000 citizen science projects you can join. Filter by topic, location, and activity type. Perfect for finding projects that match your interests and schedule.",
    category: "citizen-science",
    icon: <Microscope className="h-5 w-5" />,
    link: "https://scistarter.org/",
    linkLabel: "Find Projects",
    tags: ["directory", "projects", "discovery"],
  },
  {
    title: "Merlin Bird ID — Cornell Lab",
    description:
      "Free app that identifies birds by sight or sound. Point your phone at a bird or record its song and get instant identification powered by machine learning.",
    category: "citizen-science",
    icon: <Microscope className="h-5 w-5" />,
    link: "https://merlin.allaboutbirds.org/",
    linkLabel: "Download App",
    tags: ["birds", "identification", "AI"],
  },
  {
    title: "CoCoRaHS — Community Weather Network",
    description:
      "Community Collaborative Rain, Hail & Snow Network. Measure and report daily precipitation from your backyard. Data is used by the National Weather Service and researchers.",
    category: "citizen-science",
    icon: <Microscope className="h-5 w-5" />,
    link: "https://www.cocorahs.org/",
    linkLabel: "Join Network",
    tags: ["weather", "precipitation", "community"],
  },
  {
    title: "Galaxy Zoo — Classify Galaxies",
    description:
      "Help astronomers classify millions of galaxies captured by the Hubble Space Telescope. Your classifications help scientists understand how galaxies form and evolve.",
    category: "citizen-science",
    icon: <Microscope className="h-5 w-5" />,
    link: "https://www.zooniverse.org/projects/zookeeper/galaxy-zoo",
    linkLabel: "Classify Galaxies",
    tags: ["astronomy", "galaxies", "classification"],
  },
  {
    title: "Foldit — Protein Folding Game",
    description:
      "Solve puzzles to help scientists understand protein folding — a key challenge in medicine and biology. Players have made real scientific discoveries through gameplay.",
    category: "citizen-science",
    icon: <Microscope className="h-5 w-5" />,
    link: "https://fold.it/",
    linkLabel: "Play & Discover",
    tags: ["biology", "proteins", "game"],
  },
  {
    title: "OpenFarm — Crop Growing Database",
    description:
      "A free and open database for growing food. Find growing guides for hundreds of crops, share your own knowledge, and connect with growers in your climate zone.",
    category: "citizen-science",
    icon: <Leaf className="h-5 w-5" />,
    link: "https://openfarm.cc/",
    linkLabel: "Explore Crops",
    tags: ["farming", "food", "open-data"],
  },
  {
    title: "CalEnviroScreen — Environmental Justice Mapping",
    description:
      "California's environmental justice screening tool. Identify communities most burdened by pollution and least able to respond. Essential for SGV environmental advocacy.",
    category: "citizen-science",
    icon: <Leaf className="h-5 w-5" />,
    link: "https://oehha.ca.gov/calenviroscreen",
    linkLabel: "View Screenings",
    tags: ["California", "environmental-justice", "mapping"],
    featured: true,
  },

  // ─── FREE COMMUNITY RESOURCES ────────────────────────────────
  {
    title: "LAPL Memory Lab",
    description:
      "Free digitization services at the Los Angeles Public Library. Convert your old photos, slides, VHS tapes, and audio cassettes to digital formats — completely free for LA residents.",
    category: "community",
    icon: <Users className="h-5 w-5" />,
    link: "https://www.lapl.org/memorylab",
    linkLabel: "Book a Session",
    tags: ["LAPL", "digitization", "free"],
  },
  {
    title: "Boycat.io",
    description:
      "Community-driven tech platform providing accessible tools and resources. Connecting creators, builders, and community members through open technology.",
    category: "community",
    icon: <Users className="h-5 w-5" />,
    link: "https://www.boycat.io/",
    linkLabel: "Explore",
    tags: ["tech", "community", "tools"],
  },
  {
    title: "Khan Academy",
    description:
      "World-class education for anyone, anywhere — completely free. Courses in math, science, computing, economics, arts, and more with personalized learning paths.",
    category: "community",
    icon: <BookOpen className="h-5 w-5" />,
    link: "https://www.khanacademy.org/",
    linkLabel: "Start Learning",
    tags: ["education", "free", "courses"],
  },
  {
    title: "Internet Archive & Wayback Machine",
    description:
      "A digital library of millions of free books, movies, software, music, and websites. The Wayback Machine preserves the history of the internet for everyone.",
    category: "community",
    icon: <BookOpen className="h-5 w-5" />,
    link: "https://archive.org/",
    linkLabel: "Browse Archive",
    tags: ["library", "digital", "preservation"],
  },
  {
    title: "DigitalLearn.org",
    description:
      "Free, self-paced digital literacy courses from the Public Library Association. Learn computer basics, internet skills, job searching online, and more.",
    category: "community",
    icon: <BookOpen className="h-5 w-5" />,
    link: "https://www.digitallearn.org/",
    linkLabel: "Take a Course",
    tags: ["digital-literacy", "free", "self-paced"],
  },
  {
    title: "OER Commons — Open Educational Resources",
    description:
      "A public digital library of free teaching and learning materials. Explore, create, and collaborate with educators worldwide to access quality education resources.",
    category: "community",
    icon: <BookOpen className="h-5 w-5" />,
    link: "https://www.oercommons.org/",
    linkLabel: "Browse Resources",
    tags: ["education", "open", "teaching"],
  },
  {
    title: "Mutual Aid Hub",
    description:
      "Find mutual aid networks and community self-support projects near you. Search by location to connect with neighbors offering and requesting help.",
    category: "community",
    icon: <Heart className="h-5 w-5" />,
    link: "https://www.mutualaidhub.org/",
    linkLabel: "Find Networks",
    tags: ["mutual-aid", "local", "support"],
  },
  {
    title: "Little Free Library — Locate a Library",
    description:
      "Find the nearest Little Free Library to take a book, leave a book, or start your own. A global network of community book exchanges fostering literacy and neighborhood connection.",
    category: "community",
    icon: <BookOpen className="h-5 w-5" />,
    link: "https://littlefreelibrary.org/ourmap/",
    linkLabel: "Find a Library",
    tags: ["books", "neighborhood", "literacy"],
  },
  {
    title: "Tool Library Network",
    description:
      "Borrow tools instead of buying them. Tool libraries reduce consumption, build community, and give everyone access to the tools they need for home repair, gardening, and creative projects.",
    category: "community",
    icon: <Users className="h-5 w-5" />,
    link: "https://localtools.org/find/",
    linkLabel: "Find a Tool Library",
    tags: ["tools", "sharing", "sustainability"],
  },
  {
    title: "Repair Café — Fix Things Together",
    description:
      "Free community repair events where volunteers help fix broken items — electronics, clothing, furniture, and more. Reduces waste and builds repair skills in your community.",
    category: "community",
    icon: <Users className="h-5 w-5" />,
    link: "https://www.repaircafe.org/en/visit/",
    linkLabel: "Find a Café",
    tags: ["repair", "sustainability", "skills"],
  },
  {
    title: "Loomio — Cooperative Decision Making",
    description:
      "Open-source platform for collaborative decision-making. Built for cooperatives, nonprofits, and community groups. Host discussions, vote on proposals, and build consensus online.",
    category: "community",
    icon: <Users className="h-5 w-5" />,
    link: "https://www.loomio.com/",
    linkLabel: "Try Loomio",
    tags: ["decision-making", "cooperative", "organizing"],
  },

  // ─── EMERGENCY PREPAREDNESS ──────────────────────────────────
  {
    title: "Ready.gov — FEMA Preparedness",
    description:
      "The official U.S. government resource for emergency preparedness. Build a kit, make a plan, and stay informed about disasters. Download the FEMA app for real-time alerts.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://www.ready.gov/",
    linkLabel: "Get Prepared",
    tags: ["FEMA", "preparedness", "planning"],
  },
  {
    title: "American Red Cross — Emergency Prep",
    description:
      "Comprehensive emergency resource library with guides for wildfires, earthquakes, floods, and more. Includes first aid training, shelter locator, and blood donation info.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://www.redcross.org/get-help/how-to-prepare-for-emergencies.html",
    linkLabel: "Browse Guides",
    tags: ["Red Cross", "first-aid", "shelter"],
  },
  {
    title: "AirNow — Air Quality Index",
    description:
      "Real-time air quality data from the EPA. Check current and forecasted AQI for your area, get health recommendations, and sign up for air quality alerts — critical during wildfire season.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://www.airnow.gov/",
    linkLabel: "Check Air Quality",
    tags: ["air-quality", "EPA", "wildfire"],
  },
  {
    title: "PurpleAir — Community Air Sensors",
    description:
      "Real-time air quality data from community-owned sensors. More granular than government monitors, especially useful during wildfires. View the live map to find sensors near you.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://www.purpleair.com/",
    linkLabel: "View Map",
    tags: ["air-quality", "sensors", "community"],
  },
  {
    title: "CERT — Community Emergency Response Team",
    description:
      "Free training program that teaches civilians basic disaster response skills: fire safety, light search and rescue, team organization, and disaster medical operations.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://www.ready.gov/cert",
    linkLabel: "Find Training",
    tags: ["training", "volunteer", "response"],
  },
  {
    title: "DisasterAssistance.gov",
    description:
      "Apply for federal disaster assistance online. Find information about available aid programs, check application status, and locate local disaster recovery centers.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://www.disasterassistance.gov/",
    linkLabel: "Apply for Aid",
    tags: ["federal", "assistance", "recovery"],
  },
  {
    title: "Climate Resilience Toolkit",
    description:
      "A curated collection of tools and resources for understanding and preparing for climate-related challenges. Case studies, data, and planning frameworks for communities.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://toolkit.climate.gov/",
    linkLabel: "Explore Toolkit",
    tags: ["climate", "resilience", "planning"],
  },
  {
    title: "ShakeAlert — USGS Earthquake Early Warning",
    description:
      "The USGS earthquake early warning system for the West Coast. Receive seconds of advance warning before shaking arrives. Download the MyShake or QuakeAlertUSA app.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://www.shakealert.org/",
    linkLabel: "Get the App",
    tags: ["earthquake", "USGS", "early-warning"],
    featured: true,
  },
  {
    title: "LA County Emergency Preparedness",
    description:
      "Official Los Angeles County emergency preparedness portal. Evacuation zones, shelter locations, disaster resources, and sign up for Wireless Emergency Alerts specific to your area.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://lacounty.gov/emergency/",
    linkLabel: "Prepare Now",
    tags: ["LA County", "evacuation", "alerts"],
  },
  {
    title: "USGS Earthquake Hazards Program",
    description:
      "Real-time earthquake data, hazard maps, and historical seismicity for California and the world. Essential for understanding SGV's seismic risk and fault proximity.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://earthquake.usgs.gov/",
    linkLabel: "View Hazards",
    tags: ["earthquake", "seismic", "California"],
  },

  // ─── FREE & OPEN SOURCE SOFTWARE ─────────────────────────────
  {
    title: "FossifyOrg — Mobile FOSS Apps",
    description:
      "A collection of free and open-source mobile applications for everyday use — gallery, calendar, contacts, file manager, and more. Privacy-respecting alternatives to proprietary apps.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://github.com/orgs/FossifyOrg/repositories",
    linkLabel: "View Repositories",
    tags: ["mobile", "apps", "privacy"],
  },
  {
    title: "LibreOffice",
    description:
      "The leading free and open-source office suite. Full-featured word processor, spreadsheet, presentation, and drawing tools compatible with Microsoft Office formats.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://www.libreoffice.org/",
    linkLabel: "Download Free",
    tags: ["office", "documents", "productivity"],
  },
  {
    title: "Signal — Encrypted Messaging",
    description:
      "State-of-the-art end-to-end encrypted messaging and calling. Open source, no ads, no trackers. Used by journalists, activists, and privacy-conscious individuals worldwide.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://signal.org/",
    linkLabel: "Get Signal",
    tags: ["messaging", "encryption", "privacy"],
  },
  {
    title: "Firefox — Privacy-First Browser",
    description:
      "The independent, open-source web browser from Mozilla. Built-in tracking protection, customizable with extensions, and committed to keeping the internet open and accessible.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://www.mozilla.org/firefox/",
    linkLabel: "Download Firefox",
    tags: ["browser", "privacy", "Mozilla"],
  },
  {
    title: "Blender — 3D Creation Suite",
    description:
      "Professional-grade 3D modeling, animation, rendering, and video editing — completely free. Used by studios, artists, and hobbyists for everything from film VFX to game assets.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://www.blender.org/",
    linkLabel: "Download Blender",
    tags: ["3D", "animation", "creative"],
  },
  {
    title: "GIMP — Image Editor",
    description:
      "A free and open-source image editor for photo retouching, image composition, and graphic design. A powerful alternative to Photoshop with extensive plugin support.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://www.gimp.org/",
    linkLabel: "Download GIMP",
    tags: ["image", "editing", "design"],
  },
  {
    title: "Audacity — Audio Editor",
    description:
      "Free, open-source audio recording and editing software. Record live audio, convert tapes and records, edit sound files, and mix tracks for podcasts, music, and more.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://www.audacityteam.org/",
    linkLabel: "Download Audacity",
    tags: ["audio", "recording", "music"],
  },
  {
    title: "Nextcloud — Self-Hosted Cloud",
    description:
      "Host your own cloud storage, calendar, contacts, and collaboration tools. Full control over your data with no subscription fees. Enterprise-grade features for individuals and teams.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://nextcloud.com/",
    linkLabel: "Get Nextcloud",
    tags: ["cloud", "storage", "self-hosted"],
  },
  {
    title: "AFFiNE — Open Source Knowledge Base",
    description:
      "A privacy-first, open-source alternative to Notion. Build your personal knowledge base with markdown, whiteboards, and databases. Recommended for the AlignFlow journaling practice.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://github.com/toeverything/AFFiNE",
    linkLabel: "View on GitHub",
    tags: ["knowledge-base", "markdown", "journaling"],
  },
  {
    title: "OpenStreetMap — Community Maps",
    description:
      "A free, editable map of the entire world built by volunteers. Use it, contribute to it, and build applications on top of it — the Wikipedia of maps.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://www.openstreetmap.org/",
    linkLabel: "Explore Map",
    tags: ["maps", "community", "geographic"],
  },
  {
    title: "Tor Browser — Anonymous Browsing",
    description:
      "Browse the internet anonymously and bypass censorship. Tor routes your traffic through multiple servers worldwide, protecting your identity and location from surveillance.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://www.torproject.org/",
    linkLabel: "Download Tor",
    tags: ["anonymity", "privacy", "censorship"],
  },
  {
    title: "KeePassXC — Password Manager",
    description:
      "A free, open-source, cross-platform password manager. Store all your passwords in an encrypted local database — no cloud required, no subscription, no data collection.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://keepassxc.org/",
    linkLabel: "Download Free",
    tags: ["passwords", "security", "encryption"],
  },
  {
    title: "Obsidian — Markdown Knowledge Graph",
    description:
      "A powerful markdown-based note-taking app that stores everything locally. Build a personal knowledge graph, link ideas together, and use community plugins to extend functionality.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://obsidian.md/",
    linkLabel: "Download Obsidian",
    tags: ["notes", "markdown", "knowledge-graph"],
  },
  {
    title: "Standard Notes — Encrypted Notes",
    description:
      "A free, open-source, end-to-end encrypted notes app. Your notes are private, secure, and accessible across all your devices. Syncs without ever seeing your content.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://standardnotes.com/",
    linkLabel: "Get Standard Notes",
    tags: ["notes", "encryption", "privacy"],
  },
  {
    title: "VLC — Universal Media Player",
    description:
      "The free, open-source media player that plays virtually every audio and video format. No codecs needed, no tracking, no ads. Works on every platform.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://www.videolan.org/vlc/",
    linkLabel: "Download VLC",
    tags: ["media", "video", "audio"],
  },

  // ─── MINDFULNESS ─────────────────────────────────────────────
  {
    title: "84-Day AlignFlow Journey",
    description:
      "Our signature mindfulness program — 84 days of guided prompts, creative activities, emotional check-ins, and reflective practices designed to cultivate presence and flow state.",
    category: "mindfulness",
    icon: <Sprout className="h-5 w-5" />,
    link: "/resources",
    linkLabel: "Start Your Journey",
    tags: ["alignflow", "84-day", "journey"],
    featured: true,
  },
  {
    title: "Recommended Reading",
    description:
      "Core texts that inform our practice: The Four Agreements (Don Miguel Ruiz), The Creative Act (Rick Rubin), The Dead Emcee Scrolls (Saul Williams), Freedom is a Constant Struggle (Angela Davis), The Alchemist (Paulo Coelho).",
    category: "mindfulness",
    icon: <BookOpen className="h-5 w-5" />,
    tags: ["books", "reading", "philosophy"],
  },
  {
    title: "Insight Timer — Free Meditation App",
    description:
      "The world's largest free meditation app with 150,000+ guided meditations, music tracks, and talks. Includes a timer for silent practice, sleep meditations, and courses from world-renowned teachers.",
    category: "mindfulness",
    icon: <Sprout className="h-5 w-5" />,
    link: "https://insighttimer.com/",
    linkLabel: "Download Free",
    tags: ["meditation", "app", "guided"],
  },
  {
    title: "Wim Hof Breathing Method",
    description:
      "The foundational breathwork technique combining controlled hyperventilation, breath retention, and cold exposure. Backed by scientific research for stress reduction, immune function, and mental clarity.",
    category: "mindfulness",
    icon: <Wind className="h-5 w-5" />,
    link: "https://www.wimhofmethod.com/breathing-exercises",
    linkLabel: "Learn the Method",
    tags: ["breathwork", "cold-exposure", "science-backed"],
  },
  {
    title: "Box Breathing — Navy SEAL Technique",
    description:
      "A simple 4-4-4-4 breath pattern used by Navy SEALs and first responders to regulate the nervous system under stress. Inhale 4 counts, hold 4, exhale 4, hold 4. Practice for 5 minutes daily.",
    category: "mindfulness",
    icon: <Wind className="h-5 w-5" />,
    link: "https://www.healthline.com/health/box-breathing",
    linkLabel: "Learn Box Breathing",
    tags: ["breathwork", "stress", "nervous-system"],
  },
  {
    title: "Somatic Experiencing — Peter Levine",
    description:
      "A body-oriented approach to healing trauma developed by Dr. Peter Levine. SE works with physical sensations to release stored trauma from the nervous system — foundational to the AlignFlow practice.",
    category: "mindfulness",
    icon: <Sprout className="h-5 w-5" />,
    link: "https://traumahealing.org/",
    linkLabel: "Learn More",
    tags: ["trauma", "somatic", "nervous-system"],
  },
  {
    title: "Tara Brach — RAIN Meditation",
    description:
      "Tara Brach's RAIN practice: Recognize, Allow, Investigate, Nurture. A mindfulness technique for working with difficult emotions. Free guided meditations and dharma talks available.",
    category: "mindfulness",
    icon: <Sprout className="h-5 w-5" />,
    link: "https://www.tarabrach.com/rain/",
    linkLabel: "Practice RAIN",
    tags: ["meditation", "emotions", "RAIN"],
  },
  {
    title: "The Work of Byron Katie",
    description:
      "A method of self-inquiry that questions stressful thoughts through four questions and a turnaround. Free worksheets, videos, and a Judge-Your-Neighbor worksheet available at thework.com.",
    category: "mindfulness",
    icon: <Sprout className="h-5 w-5" />,
    link: "https://thework.com/",
    linkLabel: "Do The Work",
    tags: ["inquiry", "thoughts", "self-investigation"],
  },
  {
    title: "Nadi Shodhana — Alternate Nostril Breathing",
    description:
      "A pranayama technique from the yogic tradition that balances the left and right hemispheres of the brain. Reduces anxiety, improves focus, and prepares the mind for meditation.",
    category: "mindfulness",
    icon: <Wind className="h-5 w-5" />,
    link: "https://www.yogajournal.com/poses/types/pranayama/nadi-shodhana-pranayama/",
    linkLabel: "Learn the Practice",
    tags: ["pranayama", "yoga", "balance"],
  },
  {
    title: "Journaling for Clarity — Morning Pages",
    description:
      "Julia Cameron's Morning Pages practice from The Artist's Way: three pages of longhand stream-of-consciousness writing every morning. Clears mental clutter and unlocks creative insight.",
    category: "mindfulness",
    icon: <BookOpen className="h-5 w-5" />,
    link: "https://juliacameronlive.com/basic-tools/morning-pages/",
    linkLabel: "Start Morning Pages",
    tags: ["journaling", "creativity", "morning-practice"],
  },
  {
    title: "Loving-Kindness Meditation (Metta)",
    description:
      "A traditional Buddhist meditation practice of cultivating unconditional goodwill toward oneself and others. Research shows it increases positive emotions, reduces bias, and builds resilience.",
    category: "mindfulness",
    icon: <Heart className="h-5 w-5" />,
    link: "https://www.contemplativemind.org/practices/tree/loving-kindness",
    linkLabel: "Learn Metta",
    tags: ["meditation", "compassion", "Buddhist"],
  },
  {
    title: "Headspace — Guided Meditation",
    description:
      "A leading meditation and mindfulness app with structured courses for beginners and advanced practitioners. Offers free basics courses and specialized content for sleep, focus, and stress.",
    category: "mindfulness",
    icon: <Sprout className="h-5 w-5" />,
    link: "https://www.headspace.com/",
    linkLabel: "Try Free",
    tags: ["meditation", "app", "beginner-friendly"],
  },
  {
    title: "Non-Violent Communication — Marshall Rosenberg",
    description:
      "NVC is a communication framework that connects us to our needs and the needs of others. Essential for community organizing, conflict resolution, and authentic self-expression.",
    category: "mindfulness",
    icon: <Users className="h-5 w-5" />,
    link: "https://www.cnvc.org/learn-nvc/what-is-nvc",
    linkLabel: "Learn NVC",
    tags: ["communication", "conflict", "community"],
  },

  // ─── MUTUAL AID ──────────────────────────────────────────────
  {
    title: "VisionSt48 Mutual Aid Fund",
    description:
      "A percentage of all VisionSt48 proceeds supports community mutual aid. Funds go directly to disaster recovery, food security, and educational access in the SGV.",
    category: "mutual-aid",
    icon: <Heart className="h-5 w-5" />,
    link: "https://ko-fi.com/48axiom",
    linkLabel: "Support on Ko-fi",
    tags: ["fund", "support", "SGV"],
    featured: true,
  },
  {
    title: "Gift Economy & Sharing Resources",
    description:
      "Learn about gift economy principles and how VisionSt48 integrates mutual aid into our business model — because community resilience starts with generosity.",
    category: "mutual-aid",
    icon: <Heart className="h-5 w-5" />,
    tags: ["gift-economy", "sharing", "generosity"],
  },
  {
    title: "Food Not Bombs — Free Food Sharing",
    description:
      "An international movement that recovers food that would otherwise be discarded and shares free vegetarian meals with anyone who is hungry. Find or start a chapter in your area.",
    category: "mutual-aid",
    icon: <Heart className="h-5 w-5" />,
    link: "https://foodnotbombs.net/new_site/",
    linkLabel: "Find a Chapter",
    tags: ["food", "sharing", "anti-hunger"],
  },
  {
    title: "Mutual Aid Disaster Relief",
    description:
      "A grassroots disaster relief network operating on principles of solidarity, not charity. Connects communities affected by disasters with resources and support from other communities.",
    category: "mutual-aid",
    icon: <Heart className="h-5 w-5" />,
    link: "https://mutualaiddisasterrelief.org/",
    linkLabel: "Get Involved",
    tags: ["disaster", "solidarity", "grassroots"],
  },
  {
    title: "Buy Nothing Project",
    description:
      "Hyperlocal gift economies where neighbors give and receive freely. Join your local Buy Nothing group to share items, skills, and time without money changing hands.",
    category: "mutual-aid",
    icon: <Heart className="h-5 w-5" />,
    link: "https://buynothingproject.org/",
    linkLabel: "Find Your Group",
    tags: ["gifting", "local", "zero-waste"],
  },
  {
    title: "SGV Mutual Aid Network",
    description:
      "Community-organized mutual aid serving the San Gabriel Valley. Connects neighbors with food, supplies, transportation, and support. Building resilience from the ground up.",
    category: "mutual-aid",
    icon: <Heart className="h-5 w-5" />,
    link: "https://www.instagram.com/sgvmutualaid/",
    linkLabel: "Follow & Connect",
    tags: ["SGV", "local", "community"],
    featured: true,
  },
  {
    title: "SELC — Sustainable Economies Law Center",
    description:
      "Legal resources for cooperative businesses, community land trusts, and alternative economic models. Free guides on starting worker cooperatives and community-owned enterprises.",
    category: "mutual-aid",
    icon: <Users className="h-5 w-5" />,
    link: "https://www.theselc.org/",
    linkLabel: "Access Resources",
    tags: ["legal", "cooperative", "economy"],
  },

  // ─── CREATIVE PRACTICE ───────────────────────────────────────
  {
    title: "The Creative Act — Rick Rubin",
    description:
      "Rick Rubin's meditation on creativity as a spiritual practice. The book reframes the creative process as a way of connecting to the universe, not just producing output. Core CC reading.",
    category: "creative-practice",
    icon: <Palette className="h-5 w-5" />,
    link: "https://www.penguinrandomhouse.com/books/717356/the-creative-act-by-rick-rubin/",
    linkLabel: "Get the Book",
    tags: ["creativity", "spirituality", "process"],
    featured: true,
  },
  {
    title: "The Artist's Way — Julia Cameron",
    description:
      "A 12-week course in discovering and recovering your creative self. Morning Pages and Artist Dates are the two core tools. Foundational for anyone integrating creativity into daily practice.",
    category: "creative-practice",
    icon: <Palette className="h-5 w-5" />,
    link: "https://juliacameronlive.com/",
    linkLabel: "Start the Course",
    tags: ["creativity", "recovery", "12-week"],
  },
  {
    title: "The Dead Emcee Scrolls — Saul Williams",
    description:
      "A collection of poetry and prose that merges hip-hop aesthetics with mysticism, activism, and self-discovery. Saul Williams' work is a direct influence on the VisionSt48 voice and vision.",
    category: "creative-practice",
    icon: <Feather className="h-5 w-5" />,
    link: "https://www.saulwilliams.com/",
    linkLabel: "Explore Saul's Work",
    tags: ["poetry", "hip-hop", "mysticism"],
  },
  {
    title: "Bandcamp — Support Independent Artists",
    description:
      "A music platform where artists keep 80–85% of revenue. Discover and directly support independent musicians, especially those making music that matters — jazz, hip-hop, experimental, and beyond.",
    category: "creative-practice",
    icon: <Music className="h-5 w-5" />,
    link: "https://bandcamp.com/",
    linkLabel: "Discover Music",
    tags: ["music", "independent", "artists"],
  },
  {
    title: "Itch.io — Independent Games & Zines",
    description:
      "An open marketplace for independent digital creators. Find and support indie games, zines, comics, and interactive art. A community-first alternative to corporate platforms.",
    category: "creative-practice",
    icon: <Palette className="h-5 w-5" />,
    link: "https://itch.io/",
    linkLabel: "Explore Itch.io",
    tags: ["indie", "games", "zines"],
  },
  {
    title: "Are.na — Collaborative Research",
    description:
      "A platform for saving and organizing research, images, and ideas into visual collections. Used by designers, artists, and thinkers to build knowledge in public and connect with others.",
    category: "creative-practice",
    icon: <Palette className="h-5 w-5" />,
    link: "https://www.are.na/",
    linkLabel: "Start a Channel",
    tags: ["research", "visual", "curation"],
  },
  {
    title: "Krita — Digital Painting",
    description:
      "A free and open-source digital painting application. Professional-grade tools for concept art, illustration, comics, and animation. A powerful alternative to Procreate and Photoshop.",
    category: "creative-practice",
    icon: <Palette className="h-5 w-5" />,
    link: "https://krita.org/",
    linkLabel: "Download Krita",
    tags: ["painting", "illustration", "FOSS"],
  },
  {
    title: "Musescore — Free Music Notation",
    description:
      "Create, play, and share sheet music for free. MuseScore is the world's most popular free music notation software, used by composers, educators, and musicians worldwide.",
    category: "creative-practice",
    icon: <Music className="h-5 w-5" />,
    link: "https://musescore.org/",
    linkLabel: "Compose Free",
    tags: ["music", "notation", "composition"],
  },
  {
    title: "Letterboxd — Film Community",
    description:
      "A social network for film lovers. Log films you've watched, write reviews, create lists, and discover films through the lens of people whose taste you trust. Cinema as community practice.",
    category: "creative-practice",
    icon: <Palette className="h-5 w-5" />,
    link: "https://letterboxd.com/",
    linkLabel: "Join Letterboxd",
    tags: ["film", "community", "criticism"],
  },
  {
    title: "Commonplace Book Practice",
    description:
      "The ancient practice of keeping a personal anthology of meaningful passages, quotes, observations, and ideas. A physical or digital commonplace book is a cornerstone of the CC creative process.",
    category: "creative-practice",
    icon: <Feather className="h-5 w-5" />,
    link: "https://ryanholiday.net/how-and-why-to-keep-a-commonplace-book/",
    linkLabel: "Start Your Book",
    tags: ["writing", "curation", "practice"],
  },
  {
    title: "Vocal.media — Independent Publishing",
    description:
      "A platform for independent writers and storytellers. Publish essays, poetry, fiction, and creative nonfiction and earn from your work. Community-driven and creator-owned.",
    category: "creative-practice",
    icon: <Feather className="h-5 w-5" />,
    link: "https://vocal.media/",
    linkLabel: "Start Publishing",
    tags: ["writing", "publishing", "independent"],
  },
  {
    title: "Substack — Independent Newsletters",
    description:
      "Build a direct relationship with your readers through email newsletters. Writers keep full ownership of their subscriber lists and content. The CC recommends it for consistent creative output.",
    category: "creative-practice",
    icon: <Feather className="h-5 w-5" />,
    link: "https://substack.com/",
    linkLabel: "Start Writing",
    tags: ["newsletter", "writing", "audience"],
  },
];

const categoryConfig: Record<
  ResourceCategory,
  { label: string; icon: React.ReactNode; count?: number }
> = {
  all: { label: "All Resources", icon: <Globe className="h-4 w-4" /> },
  "informed-shopping": {
    label: "Informed Shopping",
    icon: <ShoppingCart className="h-4 w-4" />,
  },
  "citizen-science": {
    label: "Citizen Science",
    icon: <Microscope className="h-4 w-4" />,
  },
  community: {
    label: "Community",
    icon: <Users className="h-4 w-4" />,
  },
  emergency: {
    label: "Emergency Prep",
    icon: <Shield className="h-4 w-4" />,
  },
  foss: { label: "Open Source", icon: <Code className="h-4 w-4" /> },
  mindfulness: {
    label: "Mindfulness",
    icon: <Sprout className="h-4 w-4" />,
  },
  "mutual-aid": { label: "Mutual Aid", icon: <Heart className="h-4 w-4" /> },
  "creative-practice": {
    label: "Creative Practice",
    icon: <Palette className="h-4 w-4" />,
  },
};

const categoryDescriptions: Record<ResourceCategory, string> = {
  all: "Browse all curated resources — from product safety databases to citizen science platforms, emergency guides, open source tools, and creative practice resources.",
  "informed-shopping":
    "Make safer, more ethical purchasing decisions with these product safety databases, ethical brand guides, and consumer transparency tools.",
  "citizen-science":
    "Contribute to real scientific research from your backyard. These platforms let anyone participate in biodiversity, weather, environmental monitoring, and more.",
  community:
    "Free community resources for education, skill-sharing, and collective action. From digital literacy to cooperative decision-making tools.",
  emergency:
    "Be ready before disaster strikes. Essential tools for earthquake preparedness, wildfire response, air quality monitoring, and disaster assistance in the SGV and greater LA.",
  foss: "Free and open source alternatives to proprietary software. Privacy-respecting tools for productivity, creativity, communication, and self-hosting.",
  mindfulness:
    "Resources for cultivating presence, emotional intelligence, and intentional living — from breathwork and somatic practices to our 84-day AlignFlow journey.",
  "mutual-aid":
    "Community-powered support networks and gift economy resources. Every VisionSt48 purchase contributes to mutual aid in the San Gabriel Valley.",
  "creative-practice":
    "Tools, texts, and platforms that support a sustained creative practice — from independent publishing to music composition, visual art, and the Creative Council's core reading list.",
};

export default function Resources() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { totalItems } = useCart();
  const [activeCategory, setActiveCategory] =
    useState<ResourceCategory>("all");

  const filteredResources =
    activeCategory === "all"
      ? resources
      : resources.filter((r) => r.category === activeCategory);

  const getCategoryCount = (cat: ResourceCategory) =>
    cat === "all"
      ? resources.length
      : resources.filter((r) => r.category === cat).length;

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Announcement Bar */}
      <div className="bg-primary text-primary-foreground py-2 text-center text-xs font-medium tracking-widest uppercase">
        Building Tomorrow in the Now
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container flex h-20 items-center justify-between">
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <Menu className="h-6 w-6" />
            </Button>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide">
            <Link href="/shop" className="hover:text-accent transition-colors">
              SHOP
            </Link>
            <Link
              href="/gallery"
              className="hover:text-accent transition-colors"
            >
              GALLERY
            </Link>
          </nav>
          <Link
            href="/"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <h1 className="font-serif text-2xl md:text-3xl font-bold tracking-tighter">
              VISIONST48
            </h1>
          </Link>
          <div className="flex items-center gap-4">
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide mr-4">
              <Link
                href="/resources"
                className="text-accent transition-colors"
              >
                RESOURCES
              </Link>
              <Link
                href="/contact"
                className="hover:text-accent transition-colors"
              >
                CONTACT
              </Link>
            </nav>
            <Button
              variant="ghost"
              size="icon"
              className="hover:text-accent"
            >
              <Search className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="relative hover:text-accent"
              onClick={() => setIsCartOpen(true)}
            >
              <ShoppingBag className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-accent text-accent-foreground text-xs flex items-center justify-center font-bold">
                  {totalItems}
                </span>
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="py-24 md:py-32 bg-primary text-primary-foreground">
          <div className="container text-center">
            <p className="text-xs tracking-[0.3em] uppercase mb-6 opacity-70">
              Knowledge & Support
            </p>
            <h2 className="font-serif text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Community{" "}
              <span className="italic font-light">Resources</span>
            </h2>
            <p className="text-lg md:text-xl max-w-3xl mx-auto opacity-80 font-sans leading-relaxed">
              Curated tools for informed shopping, citizen science, emergency
              preparedness, free community resources, open source software,
              mindfulness, and creative practice — empowering mindful living
              from the San Gabriel Valley and beyond.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 justify-center text-xs tracking-widest uppercase opacity-60" style={{ display: "none" }}>
              <span>{resources.length}+ Resources</span>
              <span>·</span>
              <span>9 Categories</span>
              <span>·</span>
              <span>SGV Focused</span>
            </div>
          </div>
        </section>

        {/* SGV Community Hub */}
        <SGVCommunityHub />

        {/* Category Filter */}
        <section className="py-6 border-b border-border sticky top-20 z-40 bg-background/95 backdrop-blur-sm">
          <div className="container">
            <div className="flex flex-wrap gap-2 justify-center">
              {(Object.keys(categoryConfig) as ResourceCategory[]).map(
                (cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`flex items-center gap-2 px-3 py-2 text-[10px] sm:text-xs tracking-widest uppercase font-medium border transition-all duration-200 ${
                      activeCategory === cat
                        ? "bg-foreground text-background border-foreground"
                        : "bg-transparent text-foreground border-border hover:border-foreground"
                    }`}
                  >
                    {categoryConfig[cat].icon}
                    <span className="hidden sm:inline">
                      {categoryConfig[cat].label}
                    </span>
                    <span className="sm:hidden">
                      {categoryConfig[cat].label.split(" ")[0]}
                    </span>
                    <span className="text-[9px] opacity-60">
                      ({getCategoryCount(cat)})
                    </span>
                  </button>
                )
              )}
            </div>
          </div>
        </section>

        {/* Category Description */}
        <section className="py-6 bg-secondary/20">
          <div className="container text-center">
            <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
              {categoryDescriptions[activeCategory]}
            </p>
          </div>
        </section>

        {/* Resources Grid */}
        <section className="py-16">
          <div className="container">
            <div className="mb-8 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing{" "}
                <span className="font-medium text-foreground">
                  {filteredResources.length}
                </span>{" "}
                {filteredResources.length === 1 ? "resource" : "resources"}
                {activeCategory !== "all" && (
                  <span className="ml-2 opacity-60">
                    in {categoryConfig[activeCategory].label}
                  </span>
                )}
              </p>
              {activeCategory !== "all" && (
                <button
                  onClick={() => setActiveCategory("all")}
                  className="text-xs tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors"
                >
                  View All →
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredResources.map((resource, index) => (
                <div
                  key={index}
                  className={`group border bg-card text-card-foreground p-8 hover:border-accent transition-all duration-300 flex flex-col ${
                    resource.featured
                      ? "border-accent/40 bg-accent/5"
                      : "border-border"
                  }`}
                >
                  {/* Icon & Category */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 flex items-center justify-center border border-border group-hover:border-accent transition-colors">
                      {resource.icon}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-[10px] tracking-widest uppercase text-muted-foreground">
                        {resource.category.replace(/-/g, " ")}
                      </span>
                      {resource.featured && (
                        <span className="text-[9px] tracking-widest uppercase text-accent font-semibold">
                          ★ Featured
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="font-serif text-xl font-bold mb-3 group-hover:text-accent transition-colors">
                    {resource.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4 flex-1">
                    {resource.description}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {resource.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] tracking-wider uppercase text-muted-foreground border border-border px-2 py-1"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {/* Link */}
                  {resource.link &&
                    (resource.link.startsWith("/") ? (
                      <Link
                        href={resource.link}
                        className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline mt-auto"
                      >
                        {resource.linkLabel || "Learn More"}{" "}
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    ) : (
                      <a
                        href={resource.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline mt-auto"
                      >
                        {resource.linkLabel || "Learn More"}{" "}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mindfulness Featured Content Section */}
        {(activeCategory === "mindfulness" || activeCategory === "all") && (
          <section className="py-16 bg-secondary/20">
            <div className="container max-w-5xl">
              {/* Section Header */}
              <div className="text-center mb-12">
                <p className="text-xs tracking-[0.3em] uppercase mb-4 text-muted-foreground">
                  Emotional Intelligence
                </p>
                <h3 className="font-serif text-3xl md:text-4xl font-bold mb-4">
                  The Inner Work
                </h3>
                <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                  Cultivating presence begins with understanding how we feel.
                  These curated resources support the inner journey — from
                  emotional regulation to gnosis as a vehicle for positive
                  change.
                </p>
              </div>

              {/* Featured Video: Becky Kennedy */}
              <div className="bg-card border border-border rounded-lg overflow-hidden mb-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
                  {/* Video Embed */}
                  <div className="relative aspect-video lg:aspect-auto lg:min-h-[320px]">
                    <iframe
                      className="absolute inset-0 w-full h-full"
                      src="https://www.youtube.com/embed/P67QcUyQ6lU"
                      title="The crucial emotional skill most adults were never taught | Becky Kennedy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>

                  {/* Video Context */}
                  <div className="p-8 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs tracking-widest uppercase text-muted-foreground bg-secondary px-3 py-1 rounded-full">
                          Featured
                        </span>
                        <span className="text-xs tracking-widest uppercase text-muted-foreground bg-secondary px-3 py-1 rounded-full">
                          Big Think
                        </span>
                      </div>
                      <h4 className="font-serif text-xl font-bold mb-3 leading-snug">
                        The Crucial Emotional Skill Most Adults Were Never
                        Taught
                      </h4>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                        Dr. Becky Kennedy, clinical psychologist and founder of
                        Good Inside, reveals that emotion regulation is a{" "}
                        <strong>learned skill</strong> — not an innate trait.
                        It is never too late to develop it through conscious
                        reparenting of the self.
                      </p>

                      {/* AVP Framework */}
                      <div className="bg-secondary/50 rounded-lg p-4 mb-4">
                        <p className="text-xs tracking-widest uppercase font-semibold mb-3 text-foreground">
                          The AVP Practice
                        </p>
                        <div className="space-y-2">
                          {[
                            {
                              letter: "A",
                              title: "Acknowledge",
                              desc: 'Name the feeling without judgment — "I am feeling jealous."',
                            },
                            {
                              letter: "V",
                              title: "Validate",
                              desc: "Understand that the feeling makes sense given your circumstances.",
                            },
                            {
                              letter: "P",
                              title: "Permit",
                              desc: "Give yourself full permission to feel it — without shame or suppression.",
                            },
                          ].map(({ letter, title, desc }) => (
                            <div key={letter} className="flex gap-3">
                              <span className="font-serif font-bold text-accent-foreground bg-accent/20 rounded px-2 py-0.5 text-sm min-w-[24px] text-center">
                                {letter}
                              </span>
                              <div>
                                <p className="text-sm font-medium">{title}</p>
                                <p className="text-xs text-muted-foreground">
                                  {desc}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <a
                      href="https://youtu.be/P67QcUyQ6lU"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium hover:underline text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Watch on YouTube <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Second Featured Video: Saul Williams */}
              <div className="bg-card border border-border rounded-lg overflow-hidden mb-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
                  <div className="relative aspect-video lg:aspect-auto lg:min-h-[280px]">
                    <iframe
                      className="absolute inset-0 w-full h-full"
                      src="https://www.youtube.com/embed/Mfm_QxIJFaU"
                      title="Saul Williams - Amethyst Rock Star"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  <div className="p-8 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs tracking-widest uppercase text-muted-foreground bg-secondary px-3 py-1 rounded-full">
                          Creative Council
                        </span>
                        <span className="text-xs tracking-widest uppercase text-muted-foreground bg-secondary px-3 py-1 rounded-full">
                          Poetry & Music
                        </span>
                      </div>
                      <h4 className="font-serif text-xl font-bold mb-3 leading-snug">
                        Saul Williams — The Intersection of Art & Activism
                      </h4>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                        Saul Williams embodies the Creative Council's core
                        principle: that art is not separate from justice, but
                        its most potent vehicle. His work merges spoken word,
                        hip-hop, and mysticism into a practice of radical
                        self-expression and collective liberation.
                      </p>
                      <div className="bg-secondary/50 rounded-lg p-4">
                        <p className="text-xs tracking-widest uppercase font-semibold mb-2 text-foreground">
                          CC Principle
                        </p>
                        <p className="text-xs text-muted-foreground italic">
                          "The creative act is not performance. It is
                          transmission. What you make carries the frequency of
                          who you are becoming."
                        </p>
                      </div>
                    </div>
                    <a
                      href="https://www.saulwilliams.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium hover:underline text-muted-foreground hover:text-foreground transition-colors mt-4"
                    >
                      Explore Saul's Work <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Reflection Prompts */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
                <div className="bg-card border border-border rounded-lg p-6">
                  <p className="text-xs tracking-widest uppercase text-muted-foreground mb-3">
                    Journal Prompt
                  </p>
                  <p className="font-serif text-base leading-relaxed">
                    "What emotion have I been suppressing that deserves to be
                    acknowledged today?"
                  </p>
                </div>
                <div className="bg-card border border-border rounded-lg p-6">
                  <p className="text-xs tracking-widest uppercase text-muted-foreground mb-3">
                    Daily Practice
                  </p>
                  <p className="font-serif text-base leading-relaxed">
                    "I believe in myself to move through this feeling and emerge
                    with greater clarity."
                  </p>
                </div>
                <div className="bg-card border border-border rounded-lg p-6">
                  <p className="text-xs tracking-widest uppercase text-muted-foreground mb-3">
                    Reflection
                  </p>
                  <p className="font-serif text-base leading-relaxed">
                    "Where in my body do I feel this emotion? What does it need
                    from me right now?"
                  </p>
                </div>
              </div>

              {/* Connection to AlignFlow */}
              <div className="border border-border/50 rounded-lg p-6 text-center bg-background/40">
                <p className="text-xs tracking-widest uppercase text-muted-foreground mb-2">
                  AlignFlow Connection
                </p>
                <p className="text-sm text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                  The AVP framework integrates directly into the{" "}
                  <strong>84-Day AlignFlow Journey</strong> — use it as a daily
                  emotional check-in at the start of each practice session to
                  build the self-regulation capacity that underpins all inner
                  work.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Creative Practice Featured Section */}
        {(activeCategory === "creative-practice" ||
          activeCategory === "all") && (
          <section className="py-16 bg-background border-t border-border">
            <div className="container max-w-5xl">
              <div className="text-center mb-12">
                <p className="text-xs tracking-[0.3em] uppercase mb-4 text-muted-foreground">
                  Creative Council
                </p>
                <h3 className="font-serif text-3xl md:text-4xl font-bold mb-4">
                  The Practice of Making
                </h3>
                <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                  The Creative Council holds that creativity is not a talent
                  but a discipline — a daily practice of showing up, making
                  things, and allowing the work to reveal who you are becoming.
                </p>
              </div>

              {/* CC Principles Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                {[
                  {
                    principle: "Elevate",
                    description:
                      "Raise the frequency of your creative output by working from a place of presence, not performance. The best work comes when you stop trying to impress and start trying to express.",
                    practice:
                      "Begin every creative session with 5 minutes of breathwork or meditation to clear mental noise.",
                  },
                  {
                    principle: "Integrate",
                    description:
                      "Weave your creative practice into the fabric of daily life. Art is not something you do — it is how you see. Integrate observation, reflection, and making into your routines.",
                    practice:
                      "Keep a sketchbook, voice memo app, or notebook with you at all times for capturing moments of inspiration.",
                  },
                  {
                    principle: "Radiate",
                    description:
                      "Share your work generously and without attachment to outcome. The act of sharing completes the creative circuit — it transforms private expression into collective meaning.",
                    practice:
                      "Publish something — a poem, a sketch, a thought — every week, regardless of whether you feel it is ready.",
                  },
                  {
                    principle: "Cultivate",
                    description:
                      "Tend to your creative practice like a garden. Protect it from distraction, nourish it with diverse inputs, and trust that the seeds you plant today will bloom in unexpected ways.",
                    practice:
                      "Dedicate 30 minutes daily to reading, listening, or viewing work that challenges and inspires you.",
                  },
                ].map(({ principle, description, practice }) => (
                  <div
                    key={principle}
                    className="border border-border bg-card p-6 rounded-lg"
                  >
                    <p className="text-xs tracking-widest uppercase text-accent font-semibold mb-2">
                      {principle}
                    </p>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                      {description}
                    </p>
                    <div className="bg-secondary/40 rounded p-3">
                      <p className="text-xs tracking-widest uppercase text-muted-foreground mb-1">
                        Daily Practice
                      </p>
                      <p className="text-xs text-foreground leading-relaxed">
                        {practice}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* CC Reading List */}
              <div className="border border-border rounded-lg p-8 bg-card">
                <p className="text-xs tracking-widest uppercase text-muted-foreground mb-6 text-center">
                  Creative Council Core Reading
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    {
                      title: "The Creative Act",
                      author: "Rick Rubin",
                      note: "Creativity as spiritual practice",
                    },
                    {
                      title: "The Artist's Way",
                      author: "Julia Cameron",
                      note: "12-week creative recovery",
                    },
                    {
                      title: "The Dead Emcee Scrolls",
                      author: "Saul Williams",
                      note: "Hip-hop mysticism & activism",
                    },
                    {
                      title: "The Four Agreements",
                      author: "Don Miguel Ruiz",
                      note: "Toltec wisdom for living",
                    },
                    {
                      title: "The Alchemist",
                      author: "Paulo Coelho",
                      note: "Following your personal legend",
                    },
                    {
                      title: "Freedom is a Constant Struggle",
                      author: "Angela Davis",
                      note: "Art, justice & liberation",
                    },
                  ].map(({ title, author, note }) => (
                    <div
                      key={title}
                      className="border border-border/50 p-4 rounded"
                    >
                      <p className="font-serif font-bold text-sm mb-1">
                        {title}
                      </p>
                      <p className="text-xs text-muted-foreground mb-1">
                        {author}
                      </p>
                      <p className="text-[10px] tracking-wider uppercase text-muted-foreground/70">
                        {note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Environmental Justice Banner */}
        <section className="py-20 bg-foreground text-background">
          <div className="container">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-xs tracking-[0.3em] uppercase mb-4 opacity-60">
                  Our Commitment
                </p>
                <h3 className="font-serif text-3xl md:text-4xl font-bold mb-6">
                  Environmental & Social Justice
                </h3>
                <p className="opacity-70 leading-relaxed mb-4">
                  VisionSt48 is committed to supporting dynamic, inclusive
                  environmental justice initiatives. A percentage of proceeds
                  goes directly into community programs, resources, and direct
                  aid.
                </p>
                <p className="opacity-70 leading-relaxed mb-8">
                  We believe that community resilience starts with mutual
                  support. Every purchase, every practice, every connection
                  through this platform contributes to building a more just and
                  connected world. Thank you for supporting VisionSt48.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <a
                    href="https://ko-fi.com/48axiom"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button className="bg-background text-foreground hover:bg-background/90 tracking-widest uppercase text-xs h-12 px-8">
                      Support on Ko-fi{" "}
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </Button>
                  </a>
                  <Link href="/contact">
                    <Button
                      variant="outline"
                      className="border-background text-background hover:bg-background/10 tracking-widest uppercase text-xs h-12 px-8"
                    >
                      Partner With Us
                    </Button>
                  </Link>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="border border-background/20 p-6 text-center">
                  <p className="font-serif text-3xl font-bold mb-2">SGV</p>
                  <p className="text-xs tracking-widest uppercase opacity-60">
                    Local Focus
                  </p>
                </div>
                <div className="border border-background/20 p-6 text-center">
                  <p className="font-serif text-3xl font-bold mb-2">FOSS</p>
                  <p className="text-xs tracking-widest uppercase opacity-60">
                    Open Source First
                  </p>
                </div>
                <div className="border border-background/20 p-6 text-center">
                  <p className="font-serif text-3xl font-bold mb-2">84</p>
                  <p className="text-xs tracking-widest uppercase opacity-60">
                    Day Journey
                  </p>
                </div>
                <div className="border border-background/20 p-6 text-center">
                  <p className="font-serif text-3xl font-bold mb-2">
                    {resources.length}+
                  </p>
                  <p className="text-xs tracking-widest uppercase opacity-60">
                    Resources
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Newsletter CTA */}
        <section className="py-16 bg-secondary/30 border-t border-border">
          <div className="container text-center">
            <h3 className="font-serif text-2xl font-bold mb-4">
              Stay Connected
            </h3>
            <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
              Join our community for updates on new resources, mindfulness
              practices, and ways to get involved.
            </p>
            <Link href="/contact">
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 tracking-widest uppercase text-xs h-12 px-8">
                Get in Touch <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-foreground text-background py-16">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div>
              <h3 className="font-serif text-xl font-bold mb-4">VISIONST48</h3>
              <p className="text-sm opacity-60 leading-relaxed">
                Building tomorrow in the now. Mindful living through community,
                creativity, and conscious design.
              </p>
            </div>
            <div>
              <h4 className="text-xs tracking-widest uppercase font-medium mb-4 opacity-60">
                Explore
              </h4>
              <div className="space-y-2">
                <Link
                  href="/"
                  className="block text-sm opacity-80 hover:opacity-100 transition-opacity"
                >
                  Home
                </Link>
                <Link
                  href="/shop"
                  className="block text-sm opacity-80 hover:opacity-100 transition-opacity"
                >
                  Shop
                </Link>
                <Link
                  href="/gallery"
                  className="block text-sm opacity-80 hover:opacity-100 transition-opacity"
                >
                  Gallery
                </Link>
              </div>
            </div>
            <div>
              <h4 className="text-xs tracking-widest uppercase font-medium mb-4 opacity-60">
                Community
              </h4>
              <div className="space-y-2">
                <Link
                  href="/resources"
                  className="block text-sm opacity-80 hover:opacity-100 transition-opacity"
                >
                  Resources
                </Link>
                <Link
                  href="/faq"
                  className="block text-sm opacity-80 hover:opacity-100 transition-opacity"
                >
                  FAQ
                </Link>
                <Link
                  href="/contact"
                  className="block text-sm opacity-80 hover:opacity-100 transition-opacity"
                >
                  Contact
                </Link>
              </div>
            </div>
            <div>
              <h4 className="text-xs tracking-widest uppercase font-medium mb-4 opacity-60">
                Connect
              </h4>
              <div className="flex gap-4">
                <a
                  href="https://instagram.com/visionst48"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="opacity-60 hover:opacity-100 transition-opacity"
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>
                <a
                  href="https://ko-fi.com/48axiom"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="opacity-60 hover:opacity-100 transition-opacity"
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M23.881 8.948c-.773-4.085-4.859-4.593-4.859-4.593H.723c-.604 0-.679.798-.679.798s-.082 7.324-.022 11.822c.164 2.424 2.586 2.672 2.586 2.672s8.267-.023 11.966-.049c2.438-.426 2.683-2.566 2.658-3.734 4.352.24 7.422-2.831 6.649-6.916zm-11.062 3.511c-1.246 1.453-4.011 3.976-4.011 3.976s-.121.119-.31.023c-.076-.057-.108-.09-.108-.09-.443-.441-3.368-3.049-4.034-3.954-.709-.965-1.041-2.7-.091-3.71.951-1.01 3.005-1.086 4.363.407 0 0 1.565-1.782 3.468-.963 1.904.82 1.832 3.011.723 4.311zm6.173.478c-.928.116-1.682.028-1.682.028V7.284h1.77s1.971.551 1.971 2.638c0 1.913-.985 2.667-2.059 3.015z" />
                  </svg>
                </a>
                <a
                  href="https://github.com/QuantumStillness"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="opacity-60 hover:opacity-100 transition-opacity"
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                  </svg>
                </a>
              </div>
              <p className="text-xs opacity-40 mt-6">From the SGV with Love</p>
            </div>
          </div>
          <div className="border-t border-background/10 mt-12 pt-8 text-center">
            <p className="text-xs opacity-40">
              &copy; {new Date().getFullYear()} VisionSt48. Community
              Resilience. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div
            className="fixed inset-y-0 left-0 w-3/4 max-w-sm bg-background border-r border-border shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-6 border-b border-border">
                <h2 className="font-serif text-xl font-bold">MENU</h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span className="text-2xl">×</span>
                </Button>
              </div>
              <nav className="flex-1 overflow-y-auto p-6">
                <div className="flex flex-col gap-4">
                  <Link
                    href="/shop"
                    className="text-lg font-medium hover:text-accent transition-colors py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    SHOP
                  </Link>
                  <Link
                    href="/gallery"
                    className="text-lg font-medium hover:text-accent transition-colors py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    GALLERY
                  </Link>
                  <div className="border-t border-border my-2" />
                  <Link
                    href="/resources"
                    className="text-lg font-medium text-accent py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    RESOURCES
                  </Link>
                  <Link
                    href="/contact"
                    className="text-lg font-medium hover:text-accent transition-colors py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    CONTACT
                  </Link>
                  <Link
                    href="/blog"
                    className="text-lg font-medium hover:text-accent transition-colors py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    BLOG
                  </Link>
                </div>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
