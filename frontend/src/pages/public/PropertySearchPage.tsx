import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, ChevronLeft, ChevronRight, Filter, RotateCcw } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { PropertyCard } from '../../components/property/PropertyCard';
import { PropertyCardSkeleton } from '../../components/property/PropertyCardSkeleton';
import { usePageEntrance } from '../../hooks/usePageEntrance';
import { extractApiErrorMessage } from '../../services/apiClient';
import { searchProperties, toPropertySummary } from '../../services/searchService';

interface PropertySearchPageProps {
  defaultTransactionType?: 'BUY' | 'RENT';
  pageTitle?: string;
}

export default function PropertySearchPage({
  defaultTransactionType,
  pageTitle = 'Search Properties in Vijayawada',
}: PropertySearchPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  usePageEntrance(containerRef, '.eh-reveal');
  const [searchParams, setSearchParams] = useSearchParams();

  const [city, setCity] = useState(searchParams.get('city') || 'Vijayawada');
  const [locality, setLocality] = useState(searchParams.get('locality') || '');
  const [debouncedLocality, setDebouncedLocality] = useState(locality);
  const [transactionType, setTransactionType] = useState(
    defaultTransactionType || searchParams.get('transactionType') || ''
  );
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [bedrooms, setBedrooms] = useState(searchParams.get('bedrooms') || '');
  const [bathrooms, setBathrooms] = useState(searchParams.get('bathrooms') || '');
  const [budget, setBudget] = useState(searchParams.get('budget') || '');
  const [furnishing, setFurnishing] = useState(searchParams.get('furnishing') || '');
  const [verifiedOnly, setVerifiedOnly] = useState(
    searchParams.get('verifiedOnly') === 'true'
  );
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page') || 0));

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedLocality(locality);
    }, 300);
    return () => clearTimeout(timer);
  }, [locality]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (city.trim()) next.set('city', city.trim());
    if (debouncedLocality.trim()) next.set('locality', debouncedLocality.trim());
    if (transactionType) next.set('transactionType', transactionType);
    if (category) next.set('category', category);
    if (bedrooms) next.set('bedrooms', bedrooms);
    if (bathrooms) next.set('bathrooms', bathrooms);
    if (budget) next.set('budget', budget);
    if (furnishing) next.set('furnishing', furnishing);
    if (verifiedOnly) next.set('verifiedOnly', 'true');
    if (sort && sort !== 'newest') next.set('sort', sort);
    if (page > 0) next.set('page', String(page));
    setSearchParams(next, { replace: true });
  }, [
    city,
    debouncedLocality,
    transactionType,
    category,
    bedrooms,
    bathrooms,
    budget,
    furnishing,
    verifiedOnly,
    sort,
    page,
    setSearchParams,
  ]);

  const [minPrice, maxPrice] =
    budget && budget.includes('-')
      ? budget.split('-').map((v) => Number(v))
      : [undefined, undefined];

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: [
      'property-search',
      city,
      debouncedLocality,
      transactionType,
      category,
      bedrooms,
      bathrooms,
      minPrice,
      maxPrice,
      furnishing,
      verifiedOnly,
      sort,
      page,
    ],
    queryFn: () =>
      searchProperties({
        city: city.trim() || undefined,
        locality: debouncedLocality.trim() || undefined,
        transactionType: transactionType || undefined,
        category: category || undefined,
        bedrooms: bedrooms ? Number(bedrooms) : undefined,
        bathrooms: bathrooms ? Number(bathrooms) : undefined,
        minPrice,
        maxPrice,
        furnishing: furnishing || undefined,
        verifiedOnly,
        sort,
        page,
        size: 9,
      }),
  });

  function handleReset() {
    setCity('Vijayawada');
    setLocality('');
    setDebouncedLocality('');
    setTransactionType(defaultTransactionType || '');
    setCategory('');
    setBedrooms('');
    setBathrooms('');
    setBudget('');
    setFurnishing('');
    setVerifiedOnly(false);
    setSort('newest');
    setPage(0);
  }

  const summaries = data?.content?.map(toPropertySummary) || [];

  return (
    <div ref={containerRef} className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="eh-reveal flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b] sm:text-4xl">
            {pageTitle}
          </h1>
          <p className="mt-1 text-sm text-[#6b778a]">
            {isLoading
              ? 'Searching verified properties...'
              : `${data?.totalElements ?? 0} matching active listings`}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            aria-label="Sort results"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(0);
            }}
            className="h-9 rounded-lg border border-[#e3e8f0] bg-white px-3 text-xs font-semibold text-[#0e1a2b]"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="area_desc">Largest Area</option>
            <option value="updated">Recently Updated</option>
          </select>

          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="eh-reveal mt-6 rounded-2xl border border-[#e3e8f0] bg-white p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#1667c8]">
          <Filter className="h-3.5 w-3.5" />
          Search Filters
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            aria-label="City"
            placeholder="City (e.g., Vijayawada)"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(0);
            }}
            className="h-10 rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] px-3 text-sm text-[#1e293b] focus:border-[#0e1a2b] focus:bg-white focus:outline-none"
          />

          <input
            type="text"
            aria-label="Locality"
            placeholder="Locality (Benz Circle, Patamata...)"
            value={locality}
            onChange={(e) => {
              setLocality(e.target.value);
              setPage(0);
            }}
            className="h-10 rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] px-3 text-sm text-[#1e293b] focus:border-[#0e1a2b] focus:bg-white focus:outline-none"
          />

          <select
            aria-label="Transaction type"
            value={transactionType}
            onChange={(e) => {
              setTransactionType(e.target.value);
              setPage(0);
            }}
            className="h-10 rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] px-3 text-sm text-[#1e293b] focus:border-[#0e1a2b] focus:bg-white focus:outline-none"
          >
            <option value="">Buy, Rent &amp; Lease</option>
            <option value="BUY">For Sale (Buy)</option>
            <option value="RENT">For Rent</option>
            <option value="LEASE">For Lease</option>
          </select>

          <select
            aria-label="Property category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(0);
            }}
            className="h-10 rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] px-3 text-sm text-[#1e293b] focus:border-[#0e1a2b] focus:bg-white focus:outline-none"
          >
            <option value="">All Property Types</option>
            <option value="APARTMENT">Apartment</option>
            <option value="INDEPENDENT_HOUSE">Independent House</option>
            <option value="VILLA">Villa</option>
            <option value="RESIDENTIAL_PLOT">Residential Plot</option>
            <option value="COMMERCIAL_PROPERTY">Commercial Property</option>
            <option value="AGRICULTURAL_LAND">Agricultural Land</option>
          </select>

          <select
            aria-label="Budget"
            value={budget}
            onChange={(e) => {
              setBudget(e.target.value);
              setPage(0);
            }}
            className="h-10 rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] px-3 text-sm text-[#1e293b] focus:border-[#0e1a2b] focus:bg-white focus:outline-none"
          >
            <option value="">Any Budget</option>
            <option value="0-3000000">Under ₹30 Lakh</option>
            <option value="3000000-6000000">₹30 Lakh – ₹60 Lakh</option>
            <option value="6000000-10000000">₹60 Lakh – ₹1 Cr</option>
            <option value="10000000-999999999">Above ₹1 Cr</option>
            <option value="0-25000">Rent: Under ₹25,000/mo</option>
          </select>

          <select
            aria-label="Bedrooms"
            value={bedrooms}
            onChange={(e) => {
              setBedrooms(e.target.value);
              setPage(0);
            }}
            className="h-10 rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] px-3 text-sm text-[#1e293b] focus:border-[#0e1a2b] focus:bg-white focus:outline-none"
          >
            <option value="">Any BHK</option>
            <option value="1">1 BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
            <option value="4">4+ BHK</option>
          </select>

          <select
            aria-label="Furnishing"
            value={furnishing}
            onChange={(e) => {
              setFurnishing(e.target.value);
              setPage(0);
            }}
            className="h-10 rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] px-3 text-sm text-[#1e293b] focus:border-[#0e1a2b] focus:bg-white focus:outline-none"
          >
            <option value="">Any Furnishing</option>
            <option value="Unfurnished">Unfurnished</option>
            <option value="Semi-Furnished">Semi-Furnished</option>
            <option value="Fully Furnished">Fully Furnished</option>
          </select>

          <label className="flex h-10 items-center gap-2 rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] px-3 text-sm text-[#1e293b] cursor-pointer">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => {
                setVerifiedOnly(e.target.checked);
                setPage(0);
              }}
            />
            Verified Listings Only
          </label>
        </div>
      </div>

      {/* Results Area */}
      {isLoading && (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <PropertyCardSkeleton />
          <PropertyCardSkeleton />
          <PropertyCardSkeleton />
        </div>
      )}

      {isError && (
        <div
          role="alert"
          className="mt-8 flex flex-col items-center rounded-2xl border border-red-200 bg-red-50 p-8 text-center"
        >
          <AlertTriangle className="h-8 w-8 text-[#dc2626]" />
          <h2 className="mt-3 font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
            Search service is currently unavailable
          </h2>
          <p className="mt-1 max-w-md text-sm text-red-700">
            {extractApiErrorMessage(
              error,
              'Ensure api-gateway (9000), search-service (9004), and property-service (9003) are running.'
            )}
          </p>
          <Button variant="primary" className="mt-4" onClick={() => refetch()}>
            Retry Search
          </Button>
        </div>
      )}

      {!isLoading && !isError && summaries.length === 0 && (
        <div className="mt-10 rounded-2xl border border-[#e3e8f0] bg-white p-10 text-center">
          <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
            No matching properties found
          </h2>
          <p className="mt-1.5 text-sm text-[#64748b]">
            Adjust your locality, budget, or BHK filters to discover more listings.
          </p>
          <Button variant="primary" className="mt-4" onClick={handleReset}>
            Clear All Filters
          </Button>
        </div>
      )}

      {!isLoading && !isError && summaries.length > 0 && (
        <>
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {summaries.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>

          {data && data.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className="text-sm font-medium text-[#475569]">
                Page {page + 1} of {data.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page + 1 >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
