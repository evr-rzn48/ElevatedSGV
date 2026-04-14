/**
 * Shared resource data used by both /resources and /community/resources.
 * All 88 curated resources across 9 categories.
 */
import {
  BookOpen,
  Code,
  Droplets,
  Feather,
  FlaskConical,
  Globe,
  Heart,
  Leaf,
  Microscope,
  Music,
  Palette,
  Shield,
  ShoppingCart,
  Sprout,
  Users,
  Wind,
} from "lucide-react";

export type ResourceCategory =
  | "all"
  | "informed-shopping"
  | "citizen-science"
  | "community"
  | "emergency"
  | "foss"
  | "mindfulness"
  | "mutual-aid"
  | "creative-practice";

export interface ResourceItem {
  title: string;
  description: string;
  category: ResourceCategory;
  icon: React.ReactNode;
  link?: string;
  linkLabel?: string;
  tags: string[];
  featured?: boolean;
}

export const resources: ResourceItem[] = [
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
      "Enter your zip code to see what contaminants are in your local tap water. Compares detected levels against health guidelines and EWG standards. See the SGV Water Quality Guide for a deep-dive into local contaminants.",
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
    linkLabel: "Start Collaborating",
    tags: ["cooperative", "decisions", "community"],
  },

  {
    title: "ALPR Watch — License Plate Reader Tracker",
    description:
      "Community-maintained map and database of Automated License Plate Reader (ALPR) camera locations. Know where surveillance infrastructure exists in your neighborhood and understand your rights around license plate tracking.",
    category: "community",
    icon: <Shield className="h-5 w-5" />,
    link: "https://alpr.watch",
    linkLabel: "View the Map",
    tags: ["surveillance", "privacy", "ALPR", "community", "civil rights"],
    featured: true,
  },

  // ─── EMERGENCY PREPAREDNESS ──────────────────────────────────
  {
    title: "Ready.gov — Official US Preparedness",
    description:
      "The official US government emergency preparedness website. Build a kit, make a plan, and stay informed about all types of disasters. Includes resources for people with disabilities and pets.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://www.ready.gov/",
    linkLabel: "Get Ready",
    tags: ["preparedness", "government", "planning"],
  },
  {
    title: "CalFire — California Fire Information",
    description:
      "Real-time California wildfire information, evacuation orders, and fire prevention resources. Sign up for emergency alerts and learn how to create defensible space around your home.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://www.fire.ca.gov/",
    linkLabel: "View Fire Info",
    tags: ["wildfire", "California", "evacuation"],
  },
  {
    title: "AirNow — Air Quality Index",
    description:
      "Real-time air quality data and forecasts for the US. Check AQI before outdoor activities, especially important during wildfire season in the SGV. Includes health guidance by AQI level.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://www.airnow.gov/",
    linkLabel: "Check Air Quality",
    tags: ["air-quality", "AQI", "health"],
  },
  {
    title: "Meshtastic — Off-Grid Mesh Networking",
    description:
      "Open-source, long-range mesh networking for emergency communication without internet or cell service. Uses affordable LoRa radios to create community communication networks.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://meshtastic.org/",
    linkLabel: "Learn More",
    tags: ["mesh-network", "communication", "off-grid"],
    featured: true,
  },
  {
    title: "FEMA Disaster Assistance",
    description:
      "Apply for federal disaster assistance after a presidentially declared disaster. Includes housing assistance, personal property replacement, and other recovery programs.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://www.disasterassistance.gov/",
    linkLabel: "Apply for Aid",
    tags: ["FEMA", "disaster", "assistance"],
  },
  {
    title: "211 LA — Local Services Hotline",
    description:
      "Dial 2-1-1 or visit 211la.org to connect with local health and human services in Los Angeles County. Food, shelter, utilities, mental health, and disaster recovery resources.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://211la.org/",
    linkLabel: "Find Services",
    tags: ["211", "local", "services"],
  },
  {
    title: "ShakeAlert — Earthquake Early Warning",
    description:
      "The USGS ShakeAlert earthquake early warning system for the US West Coast. Get seconds of warning before shaking arrives. Learn how to receive alerts on your phone.",
    category: "emergency",
    icon: <Shield className="h-5 w-5" />,
    link: "https://www.shakealert.org/",
    linkLabel: "Get Alerts",
    tags: ["earthquake", "early-warning", "California"],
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
    title: "Brave Browser — Privacy-First Browser",
    description:
      "Private browser, independent search, the open-source web browser from Brave. Built-in protection with Chromium+WebKit.",
    category: "foss",
    icon: <Code className="h-5 w-5" />,
    link: "https://brave.com/download/",
    linkLabel: "Download Brave Browser",
    tags: ["browser", "privacy", "Brave"],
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
    title: "AlignFlow Journal (Coming Soon)",
    description:
      "The Mindfulness journal for designing your flowstate. 84 days of guided prompts, creative activities, emotional check-ins, and reflective practices designed to cultivate presence and flow state.",
    category: "mindfulness",
    icon: <Sprout className="h-5 w-5" />,
    link: "/resources",
    linkLabel: "Get Mindful, AF",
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

  // ─── WATER QUALITY (SGV) ──────────────────────────────────────
  {
    title: "SGV Water Quality Guide",
    description:
      "VisionSt48's comprehensive guide to water contamination in the San Gabriel Valley — chromium-6, PFAS, 1,4-dioxane, perchlorate, and more. Includes EWG data, home testing options, filter recommendations, and SGV Superfund context.",
    category: "citizen-science",
    icon: <Droplets className="h-5 w-5" />,
    link: "/water-quality",
    linkLabel: "View SGV Water Guide",
    tags: ["water", "SGV", "environmental-justice", "chromium-6", "PFAS"],
    featured: true,
  },
  {
    title: "EWG Tap Water Database",
    description:
      "Enter your zip code to see what contaminants are in your local tap water. Compares detected levels against EWG health guidelines — often 10–500x stricter than legal limits. Essential for SGV residents.",
    category: "citizen-science",
    icon: <Droplets className="h-5 w-5" />,
    link: "https://www.ewg.org/tapwater/",
    linkLabel: "Check Your Water",
    tags: ["water", "contaminants", "EWG", "health"],
    featured: true,
  },
  {
    title: "Tap Score — Home Water Testing",
    description:
      "Mail-to-lab water testing kits that test for 100+ contaminants including PFAS, chromium-6, VOCs, and heavy metals. Certified labs, detailed results with health context. Recommended for SGV residents.",
    category: "citizen-science",
    icon: <FlaskConical className="h-5 w-5" />,
    link: "https://mytapscore.com/",
    linkLabel: "Order a Test Kit",
    tags: ["water-testing", "lab", "PFAS", "chromium-6"],
  },
  {
    title: "CalEnviroScreen — Pollution Burden Map",
    description:
      "California's environmental justice screening tool. See which communities bear the greatest pollution burden — SGV communities rank among the most burdened in the state. Data-driven advocacy tool.",
    category: "citizen-science",
    icon: <Microscope className="h-5 w-5" />,
    link: "https://oehha.ca.gov/calenviroscreen",
    linkLabel: "View Screenings",
    tags: ["environmental-justice", "California", "pollution", "SGV"],
    featured: true,
  },

  // ─── COMMUNITY ───────────────────────────────────────────────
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
    title: "MuseScore — Free Music Notation",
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
  // ── Air Quality Resources ──
  {
    title: "AirNow (EPA)",
    description:
      "Real-time Air Quality Index (AQI) for your zip code. Shows PM2.5, ozone, and overall air quality with color-coded health guidance. Essential daily check for SGV residents, especially during wildfire season and summer ozone peaks.",
    category: "citizen-science",
    icon: <Wind className="h-5 w-5" />,
    link: "https://www.airnow.gov/",
    linkLabel: "Check AQI",
    tags: ["air quality", "AQI", "PM2.5", "ozone", "EPA", "SGV", "environmental-justice"],
    featured: true,
  },
  {
    title: "PurpleAir — Hyperlocal Air Monitoring",
    description:
      "Community-operated sensor network providing hyperlocal PM2.5 data. Find sensors near your home for real-time neighborhood-level readings. Especially valuable in the SGV where pollution varies block by block near freeways.",
    category: "citizen-science",
    icon: <Wind className="h-5 w-5" />,
    link: "https://map.purpleair.com/",
    linkLabel: "PurpleAir Map",
    tags: ["air quality", "PM2.5", "hyperlocal", "sensors", "citizen-science", "SGV"],
  },
  {
    title: "SCAQMD Air Quality Alerts",
    description:
      "South Coast Air Quality Management District alerts for the SGV. Sign up for email or SMS notifications for Ozone and PM2.5 advisories. The SCAQMD regulates air quality across the SGV and issues health advisories.",
    category: "citizen-science",
    icon: <Wind className="h-5 w-5" />,
    link: "http://www.aqmd.gov/home/air-quality/air-quality-index",
    linkLabel: "SCAQMD AQI",
    tags: ["air quality", "ozone", "PM2.5", "SCAQMD", "SGV", "alerts", "environmental-justice"],
  },
  {
    title: "SGV Air Quality Guide",
    description:
      "VisionSt48's comprehensive guide to air quality in the San Gabriel Valley. Covers PM2.5, ozone, wildfire smoke, diesel exhaust from the 10/60/210 freeways, and protection strategies. Part of the Project Water Rights environmental justice suite.",
    category: "citizen-science",
    icon: <Wind className="h-5 w-5" />,
    link: "/air-quality",
    linkLabel: "Read the Guide",
    tags: ["air quality", "SGV", "environmental-justice", "wildfire", "PM2.5", "ozone", "freeways"],
    featured: true,
  },
];

