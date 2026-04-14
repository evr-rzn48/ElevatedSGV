import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
// Toast notifications - using alert for now
import { Pencil, Trash2, Plus, Search } from "lucide-react";

type ContactFormData = {
  name: string;
  category: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  city: string;
  zipCode: string;
  servicesOffered: string;
  languages: string;
  hours: string;
  available24_7: boolean;
  acceptsInsurance: boolean;
  insuranceTypes: string;
  wheelchairAccessible: boolean;
  featured: boolean;
  notes: string;
};

const CATEGORIES = [
  { value: "emergency", label: "Emergency" },
  { value: "health", label: "Health" },
  { value: "mental_health", label: "Mental Health" },
  { value: "legal", label: "Legal Aid" },
  { value: "mutual_aid", label: "Mutual Aid" },
  { value: "housing", label: "Housing" },
  { value: "domestic_violence", label: "Domestic Violence" },
  { value: "senior", label: "Senior Services" },
  { value: "other", label: "Other" },
];

const emptyForm: ContactFormData = {
  name: "",
  category: "other",
  phone: "",
  email: "",
  website: "",
  address: "",
  city: "",
  zipCode: "",
  servicesOffered: "",
  languages: "",
  hours: "",
  available24_7: false,
  acceptsInsurance: false,
  insuranceTypes: "",
  wheelchairAccessible: false,
  featured: false,
  notes: "",
};

