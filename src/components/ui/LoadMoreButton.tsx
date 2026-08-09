"use client";

import { ChevronDown } from "lucide-react";
import { Button } from "./button";

interface LoadMoreButtonProps {
  totalItems: number;
  visibleCount: number;
  onLoadMore: () => void;
  label?: string;
}

export default function LoadMoreButton({
  totalItems,
  visibleCount,
  onLoadMore,
  label = "Tampilkan Lebih Banyak",
}: LoadMoreButtonProps) {
  if (totalItems <= visibleCount) return null;

  const remainingItems = totalItems - visibleCount;

  return (
    <div className="text-center mt-12 space-y-2">
      <Button
        onClick={onLoadMore}
        size="lg"
        variant="secondary"
        className="rounded-full font-bold text-xs px-8 shadow-md hover:shadow-lg transition-all cursor-pointer"
      >
        <span>{label}</span>
        <ChevronDown className="w-4 h-4 ml-1" />
      </Button>
    </div>
  );
}