export const categoryConfig: Record<
  ResourceCategory,
  { label: string; icon: React.ReactNode; description: string }
> = {
  all: {
    label: "All Resources",
    icon: <Globe className="h-4 w-4" />,
    description:
      "Browse all curated resources — from product safety databases to citizen science platforms, water quality guides, emergency tools, open source software, and creative practice resources.",
  },
  "informed-shopping": {
    label: "Informed Shopping",
    icon: <ShoppingCart className="h-4 w-4" />,
    description:
      "Make safer, more ethical purchasing decisions with these product safety databases, ethical brand guides, and consumer transparency tools.",
  },
  "citizen-science": {
    label: "Citizen Science",
    icon: <Microscope className="h-4 w-4" />,
    description:
      "Contribute to real scientific research from your backyard. Platforms for biodiversity, weather, environmental monitoring, water quality, and pollution tracking — including SGV-specific tools.",
  },
  community: {
    label: "Community",
    icon: <Users className="h-4 w-4" />,
    description:
      "Free community resources for education, skill-sharing, and collective action. From digital literacy to cooperative decision-making tools.",
  },
  emergency: {
    label: "Emergency Prep",
    icon: <Shield className="h-4 w-4" />,
    description:
      "Be ready before disaster strikes. Essential tools for earthquake preparedness, wildfire response, air quality monitoring, and disaster assistance in the SGV.",
  },
  foss: {
    label: "Open Source",
    icon: <Code className="h-4 w-4" />,
    description:
      "Free and open source alternatives to proprietary software. Privacy-respecting tools for productivity, creativity, communication, and self-hosting.",
  },
  mindfulness: {
    label: "Mindfulness",
    icon: <Sprout className="h-4 w-4" />,
    description:
      "Resources for cultivating presence, emotional intelligence, and intentional living — from breathwork and somatic practices to our 84-day AlignFlow journey.",
  },
  "mutual-aid": {
    label: "Mutual Aid",
    icon: <Heart className="h-4 w-4" />,
    description:
      "Community-powered support networks and gift economy resources. Every VisionSt48 purchase contributes to mutual aid in the San Gabriel Valley.",
  },
  "creative-practice": {
    label: "Creative Practice",
    icon: <Palette className="h-4 w-4" />,
    description:
      "Tools, texts, and platforms that support a sustained creative practice — from independent publishing to music composition, visual art, and the Creative Council's core reading list.",
  },
};

export function getResourceCount(category: ResourceCategory): number {
  if (category === "all") return resources.length;
  return resources.filter((r) => r.category === category).length;
}
