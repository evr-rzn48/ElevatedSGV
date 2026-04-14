import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import type { EmergencyContact } from "../../../drizzle/schema";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Phone,
  Mail,
  MapPin,
  Globe,
  Clock,
  Search,
  AlertCircle,
  Heart,
  Scale,
  Users,
  Home,
  Shield,
} from "lucide-react";

const categoryConfig = {
  emergency: {
    label: "Emergency",
    icon: <AlertCircle className="h-4 w-4" />,
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
  },
  health: {
    label: "Health",
    icon: <Heart className="h-4 w-4" />,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
  },
  mental_health: {
    label: "Mental Health",
    icon: <Heart className="h-4 w-4" />,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
  },
  legal: {
    label: "Legal Aid",
    icon: <Scale className="h-4 w-4" />,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
  },
  mutual_aid: {
    label: "Mutual Aid",
    icon: <Users className="h-4 w-4" />,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
  },
  housing: {
    label: "Housing",
    icon: <Home className="h-4 w-4" />,
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
    borderColor: "border-indigo-200",
  },
  domestic_violence: {
    label: "Domestic Violence",
    icon: <Shield className="h-4 w-4" />,
    color: "text-pink-600",
    bgColor: "bg-pink-50",
    borderColor: "border-pink-200",
  },
  senior: {
    label: "Senior Services",
    icon: <Heart className="h-4 w-4" />,
    color: "text-teal-600",
    bgColor: "bg-teal-50",
    borderColor: "border-teal-200",
  },
  other: {
    label: "Other",
    icon: <AlertCircle className="h-4 w-4" />,
    color: "text-gray-600",
    bgColor: "bg-gray-50",
    borderColor: "border-gray-200",
  },
};

