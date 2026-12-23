import { AlertTriangle, ArrowRight, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../common/Badge';
import { formatInrPrice } from '../../services/searchService';
import { resolvePropertyImageUrl } from '../../services/propertyService';

function tierBadgeVariant(tier) {
    if (tier === 'Strong Match') return 'emerald';
    if (tier === 'Good Fit') return 'navy';
    if (tier === 'Moderate Fit') return 'warning';
    return 'danger';
}

function formatVerificationLabel(status) {
    if (status === 'VERIFIED') return 'Verified';
    if (status === 'PENDING_VERIFICATION') return 'Pending Verification';
    if (status === 'REJECTED') return 'Rejected';
    return status || 'Unverified';
}

function PillarBar({ label, score, max }) {
    const pct = max > 0 ? Math.min(100, Math.round((score / max) * 100)) : 0;
    return (
        <div>
            <div className="flex items-center justify-between text-xs font-medium text-[#3f4d63]">
                <span>{label}</span>
                <span className="font-semibold text-[#0e1a2b]">
                    {score}/{max}
                </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                <div
                    className="h-full rounded-full bg-[#1667c8] transition-all duration-300"
                    style={{ width: `${pct}%` }}
                />
            </div>
        </div>
    );
}

export function HomeFitScoreCard({ recommendation, rank, compact = false }) {
    const {
        property,
        suitabilityScore,
        fitTier,
        breakdown,
        whyRecommended = [],
        verificationHighlights = [],
        pricePerSqft,
        localityAvgPricePerSqft,
        estimatedMonthlyOutflow,
        disclaimer,
    } = recommendation;

    const coverUrl =
        property.images?.find((img) => img.cover)?.imageUrl ||
        property.images?.[0]?.imageUrl;

    const displayPrice =
        property.transactionType === 'RENT' && property.monthlyRent
            ? property.monthlyRent
            : property.price;

    return (
        <article className="rounded-2xl border border-[#e3e8f0] bg-white p-5 shadow-xs transition hover:border-[#cbd5e1]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 gap-4">
                    {!compact && (
                        <img
                            src={resolvePropertyImageUrl(coverUrl)}
                            alt={property.title}
                            className="h-24 w-28 shrink-0 rounded-xl border border-[#e3e8f0] object-cover"
                        />
                    )}
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            {rank != null && (
                                <span className="rounded-md bg-[#f6f8fc] px-2 py-0.5 text-xs font-semibold text-[#0e1a2b] border border-[#e3e8f0]">
                                    #{rank}
                                </span>
                            )}
                            <Badge variant={tierBadgeVariant(fitTier)}>{fitTier}</Badge>
                            <Badge variant={property.verificationStatus === 'VERIFIED' ? 'emerald' : 'warning'}>
                                {property.verificationStatus === 'VERIFIED' && (
                                    <ShieldCheck className="mr-1 h-3 w-3" />
                                )}
                                {formatVerificationLabel(property.verificationStatus)}
                            </Badge>
                        </div>

                        <h3 className="mt-2 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
                            {property.title}
                        </h3>

                        <p className="mt-1 flex items-center gap-1.5 text-xs text-[#6b778a]">
                            <MapPin className="h-3.5 w-3.5 text-[#0f8b6d]" />
                            <span>
                                {property.locality}, {property.city} ({property.propertyCode})
                            </span>
                        </p>

                        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#3f4d63]">
                            <span className="text-sm font-bold text-[#0e1a2b]">
                                {formatInrPrice(displayPrice)}
                                {property.transactionType === 'RENT' ? '/mo' : ''}
                            </span>
                            {pricePerSqft != null && (
                                <span>
                                    {formatInrPrice(pricePerSqft)}/sq.ft.
                                    {localityAvgPricePerSqft != null
                                        ? ` (Area avg ${formatInrPrice(localityAvgPricePerSqft)})`
                                        : ''}
                                </span>
                            )}
                            {estimatedMonthlyOutflow != null && Number(estimatedMonthlyOutflow) > 0 && (
                                <span>
                                    Est. Monthly Outflow: <strong>{formatInrPrice(estimatedMonthlyOutflow)}/mo</strong>
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex shrink-0 flex-row items-baseline justify-between gap-2 rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] px-4 py-3 sm:flex-col sm:items-center sm:text-center">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6b778a]">
                        Score
                    </span>
                    <div className="font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
                        {suitabilityScore}
                        <span className="text-xs font-medium text-[#6b778a]">/100</span>
                    </div>
                </div>
            </div>

            <div className="mt-4 grid gap-3 rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4 sm:grid-cols-2">
                <PillarBar label="Financial Fit" score={breakdown.financialScore} max={30} />
                <PillarBar label="Space & Family Fit" score={breakdown.spaceAndFamilyScore} max={25} />
                <PillarBar
                    label="Location & Lifestyle"
                    score={breakdown.locationAndLifestyleScore}
                    max={25}
                />
                <PillarBar
                    label="Verification & Trust"
                    score={breakdown.verificationAndTrustScore}
                    max={20}
                />
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
                        <CheckCircle2 className="h-4 w-4 text-[#0f8b6d]" />
                        Why Recommended
                    </p>
                    {whyRecommended.length > 0 ? (
                        <ul className="mt-2 space-y-1.5 text-xs text-[#3f4d63]">
                            {whyRecommended.map((reason, idx) => (
                                <li key={idx} className="leading-relaxed">
                                    {reason}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-2 text-xs text-[#6b778a]">
                            Matches general criteria. Adjust budget or priorities to refine.
                        </p>
                    )}
                </div>

                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                        Needs Further Verification
                    </p>
                    {verificationHighlights.length > 0 ? (
                        <ul className="mt-2 space-y-1.5 text-xs text-[#3f4d63]">
                            {verificationHighlights.map((gap, idx) => (
                                <li key={idx} className="leading-relaxed">
                                    {gap}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-2 text-xs text-[#6b778a]">
                            No missing verification items flagged in declared records.
                        </p>
                    )}
                </div>
            </div>

            {disclaimer && (
                <p className="mt-3 text-[11px] leading-relaxed text-[#6b778a]">{disclaimer}</p>
            )}

            {!compact && (
                <div className="mt-3 flex justify-end border-t border-slate-100 pt-3">
                    <Link
                        to={`/properties/${property.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0e1a2b] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1b3252]"
                    >
                        View Property Details
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>
            )}
        </article>
    );
}