export default function AdminEmergencyContacts() {
  const toast = ({ title, description, variant }: { title: string; description?: string; variant?: string }) => {
    alert(`${title}${description ? '\n' + description : ''}`);
  };
  const utils = trpc.useUtils();

  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingContact, setDeletingContact] = useState<any>(null);
  const [formData, setFormData] = useState<ContactFormData>(emptyForm);

  // Queries
  const { data: contacts = [], isLoading } = trpc.admin.emergencyContacts.getAll.useQuery();

  // Mutations
  const createMutation = trpc.admin.emergencyContacts.create.useMutation({
    onSuccess: () => {
      toast({ title: "Contact created successfully" });
      utils.admin.emergencyContacts.getAll.invalidate();
      utils.emergencyContacts.getAll.invalidate();
      closeForm();
    },
    onError: (error) => {
      toast({ title: "Error creating contact", description: error.message, variant: "destructive" });
    },
  });

  const updateMutation = trpc.admin.emergencyContacts.update.useMutation({
    onSuccess: () => {
      toast({ title: "Contact updated successfully" });
      utils.admin.emergencyContacts.getAll.invalidate();
      utils.emergencyContacts.getAll.invalidate();
      closeForm();
    },
    onError: (error) => {
      toast({ title: "Error updating contact", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = trpc.admin.emergencyContacts.delete.useMutation({
    onSuccess: () => {
      toast({ title: "Contact deleted successfully" });
      utils.admin.emergencyContacts.getAll.invalidate();
      utils.emergencyContacts.getAll.invalidate();
      setIsDeleteOpen(false);
      setDeletingContact(null);
    },
    onError: (error) => {
      toast({ title: "Error deleting contact", description: error.message, variant: "destructive" });
    },
  });

  const openCreateForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setIsFormOpen(true);
  };

  const openEditForm = (contact: any) => {
    setEditingId(contact.id);
    setFormData({
      name: contact.name || "",
      category: contact.category || "other",
      phone: contact.phone || "",
      email: contact.email || "",
      website: contact.website || "",
      address: contact.address || "",
      city: contact.city || "",
      zipCode: contact.zipCode || "",
      servicesOffered: contact.services || "",
      languages: contact.languages || "",
      hours: contact.hours || "",
      available24_7: contact.is24_7 || false,
      acceptsInsurance: contact.acceptsMediCal || contact.acceptsMedicare || false,
      insuranceTypes: "",
      wheelchairAccessible: false,
      featured: contact.featured || false,
      notes: contact.description || "",
    });
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setFormData(emptyForm);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
      updateMutation.mutate({ id: editingId, ...formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const openDeleteDialog = (contact: any) => {
    setDeletingContact(contact);
    setIsDeleteOpen(true);
  };

  const handleDelete = () => {
    if (deletingContact) {
      deleteMutation.mutate({ id: deletingContact.id });
    }
  };

  const filteredContacts = contacts.filter((contact) => {
    const query = searchQuery.toLowerCase();
    return (
      contact.name.toLowerCase().includes(query) ||
      contact.category.toLowerCase().includes(query) ||
      contact.city?.toLowerCase().includes(query) ||
      contact.phone?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Emergency Contacts Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage the San Gabriel Valley emergency contact directory
          </p>
        </div>
        <Button onClick={openCreateForm}>
          <Plus className="w-4 h-4 mr-2" />
          Add New Contact
        </Button>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, category, city, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>City</TableHead>
              <TableHead>24/7</TableHead>
              <TableHead>Featured</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  Loading contacts...
                </TableCell>
              </TableRow>
            ) : filteredContacts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No contacts found
                </TableCell>
              </TableRow>
            ) : (
              filteredContacts.map((contact) => (
                <TableRow key={contact.id}>
                  <TableCell className="font-medium">{contact.name}</TableCell>
                  <TableCell className="capitalize">{contact.category.replace("_", " ")}</TableCell>
                  <TableCell>{contact.phone}</TableCell>
                  <TableCell>{contact.city}</TableCell>
                  <TableCell>{contact.is24_7 ? "✓" : ""}</TableCell>
                  <TableCell>{contact.featured ? "✓" : ""}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditForm(contact)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openDeleteDialog(contact)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create/Edit Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Contact" : "Add New Contact"}</DialogTitle>
            <DialogDescription>
              {editingId ? "Update the emergency contact information" : "Create a new emergency contact entry"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label htmlFor="name">Organization Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                />
              </div>

              <div className="col-span-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  required
                />
              </div>

              <div>
                <Label htmlFor="zipCode">Zip Code</Label>
                <Input
                  id="zipCode"
                  value={formData.zipCode}
                  onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                />
              </div>

              <div className="col-span-2">
                <Label htmlFor="servicesOffered">Services Offered</Label>
                <Textarea
                  id="servicesOffered"
                  value={formData.servicesOffered}
                  onChange={(e) => setFormData({ ...formData, servicesOffered: e.target.value })}
                  rows={2}
                />
              </div>

              <div>
                <Label htmlFor="languages">Languages (comma-separated)</Label>
                <Input
                  id="languages"
                  value={formData.languages}
                  onChange={(e) => setFormData({ ...formData, languages: e.target.value })}
                  placeholder="English, Spanish, Mandarin"
                />
              </div>

              <div>
                <Label htmlFor="hours">Hours</Label>
                <Input
                  id="hours"
                  value={formData.hours}
                  onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                  placeholder="Mon-Fri 9am-5pm"
                />
              </div>

              <div className="col-span-2 space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="available24_7"
                    checked={formData.available24_7}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, available24_7: checked as boolean })
                    }
                  />
                  <Label htmlFor="available24_7" className="cursor-pointer">
                    Available 24/7
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="acceptsInsurance"
                    checked={formData.acceptsInsurance}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, acceptsInsurance: checked as boolean })
                    }
                  />
                  <Label htmlFor="acceptsInsurance" className="cursor-pointer">
                    Accepts Insurance (Medi-Cal/Medicare)
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="featured"
                    checked={formData.featured}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, featured: checked as boolean })
                    }
                  />
                  <Label htmlFor="featured" className="cursor-pointer">
                    Featured (show in top section)
                  </Label>
                </div>
              </div>

              <div className="col-span-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeForm}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {editingId ? "Update Contact" : "Create Contact"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Contact</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this contact? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {deletingContact && (
            <div className="py-4">
              <p className="font-semibold">{deletingContact.name}</p>
              <p className="text-sm text-muted-foreground">{deletingContact.category}</p>
              <p className="text-sm text-muted-foreground">{deletingContact.phone}</p>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
