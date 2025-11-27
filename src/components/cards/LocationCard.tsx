import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Location } from "@/types";
import { cn } from "@/lib/utils";

interface LocationCardProps {
  location: Location;
  className?: string;
}

export default function LocationCard({ location, className }: LocationCardProps) {
  return (
    <Link href={`/locations/${location.id}`} className="block h-full">
      <Card className={cn(
        "overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-300 group h-full",
        className
      )}>
        <div className="relative h-28 sm:h-32 w-full overflow-hidden bg-gray-200">
          {location.image ? (
            <Image
              src={location.image}
              alt={location.name}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-300"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#00A862] to-[#008a52]" />
          )}
        </div>
        <CardContent className="p-3 sm:p-4 text-center">
          <h3 className="font-semibold text-sm sm:text-base text-gray-900 group-hover:text-[#00A862] transition-colors">
            {location.name}
          </h3>
          {location.propertyCount && (
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              {location.propertyCount} Properties
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