export default function EmergencyDirectory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [show24_7Only, setShow24_7Only] = useState(false);

  const { data: contacts, isLoading } = trpc.emergencyContacts.getAll.useQuery();

  const filteredContacts = useMemo(() => {
    if (!contacts) return [];

    return contacts.filter((contact) => {
      // Search filter
      const matchesSearch =
        !searchQuery ||
        contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contact.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contact.services?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        contact.city?.toLowerCase().includes(searchQuery.toLowerCase());

      // Category filter
      const matchesCategory =
        !selectedCategory || contact.category === selectedCategory;

      // 24/7 filter
      const matches24_7 = !show24_7Only || contact.is24_7;

      return matchesSearch && matchesCategory && matches24_7;
    }) as EmergencyContact[];
  }, [contacts, searchQuery, selectedCategory, show24_7Only]);

  const featuredContacts = useMemo(() => {
    return filteredContacts.filter((c: EmergencyContact) => c.featured);
  }, [filteredContacts]);

  const regularContacts = useMemo(() => {
    return filteredContacts.filter((c: EmergencyContact) => !c.featured);
  }, [filteredContacts]);

  if (isLoading) {
    return (
      <div className="container py-12">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading emergency contacts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 bg-secondary/10">
      <div className="container">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Emergency Contact Directory
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Searchable directory of emergency services, health clinics, legal aid
            organizations, and mutual aid networks serving the San Gabriel Valley
          </p>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          {/* Search Bar */}
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by name, service, or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base"
            />
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2 justify-center">
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(null)}
              className="text-xs"
            >
              All Categories
            </Button>
            {Object.entries(categoryConfig).map(([key, config]) => (
              <Button
                key={key}
                variant={selectedCategory === key ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(key)}
                className="text-xs"
              >
                {config.icon}
                <span className="ml-1">{config.label}</span>
              </Button>
            ))}
          </div>

          {/* 24/7 Toggle */}
          <div className="flex justify-center">
            <Button
              variant={show24_7Only ? "default" : "outline"}
              size="sm"
              onClick={() => setShow24_7Only(!show24_7Only)}
              className="text-xs"
            >
              <Clock className="h-4 w-4 mr-1" />
              24/7 Only
            </Button>
          </div>
        </div>

        {/* Results Count */}
        <div className="text-center mb-6">
          <p className="text-sm text-muted-foreground">
            Showing {filteredContacts.length} contact{filteredContacts.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Featured Contacts */}
        {featuredContacts.length > 0 && (
          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              Emergency & Crisis Hotlines
            </h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {featuredContacts.map((contact: EmergencyContact) => (
                <ContactCard key={contact.id} contact={contact} />
              ))}
            </div>
          </div>
        )}

        {/* Regular Contacts */}
        {regularContacts.length > 0 && (
          <div>
            <h3 className="text-xl font-semibold mb-4">Community Resources</h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {regularContacts.map((contact: EmergencyContact) => (
                <ContactCard key={contact.id} contact={contact} />
              ))}
            </div>
          </div>
        )}

        {/* No Results */}
        {filteredContacts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              No contacts found matching your criteria.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory(null);
                setShow24_7Only(false);
              }}
              className="mt-4"
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function ContactCard({ contact }: { contact: EmergencyContact }) {
  const config = categoryConfig[contact.category as keyof typeof categoryConfig];

  return (
    <Card className={`p-4 border-l-4 ${config.borderColor} hover:shadow-lg transition-shadow`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h4 className="font-semibold text-base leading-tight mb-1">
            {contact.name}
          </h4>
          <div className={`inline-flex items-center gap-1 text-xs ${config.color} ${config.bgColor} px-2 py-0.5 rounded`}>
            {config.icon}
            <span>{config.label}</span>
          </div>
        </div>
        {contact.is24_7 && (
          <div className="flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded">
            <Clock className="h-3 w-3" />
            24/7
          </div>
        )}
      </div>

      {/* Description */}
      {contact.description && (
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
          {contact.description}
        </p>
      )}

      {/* Contact Info */}
      <div className="space-y-2 text-sm">
        {contact.phone && (
          <a
            href={`tel:${contact.phone}`}
            className="flex items-center gap-2 text-foreground hover:text-primary transition-colors"
          >
            <Phone className="h-4 w-4 flex-shrink-0" />
            <span className="font-medium">{contact.phone}</span>
          </a>
        )}
        {contact.phoneSecondary && (
          <a
            href={`tel:${contact.phoneSecondary}`}
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
          >
            <Phone className="h-4 w-4 flex-shrink-0" />
            <span>{contact.phoneSecondary}</span>
          </a>
        )}
        {contact.email && (
          <a
            href={`mailto:${contact.email}`}
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
          >
            <Mail className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">{contact.email}</span>
          </a>
        )}
        {contact.website && (
          <a
            href={contact.website}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
          >
            <Globe className="h-4 w-4 flex-shrink-0" />
            <span className="truncate">Visit Website</span>
          </a>
        )}
        {contact.address && (
          <div className="flex items-start gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5" />
            <span className="text-xs">{contact.address}</span>
          </div>
        )}
        {contact.hours && !contact.is24_7 && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4 flex-shrink-0" />
            <span className="text-xs">{contact.hours}</span>
          </div>
        )}
      </div>

      {/* Services */}
      {contact.services && (
        <div className="mt-3 pt-3 border-t border-border">
          <p className="text-xs text-muted-foreground line-clamp-2">
            <span className="font-medium">Services:</span> {contact.services}
          </p>
        </div>
      )}

      {/* Languages */}
      {contact.languages && (
        <div className="mt-2">
          <p className="text-xs text-muted-foreground line-clamp-1">
            <span className="font-medium">Languages:</span> {contact.languages}
          </p>
        </div>
      )}

      {/* Insurance */}
      {(contact.acceptsMediCal || contact.acceptsMedicare) && (
        <div className="mt-2 flex gap-2">
          {contact.acceptsMediCal && (
            <span className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded">
              Medi-Cal
            </span>
          )}
          {contact.acceptsMedicare && (
            <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
              Medicare
            </span>
          )}
        </div>
      )}
    </Card>
  );
}
