import { ReactNode } from "react";

interface CatalogHeaderProps {
  badgeText?: string;
  badgeIcon?: ReactNode;
  title: string;
  description: string;
}

export default function CatalogHeader({
  badgeText,
  badgeIcon,
  title,
  description,
}: CatalogHeaderProps) {
  return (
    <div className="text-center max-w-3xl mx-auto mb-12 space-y-4">
      {badgeText && (
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary/10 text-secondary text-xs font-bold tracking-wider uppercase">
          {badgeIcon}
          <span>{badgeText}</span>
        </div>
      )}
      <h1 className="text-3xl sm:text-5xl font-extrabold text-primary tracking-tight">
        {title}
      </h1>
      <p className="text-muted-foreground text-sm sm:text-base">
        {description}
      </p>
    </div>
  );
}
