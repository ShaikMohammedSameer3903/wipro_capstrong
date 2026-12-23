import { useState } from 'react';
import {
  Bath,
  BedDouble,
  CheckCircle2,
  Clock,
  Heart,
  MapPin,
  Maximize2,
  UserCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { addFavourite, removeFavourite } from '../../services/userService';
import type { PropertyCategory, PropertySummary } from '../../types/property';
import { cn } from '../../utils/cn';
import { Badge } from '../common/Badge';

const CATEGORY_LABELS: Record<PropertyCategory, string> = {
  APARTMENT: 'Apartment',
  INDEPENDENT_HOUSE: 'Independent House',
  VILLA: 'Villa',
  RESIDENTIAL_PLOT: 'Residential Plot',
  COMMERCIAL_PROPERTY: 'Commercial',
  AGRICULTURAL_LAND: 'Agricultural Land',
};

const FALLBACK_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#e3e8f0"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#0e1a2b" font-family="sans-serif" font-size="24">EstateHub Property Preview</text></svg>'
  );

interface PropertyCardProps {
  property: PropertySummary;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const [saved, setSaved] = useState(false);
  const [imgSrc, setImgSrc] = useState(property.coverImageUrl);
  const { user } = useAuth();
  const { showToast } = useToast();

  async function handleToggleSave() {
    if (!user) {
      showToast('Sign in to save properties to your dashboard.', 'info');
      return;
    }
    try {
      if (saved) {
        await removeFavourite(property.id);
        setSaved(false);
        showToast(`Removed "${property.title}" from saved properties.`, 'info');
      } else {
        await addFavourite({
          propertyId: property.id,
          propertyCode: `EH-${property.id}`,
          propertyTitle: property.title,
          category: property.category,
          transactionType: property.transactionType,
          price: property.priceInr,
          city: property.city,
          locality: property.locality,
          coverImageUrl: property.coverImageUrl,
        });
        setSaved(true);
        showToast(`Saved "${property.title}" to your favourites!`, 'success');
      }
    } catch {
      showToast('Unable to update saved properties.', 'error');
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#e3e8f0] bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={imgSrc}
          alt={property.title}
          loading="lazy"
          onError={() => setImgSrc(FALLBACK_IMAGE)}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant="navy">
            {property.transactionType === 'BUY'
              ? 'For Sale'
              : property.transactionType === 'RENT'
                ? 'For Rent'
                : 'For Lease'}
          </Badge>
          <Badge variant="neutral" className="bg-white/95 text-[#0e1a2b]">
            {CATEGORY_LABELS[property.category]}
          </Badge>
        </div>

        <button
          type="button"
          onClick={handleToggleSave}
          aria-label={saved ? `Unsave ${property.title}` : `Save ${property.title}`}
          aria-pressed={saved}
          className={cn(
            'absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border bg-white/95 shadow-xs transition cursor-pointer',
            saved
              ? 'border-rose-200 text-rose-600'
              : 'border-slate-200 text-slate-600 hover:text-rose-600'
          )}
        >
          <Heart className={cn('h-4 w-4', saved ? 'fill-current' : '')} />
        </button>

        <div className="absolute bottom-3 left-3">
          {property.verificationStatus === 'VERIFIED' ? (
            <Badge variant="emerald" className="bg-white/95">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Verified
            </Badge>
          ) : (
            <Badge variant="warning" className="bg-white/95">
              <Clock className="h-3.5 w-3.5" />
              Pending Verification
            </Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-xl font-bold text-[#0e1a2b]">
            {property.priceLabel}
          </p>
          {property.furnishing && (
            <span className="text-xs font-medium text-[#6b778a]">
              {property.furnishing}
            </span>
          )}
        </div>

        <h3 className="mt-1.5 line-clamp-1 text-base font-bold text-[#0e1a2b]">
          <Link to={`/properties/${property.id}`} className="hover:text-[#1667c8]">
            {property.title}
          </Link>
        </h3>

        <p className="mt-1 flex items-center gap-1.5 text-sm text-[#6b778a]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1667c8]" />
          <span className="truncate">
            {property.locality}, {property.city}
          </span>
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3.5 text-xs font-medium text-[#3f4d63]">
          {typeof property.bedrooms === 'number' && (
            <span className="inline-flex items-center gap-1">
              <BedDouble className="h-4 w-4 text-[#0e1a2b]" />
              {property.bedrooms} BHK
            </span>
          )}
          {typeof property.bathrooms === 'number' && (
            <span className="inline-flex items-center gap-1">
              <Bath className="h-4 w-4 text-[#0e1a2b]" />
              {property.bathrooms} Bath
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Maximize2 className="h-3.5 w-3.5 text-[#0e1a2b]" />
            {property.areaValue.toLocaleString('en-IN')} {property.areaUnit}
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#6b778a]">
            <UserCheck className="h-3.5 w-3.5 text-[#0f8b6d]" />
            <span className="truncate">{property.agentName}</span>
          </span>
          <Link
            to={`/properties/${property.id}`}
            className="text-xs font-semibold text-[#1667c8] hover:text-[#0f52a6]"
          >
            View Details →
          </Link>
        </div>
      </div>
    </article>
  );
}
