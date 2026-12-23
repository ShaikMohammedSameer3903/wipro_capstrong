import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw, SlidersHorizontal } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Skeleton } from '../../components/common/Skeleton';
import { HomeFitScoreCard } from '../../components/property/HomeFitScoreCard';
import { usePageEntrance } from '../../hooks/usePageEntrance';
import { extractApiErrorMessage } from '../../services/apiClient';
import { analyzeHomeFitPortfolio } from '../../services/propertyService';

const DEFAULT_PROFILE = {
    transactionType: 'BUY',
    maxBudget: '6000000',
    monthlyIncome: '140000',
    category: 'APARTMENT',
    preferredCity: 'Vijayawada',
    preferredLocality: 'Benz Circle',
    minBedrooms: '2',
    minAreaSqft: '1000',
    familyNeedSchools: true,
    familyNeedHospitals: true,
    commuteNeedTransport: true,
    needShopping: false,
    needSecurityAndLift: true,
    preferNegotiable: true,
    strictVerifiedOnly: false,
};

const PRESETS = [
    {
        label: 'Vijayawada 2BHK Family Buyer',
        values: { ...DEFAULT_PROFILE },
    },
    {
        label: 'Rental Apartment',
        values: {
            ...DEFAULT_PROFILE,
            transactionType: 'RENT',
            maxBudget: '20000',
            monthlyIncome: '80000',
            category: 'APARTMENT',
            preferredLocality: 'ALL',
            minBedrooms: '2',
            minAreaSqft: '900',
        },
    },
    {
        label: 'Independent Home / Villa',
        values: {
            ...DEFAULT_PROFILE,
            transactionType: 'BUY',
            maxBudget: '12000000',
            monthlyIncome: '250000',
            category: 'ALL',
            preferredLocality: 'Poranki',
            minBedrooms: '3',
            minAreaSqft: '1800',
        },
    },
];

function toPayload(form) {
    return {
        transactionType: form.transactionType,
        maxBudget: form.maxBudget ? Number(form.maxBudget) : null,
        monthlyIncome: form.monthlyIncome ? Number(form.monthlyIncome) : null,
        category: form.category,
        preferredCity: form.preferredCity || 'Vijayawada',
        preferredLocality: form.preferredLocality === 'ALL' ? '' : form.preferredLocality,
        minBedrooms: form.minBedrooms ? Number(form.minBedrooms) : 0,
        minAreaSqft: form.minAreaSqft ? Number(form.minAreaSqft) : null,
        familyNeedSchools: form.familyNeedSchools,
        familyNeedHospitals: form.familyNeedHospitals,
        commuteNeedTransport: form.commuteNeedTransport,
        needShopping: form.needShopping,
        needSecurityAndLift: form.needSecurityAndLift,
        preferNegotiable: form.preferNegotiable,
        strictVerifiedOnly: form.strictVerifiedOnly,
    };
}

