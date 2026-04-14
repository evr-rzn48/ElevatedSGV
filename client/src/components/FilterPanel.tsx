import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Filter, X } from "lucide-react";
import { useState } from "react";

interface FilterPanelProps {
  categories: string[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  productCount?: number;
}

export function FilterPanel({
  categories,
  activeCategory,
  onCategoryChange,
  productCount,
}: FilterPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);

  const activeCount = categories.length;
  const activeCategoryLabel = activeCategory === "all" 
    ? "All Products" 
    : activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1);

  return (
    <>
      {/* Mobile Filter Button - Fixed at bottom on mobile */}
      <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
        <Button
          onClick={() => setIsOpen(true)}
          className="shadow-lg px-6 py-6 text-base font-medium"
          size="lg"
        >
          <Filter className="h-5 w-5 mr-2" />
          Filters
          {activeCategory !== "all" && (
            <span className="ml-2 px-2 py-0.5 bg-background/20 rounded-full text-xs">
              1
            </span>
          )}
        </Button>
      </div>

      {/* Desktop Filter Tabs - Horizontal layout */}
      <div className="hidden md:block">
        <div className="flex flex-wrap justify-center gap-4 md:gap-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => onCategoryChange(category)}
              className={`text-sm md:text-base font-medium tracking-widest uppercase py-2 border-b-2 transition-all ${
                activeCategory === category
                  ? "border-accent text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="fixed inset-x-0 bottom-0 max-h-[80vh] bg-background border-t border-border shadow-lg rounded-t-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-border">
                <div className="flex items-center gap-3">
                  <Filter className="h-5 w-5 text-accent" />
                  <h2 className="font-serif text-xl font-bold">Filters</h2>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {/* Filter Content */}
              <div className="flex-1 overflow-y-auto">
                {/* Category Filter Section */}
                <div className="border-b border-border">
                  <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="w-full flex items-center justify-between p-6 hover:bg-accent/5 transition-colors"
                  >
                    <div className="flex flex-col items-start">
                      <span className="font-medium text-base">Category</span>
                      {!isExpanded && activeCategory !== "all" && (
                        <span className="text-sm text-muted-foreground mt-1">
                          {activeCategoryLabel}
                        </span>
                      )}
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="px-6 pb-6 space-y-2">
                      {categories.map((category) => {
                        const isActive = activeCategory === category;
                        const label = category === "all" 
                          ? "All Products" 
                          : category.charAt(0).toUpperCase() + category.slice(1);
                        
                        return (
                          <button
                            key={category}
                            onClick={() => {
                              onCategoryChange(category);
                            }}
                            className={`w-full text-left px-4 py-3 rounded-lg transition-all ${
                              isActive
                                ? "bg-accent text-accent-foreground font-medium"
                                : "hover:bg-accent/10 text-foreground"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="tracking-wide uppercase text-sm">
                                {label}
                              </span>
                              {isActive && (
                                <div className="h-2 w-2 rounded-full bg-accent-foreground" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Future filter sections can be added here */}
                {/* Price Range, Brand, Size, etc. */}
              </div>

              {/* Footer Actions */}
              <div className="p-6 border-t border-border bg-background">
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      onCategoryChange("all");
                    }}
                  >
                    Clear All
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={() => setIsOpen(false)}
                  >
                    Show {productCount || 0} Products
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
