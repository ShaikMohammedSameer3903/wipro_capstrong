import { useState, type FormEvent } from 'react';
import { MapPin, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../common/Button';

export function HeroSearchBar() {
  const navigate = useNavigate();
  const [transactionType, setTransactionType] = useState<'BUY' | 'RENT'>('BUY');
  const [location, setLocation] = useState('Vijayawada');
  const [category, setCategory] = useState('');
  const [budget, setBudget] = useState('');
  const [bedrooms, setBedrooms] = useState('');

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    params.set('transactionType', transactionType);
    if (location.trim()) params.set('city', location.trim());
    if (category) params.set('category', category);
    if (budget) params.set('budget', budget);
    if (bedrooms) params.set('bedrooms', bedrooms);
    navigate(`/search?${params.toString()}`);
  }

  return (
    <form
      onSubmit={handleSearch}
      aria-label="Property search"
      className="rounded-2xl border border-[#e3e8f0] bg-white p-4 shadow-md sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center gap-2 border-b border-slate-100 pb-3">
        <button
          type="button"
          onClick={() => setTransactionType('BUY')}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition cursor-pointer ${
            transactionType === 'BUY'
              ? 'bg-[#1667c8] text-white shadow-xs'
              : 'bg-slate-100 text-[#3f4d63] hover:bg-slate-200'
          }`}
        >
          Buy
        </button>
        <button
          type="button"
          onClick={() => setTransactionType('RENT')}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition cursor-pointer ${
            transactionType === 'RENT'
              ? 'bg-[#1667c8] text-white shadow-xs'
              : 'bg-slate-100 text-[#3f4d63] hover:bg-slate-200'
          }`}
        >
          Rent
        </button>
        <span className="ml-auto hidden text-xs font-medium text-[#6b778a] sm:inline">
          Verified listings across Vijayawada &amp; AP
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-1">
          <label htmlFor="hero-location" className="mb-1 block text-xs font-semibold text-[#475569]">
            City or Locality
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0f8b6d]" />
            <input
              id="hero-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Vijayawada, Benz Circle..."
              className="h-11 w-full rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] pl-9 pr-3 text-sm text-[#1e293b] focus:border-[#0e1a2b] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="hero-category" className="mb-1 block text-xs font-semibold text-[#475569]">
            Property Type
          </label>
          <select
            id="hero-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-11 w-full rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] px-3 text-sm text-[#1e293b] focus:border-[#0e1a2b] focus:bg-white focus:outline-none"
          >
            <option value="">All Property Types</option>
            <option value="APARTMENT">Apartment</option>
            <option value="INDEPENDENT_HOUSE">Independent House</option>
            <option value="VILLA">Villa</option>
            <option value="RESIDENTIAL_PLOT">Residential Plot</option>
            <option value="COMMERCIAL_PROPERTY">Commercial Property</option>
            <option value="AGRICULTURAL_LAND">Agricultural Land</option>
          </select>
        </div>

        <div>
          <label htmlFor="hero-budget" className="mb-1 block text-xs font-semibold text-[#475569]">
            Budget
          </label>
          <select
            id="hero-budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="h-11 w-full rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] px-3 text-sm text-[#1e293b] focus:border-[#0e1a2b] focus:bg-white focus:outline-none"
          >
            <option value="">Any Budget</option>
            {transactionType === 'BUY' ? (
              <>
                <option value="0-3000000">Under ₹30 Lakh</option>
                <option value="3000000-6000000">₹30 Lakh – ₹60 Lakh</option>
                <option value="6000000-10000000">₹60 Lakh – ₹1 Cr</option>
                <option value="10000000-999999999">Above ₹1 Cr</option>
              </>
            ) : (
              <>
                <option value="0-15000">Under ₹15,000 / mo</option>
                <option value="15000-30000">₹15,000 – ₹30,000 / mo</option>
                <option value="30000-999999">Above ₹30,000 / mo</option>
              </>
            )}
          </select>
        </div>

        <div>
          <label htmlFor="hero-bedrooms" className="mb-1 block text-xs font-semibold text-[#475569]">
            Bedrooms
          </label>
          <select
            id="hero-bedrooms"
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
            className="h-11 w-full rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] px-3 text-sm text-[#1e293b] focus:border-[#0e1a2b] focus:bg-white focus:outline-none"
          >
            <option value="">Any BHK</option>
            <option value="1">1 BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
            <option value="4">4+ BHK</option>
          </select>
        </div>

        <div className="flex items-end">
          <Button type="submit" variant="accent" className="h-11 w-full">
            <Search className="h-4 w-4" />
            Search Properties
          </Button>
        </div>
      </div>
    </form>
  );
}