export default function HomeFit360Page() {
    const containerRef = useRef(null);
    usePageEntrance(containerRef, '.eh-reveal');

    const [form, setForm] = useState(DEFAULT_PROFILE);
    const [submittedProfile, setSubmittedProfile] = useState(() => toPayload(DEFAULT_PROFILE));

    const { data, isLoading, isFetching, isError, error, refetch } = useQuery({
        queryKey: ['homefit-360', submittedProfile],
        queryFn: () => analyzeHomeFitPortfolio(submittedProfile),
        retry: 1,
    });

    function handleRunAnalysis(e) {
        e.preventDefault();
        setSubmittedProfile(toPayload(form));
    }

    function applyPreset(presetValues) {
        setForm(presetValues);
        setSubmittedProfile(toPayload(presetValues));
    }

    const recommendations = data?.recommendations || [];

    return (
        <div ref={containerRef} className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            {/* Editorial Page Header matching PropertySearchPage & AgentsPage */}
            <div className="eh-reveal flex flex-wrap items-end justify-between gap-4 border-b border-[#e3e8f0] pb-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#1667c8]">
                        HomeFit 360
                    </p>
                    <h1 className="mt-1 font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b] sm:text-4xl">
                        Property Suitability &amp; Verification Analyzer
                    </h1>
                    <p className="mt-2 max-w-2xl text-sm text-[#6b778a]">
                        Evaluates active properties against your budget, monthly affordability,
                        family requirements, nearby facilities, and document verification status.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    {PRESETS.map((preset) => (
                        <button
                            key={preset.label}
                            type="button"
                            onClick={() => applyPreset(preset.values)}
                            className="rounded-lg border border-[#e3e8f0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0e1a2b] transition hover:border-[#1667c8] hover:text-[#1667c8]"
                        >
                            {preset.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-[340px_1fr]">
                {/* Left: Preference & Lifestyle Form */}
                <form
                    onSubmit={handleRunAnalysis}
                    className="h-fit rounded-2xl border border-[#e3e8f0] bg-white p-5 shadow-xs space-y-4"
                >
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                        <SlidersHorizontal className="h-4 w-4 text-[#1667c8]" />
                        <h2 className="font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0e1a2b]">
                            Lifestyle &amp; Financial Inputs
                        </h2>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Select
                            id="hf-tx"
                            label="Looking To"
                            value={form.transactionType}
                            onChange={(e) => setForm({ ...form, transactionType: e.target.value })}
                            options={[
                                { value: 'BUY', label: 'Buy' },
                                { value: 'RENT', label: 'Rent' },
                                { value: 'LEASE', label: 'Lease' },
                            ]}
                        />

                        <Select
                            id="hf-cat"
                            label="Property Type"
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value })}
                            options={[
                                { value: 'ALL', label: 'All Types' },
                                { value: 'APARTMENT', label: 'Apartment' },
                                { value: 'INDEPENDENT_HOUSE', label: 'Independent House' },
                                { value: 'VILLA', label: 'Villa' },
                                { value: 'RESIDENTIAL_PLOT', label: 'Residential Plot' },
                                { value: 'COMMERCIAL_PROPERTY', label: 'Commercial' },
                            ]}
                        />
                    </div>

                    <Select
                        id="hf-locality"
                        label="Preferred Locality"
                        value={form.preferredLocality}
                        onChange={(e) => setForm({ ...form, preferredLocality: e.target.value })}
                        options={[
                            { value: 'ALL', label: 'Any Locality in Vijayawada' },
                            { value: 'Benz Circle', label: 'Benz Circle' },
                            { value: 'Patamata', label: 'Patamata' },
                            { value: 'Poranki', label: 'Poranki' },
                            { value: 'Kanuru', label: 'Kanuru' },
                            { value: 'Gannavaram', label: 'Gannavaram' },
                            { value: 'Moghalrajpuram', label: 'Moghalrajpuram' },
                            { value: 'Governorpet', label: 'Governorpet' },
                        ]}
                    />

                    <div className="grid grid-cols-2 gap-3">
                        <Input
                            id="hf-budget"
                            type="number"
                            min="0"
                            label={form.transactionType === 'RENT' ? 'Max Rent (₹/mo)' : 'Max Budget (₹)'}
                            value={form.maxBudget}
                            onChange={(e) => setForm({ ...form, maxBudget: e.target.value })}
                        />
                        <Input
                            id="hf-income"
                            type="number"
                            min="0"
                            label="Monthly Income (₹)"
                            value={form.monthlyIncome}
                            onChange={(e) => setForm({ ...form, monthlyIncome: e.target.value })}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Select
                            id="hf-bhk"
                            label="Min Bedrooms"
                            value={form.minBedrooms}
                            onChange={(e) => setForm({ ...form, minBedrooms: e.target.value })}
                            options={[
                                { value: '0', label: 'Any' },
                                { value: '1', label: '1+ BHK' },
                                { value: '2', label: '2+ BHK' },
                                { value: '3', label: '3+ BHK' },
                                { value: '4', label: '4+ BHK' },
                            ]}
                        />

                        <Input
                            id="hf-area"
                            type="number"
                            min="0"
                            label="Min Area (Sq.Ft.)"
                            value={form.minAreaSqft}
                            onChange={(e) => setForm({ ...form, minAreaSqft: e.target.value })}
                        />
                    </div>

                    <div className="space-y-2 border-t border-slate-100 pt-3">
                        <p className="text-xs font-semibold text-[#6b778a]">
                            Priorities
                        </p>
                        {[
                            ['familyNeedSchools', 'Nearby Schools & Education'],
                            ['familyNeedHospitals', 'Hospitals & Healthcare'],
                            ['commuteNeedTransport', 'Public Transport Access'],
                            ['needShopping', 'Shopping & Daily Needs'],
                            ['needSecurityAndLift', 'Security & Lift Availability'],
                            ['preferNegotiable', 'Negotiable Pricing'],
                            ['strictVerifiedOnly', 'Verified Listings Only'],
                        ].map(([key, label]) => (
                            <label
                                key={key}
                                className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[#3f4d63]"
                            >
                                <input
                                    type="checkbox"
                                    checked={Boolean(form[key])}
                                    onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                                    className="h-4 w-4 rounded border-slate-300 text-[#1667c8]"
                                />
                                <span>{label}</span>
                            </label>
                        ))}
                    </div>

                    <div className="border-t border-slate-100 pt-3 text-[11px] text-[#6b778a]">
                        Scoring weights: Financial 30%, Space 25%, Location &amp; Lifestyle 25%, Verification 20%.
                    </div>

                    <Button type="submit" variant="primary" size="lg" className="w-full" disabled={isFetching}>
                        {isFetching ? 'Analyzing...' : 'Run HomeFit 360 Analysis'}
                    </Button>
                </form>

                {/* Right: Ranked Recommendations */}
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e3e8f0] bg-white px-5 py-3">
                        <span className="text-sm font-medium text-[#3f4d63]">
                            {isLoading
                                ? 'Calculating suitability scores...'
                                : `${data?.totalEvaluated ?? 0} properties ranked by suitability`}
                        </span>
                        <button
                            type="button"
                            onClick={() => refetch()}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1667c8] hover:underline"
                        >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Refresh
                        </button>
                    </div>

                    {isLoading && (
                        <div className="space-y-4">
                            <Skeleton className="h-52 w-full rounded-2xl" />
                            <Skeleton className="h-52 w-full rounded-2xl" />
                        </div>
                    )}

                    {isError && (
                        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-900">
                            <p className="font-semibold">Unable to run HomeFit 360 right now.</p>
                            <p className="mt-1 text-xs">{extractApiErrorMessage(error)}</p>
                        </div>
                    )}

                    {!isLoading && !isError && recommendations.length === 0 && (
                        <div className="rounded-2xl border border-[#e3e8f0] bg-white p-8 text-center">
                            <p className="text-base font-semibold text-[#0e1a2b]">
                                No active properties matched the selected criteria.
                            </p>
                            <p className="mt-1 text-xs text-[#6b778a]">
                                Try turning off &ldquo;Verified Listings Only&rdquo; or broadening the transaction type.
                            </p>
                        </div>
                    )}

                    {!isLoading &&
                        !isError &&
                        recommendations.map((rec, index) => (
                            <HomeFitScoreCard
                                key={rec.property.id}
                                recommendation={rec}
                                rank={index + 1}
                            />
                        ))}
                </div>
            </div>
        </div>
    );
}
