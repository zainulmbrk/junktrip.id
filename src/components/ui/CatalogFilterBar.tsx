"use client";

import { Search, Filter } from "lucide-react";

interface FilterOption {
  value: string;
  label: string;
}

interface CatalogFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  selectedFilter?: string;
  onFilterChange?: (value: string) => void;
  filterOptions?: FilterOption[];
  maxWidthClass?: string;
}

export default function CatalogFilterBar({
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Cari...",
  selectedFilter,
  onFilterChange,
  filterOptions,
  maxWidthClass = "max-w-4xl",
}: CatalogFilterBarProps) {
  const hasFilter = filterOptions && filterOptions.length > 0 && onFilterChange;

  return (
    <div
      className={`bg-muted/30 border border-muted p-4 rounded-3xl mb-12 mx-auto flex flex-col md:flex-row gap-4 items-center ${maxWidthClass}`}
    >
      {/* Input Search */}
      <div className="relative flex-1 w-full">
        <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder={searchPlaceholder}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-background border border-muted rounded-2xl text-sm font-medium text-primary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-secondary transition-all"
        />
      </div>

      {/* Filter Dropdown */}
      {hasFilter && (
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-4 h-4 text-secondary hidden sm:block" />
          <select
            value={selectedFilter}
            onChange={(e) => onFilterChange(e.target.value)}
            className="w-full md:w-auto px-4 py-3 bg-background border border-muted rounded-2xl text-sm font-bold text-primary focus:outline-none focus:ring-2 focus:ring-secondary transition-all cursor-pointer"
          >
            {filterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
