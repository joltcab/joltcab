import React from "react";
import { Star, MapPin, Globe, Briefcase } from "lucide-react";

const availabilityLabels = {
  full_time: "Tiempo completo",
  part_time: "Medio tiempo",
  contract: "Contrato",
  on_demand: "Bajo demanda"
};

const availabilityColors = {
  full_time: "bg-green-500/15 text-green-600 dark:text-green-400",
  part_time: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  contract: "bg-purple-500/15 text-purple-600 dark:text-purple-400",
  on_demand: "bg-primary/15 text-primary"
};

export default function DispatcherCard({ listing, onContact }) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 space-y-3 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/15 flex items-center justify-center text-primary font-bold text-lg">
            {listing.display_name?.charAt(0)?.toUpperCase() || "?"}
          </div>
          <div>
            <h3 className="font-bold text-foreground">{listing.display_name}</h3>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="w-3 h-3 fill-primary text-primary" />
              {listing.rating?.toFixed(1) || "5.0"} · {listing.total_dispatches || 0} despachos
            </div>
          </div>
        </div>
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${availabilityColors[listing.availability] || availabilityColors.on_demand}`}>
          {availabilityLabels[listing.availability] || availabilityLabels.on_demand}
        </span>
      </div>

      {listing.bio && (
        <p className="text-sm text-muted-foreground line-clamp-2">{listing.bio}</p>
      )}

      <div className="flex flex-wrap gap-2 text-xs">
        {listing.experience_years > 0 && (
          <span className="flex items-center gap-1 bg-muted px-2 py-1 rounded text-muted-foreground">
            <Briefcase className="w-3 h-3" /> {listing.experience_years} años exp.
          </span>
        )}
        {listing.hourly_rate > 0 && (
          <span className="flex items-center gap-1 bg-muted px-2 py-1 rounded text-muted-foreground">
            ${listing.hourly_rate}/hr
          </span>
        )}
      </div>

      {listing.coverage_areas?.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {listing.coverage_areas.slice(0, 3).map((area, i) => (
            <span key={i} className="flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
              <MapPin className="w-3 h-3" /> {area}
            </span>
          ))}
        </div>
      )}

      {listing.languages?.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {listing.languages.slice(0, 3).map((lang, i) => (
            <span key={i} className="flex items-center gap-1 text-xs bg-muted px-2 py-0.5 rounded text-muted-foreground">
              <Globe className="w-3 h-3" /> {lang}
            </span>
          ))}
        </div>
      )}

      {onContact && listing.phone && (
        <button
          onClick={() => onContact(listing)}
          className="w-full bg-primary text-primary-foreground text-sm font-medium py-2 rounded-lg hover:bg-primary/90 transition-colors"
        >
          Contactar
        </button>
      )}
    </div>
  );
}