import { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SectionContainerProps {
  title: string;
  subtitle?: string;
  viewAllLink?: string;
  children: ReactNode;
  className?: string;
}

export default function SectionContainer({
  title,
  subtitle,
  viewAllLink,
  children,
  className,
}: SectionContainerProps) {
  return (
    <section className={cn("mb-8 sm:mb-12 md:mb-16", className)}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 gap-3 sm:gap-4">
        <div className="flex-1">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">{title}</h2>
          {subtitle && (
            <p className="text-sm sm:text-base text-gray-600 mt-1">{subtitle}</p>
          )}
        </div>
        {viewAllLink && (
          <Button 
            variant="ghost" 
            className="text-[#00A862] hover:text-[#008a52] w-fit text-sm sm:text-base" 
            asChild
          >
            <a href={viewAllLink}>
              View All <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 ml-2" />
            </a>
          </Button>
        )}
      </div>
      {children}
    </section>
  );
}

