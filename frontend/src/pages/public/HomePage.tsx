import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  FileCheck2,
  MapPin,
  Quote,
  Search,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { HorizonaHero } from '../../components/property/HorizonaHero';
import { PropertyCard } from '../../components/property/PropertyCard';
import { PropertyCardSkeleton } from '../../components/property/PropertyCardSkeleton';
import {
  POPULAR_VIJAYAWADA_LOCATIONS,
  PREVIEW_AGENTS,
  TESTIMONIALS,
} from '../../data/previewShowcase';
import { listPublicProperties } from '../../services/propertyService';
import { toPropertySummary } from '../../services/searchService';

export default function HomePage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['home-properties'],
    queryFn: () => listPublicProperties(0, 12),
    retry: 1,
  });

  const liveSummaries = data?.content?.map(toPropertySummary) || [];
  const featuredProperties = liveSummaries.filter((p) => p.isFeatured).slice(0, 3);
  const latestProperties = liveSummaries.slice(0, 3);
  const saleProperties = liveSummaries.filter((p) => p.transactionType === 'BUY').slice(0, 3);
  const rentProperties = liveSummaries.filter((p) => p.transactionType === 'RENT').slice(0, 3);

  return (
    <div>
      <HorizonaHero />

      {/* Featured Properties */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1667c8]">
              Live MySQL Listings
            </p>
            <h2 className="mt-1 font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
              Featured Properties
            </h2>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0e1a2b] hover:text-[#0f8b6d]"
          >
            View all listings
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading && (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <PropertyCardSkeleton />
            <PropertyCardSkeleton />
            <PropertyCardSkeleton />
          </div>
        )}

        {isError && (
          <div
            role="alert"
            className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5"
          >
            <div className="flex items-center gap-3 text-sm text-amber-900">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span>
                Unable to load live listings from property-service. Start API Gateway
                (9000) and Property Service (9003) to display live Vijayawada properties.
              </span>
            </div>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        )}

        {!isLoading && !isError && (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {(featuredProperties.length > 0 ? featuredProperties : latestProperties).map(
              (property) => (
                <PropertyCard key={property.id} property={property} />
              )
            )}
          </div>
        )}
      </section>

      {/* Popular Locations */}
      <section className="border-y border-[#e3e8f0] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0f8b6d]">
            Explore Neighbourhoods
          </p>
          <h2 className="mt-1 font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
            Popular Locations in Vijayawada
          </h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {POPULAR_VIJAYAWADA_LOCATIONS.map((loc) => (
              <Link
                key={loc.name}
                to={`/search?city=Vijayawada&locality=${encodeURIComponent(loc.name)}`}
                className="flex items-center justify-between rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4 transition hover:border-[#0f8b6d] hover:bg-white"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#0f8b6d]" />
                    <h3 className="font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
                      {loc.name}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-[#64748b]">{loc.highlight}</p>
                </div>
                <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-[#0e1a2b] border border-[#e3e8f0]">
                  Explore →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Properties for Sale & Rent */}
      {!isLoading && !isError && liveSummaries.length > 0 && (
        <section className="mx-auto max-w-7xl space-y-12 px-4 py-14 sm:px-6">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0f8b6d]">
                  Buy Residential &amp; Plots
                </p>
                <h2 className="mt-1 font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
                  Properties for Sale
                </h2>
              </div>
              <Link
                to="/buy"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0e1a2b] hover:text-[#0f8b6d]"
              >
                Explore all for sale
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {saleProperties.map((property) => (
                <PropertyCard key={`sale-${property.id}`} property={property} />
              ))}
            </div>
          </div>

          {rentProperties.length > 0 && (
            <div>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0f8b6d]">
                    Homes &amp; Commercial Spaces
                  </p>
                  <h2 className="mt-1 font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
                    Properties for Rent
                  </h2>
                </div>
                <Link
                  to="/rent"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0e1a2b] hover:text-[#0f8b6d]"
                >
                  Explore all rentals
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rentProperties.map((property) => (
                  <PropertyCard key={`rent-${property.id}`} property={property} />
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Verified Agents */}
      <section className="border-t border-[#e3e8f0] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0f8b6d]">
                Trusted Professionals
              </p>
              <h2 className="mt-1 font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
                Verified Agents in Vijayawada
              </h2>
            </div>
            <Link
              to="/agents"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0e1a2b] hover:text-[#0f8b6d]"
            >
              All agents
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PREVIEW_AGENTS.map((agent) => (
              <div
                key={agent.id}
                className="rounded-2xl border border-[#e3e8f0] bg-[#f6f8fc] p-5"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={agent.avatarUrl}
                    alt={agent.name}
                    className="h-12 w-12 rounded-full object-cover border border-[#e3e8f0]"
                  />
                  <div className="min-w-0">
                    <h3 className="truncate font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0e1a2b]">
                      {agent.name}
                    </h3>
                    <p className="truncate text-xs text-[#64748b]">{agent.agencyName}</p>
                  </div>
                </div>
                <div className="mt-4 space-y-1.5 border-t border-[#e3e8f0] pt-3.5 text-xs text-[#475569]">
                  <p className="flex items-center justify-between">
                    <span>Locality</span>
                    <span className="font-semibold text-[#0e1a2b]">{agent.locality}</span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span>Experience</span>
                    <span className="font-semibold text-[#0e1a2b]">
                      {agent.experienceYears} years
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-[#e3e8f0] bg-[#f6f8fc] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0f8b6d]">
            Simple Workflow
          </p>
          <h2 className="mt-1 font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
            How EstateHub Works
          </h2>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0e1a2b] text-white">
                <Search className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
                1. Search &amp; Filter Accurately
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Filter by city, Vijayawada locality, BHK configuration, budget range, and
                verified listing status.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f8b6d] text-white">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
                2. Inspect Measurements &amp; Docs
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Review exact carpet/built-up areas, ownership history status, and legal
                document verification status.
              </p>
            </div>

            <div className="rounded-2xl border border-[#e3e8f0] bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0e1a2b] text-white">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
                3. Schedule a Site Visit
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Pick an available date and time slot with the assigned agent and receive
                real-time booking confirmations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0f8b6d]">
          Buyer &amp; Tenant Stories
        </p>
        <h2 className="mt-1 font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b]">
          Trusted by Home Seekers
        </h2>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[#e3e8f0] bg-white p-6"
            >
              <div>
                <Quote className="h-6 w-6 text-[#0f8b6d]/60" />
                <p className="mt-3 text-sm leading-relaxed text-[#475569]">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <footer className="mt-5 border-t border-slate-100 pt-3">
                <p className="font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0e1a2b]">{item.name}</p>
                <p className="text-xs text-[#64748b]">{item.location}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    </div>
  );
}
