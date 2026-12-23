import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { AlertTriangle, ArrowLeft, Bath, BedDouble, Building2, Calendar, CalendarCheck, CheckCircle2, Clock, FileCheck2, GitCompareArrows, Heart, Hospital, Lock, MapPin, Maximize2, MessageSquare, Phone, Ruler, School, Share2, ShieldAlert, ShieldCheck, ShoppingBag, TrainFront, UserCheck, } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Skeleton } from '../../components/common/Skeleton';
import { HomeFitScoreCard } from '../../components/property/HomeFitScoreCard';
import { PropertyMap } from '../../components/property/PropertyMap';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { extractApiErrorMessage } from '../../services/apiClient';
import { submitEnquiry } from '../../services/enquiryService';
import { getAvailableSlots, scheduleVisit, } from '../../services/visitService';
import { analyzePropertyHomeFit, getPropertyById, resolvePropertyImageUrl, } from '../../services/propertyService';
import { formatAreaUnitLabel, formatInrPrice, } from '../../services/searchService';
import { addComparison, addFavourite, removeFavourite, } from '../../services/userService';

const DOC_STATUS_LABELS = {
    VERIFIED: { label: 'Verified', variant: 'emerald' },
    PENDING_VERIFICATION: { label: 'Pending Verification', variant: 'warning' },
    REJECTED: { label: 'Rejected', variant: 'danger' },
    NOT_UPLOADED: { label: 'Not Uploaded', variant: 'neutral' },
    NOT_APPLICABLE: { label: 'Not Applicable', variant: 'neutral' },
};

function createIdempotencyKey(prefix) {
    return `${prefix}-${crypto.randomUUID()}`;
}

function nextWorkingDayIso() {
    const candidate = new Date();
    candidate.setDate(candidate.getDate() + 1);
    if (candidate.getDay() === 0) {
        candidate.setDate(candidate.getDate() + 1);
    }
    return candidate.toISOString().split('T')[0];
}

function LoginGateNotice({ title, description, loginTo, registerTo, ctaLabel = 'Sign In to View' }) {
    return (<div className="flex flex-col gap-3 rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#1667c8]"/>
        <div>
          <p className="text-sm font-semibold text-[#0e1a2b]">{title}</p>
          <p className="text-xs text-[#64748b]">{description}</p>
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        <Link to={loginTo} className="rounded-lg bg-[#1667c8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0f52a6]">
          {ctaLabel}
        </Link>
        {registerTo && (<Link to={registerTo} className="rounded-lg border border-[#e3e8f0] bg-white px-4 py-2 text-xs font-semibold text-[#0e1a2b] hover:bg-slate-50">
            Register
          </Link>)}
      </div>
    </div>);
}

export default function PropertyDetailsPage() {
    const { id } = useParams();
    const { user } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const [selectedImageIdx, setSelectedImageIdx] = useState(0);
    const [saved, setSaved] = useState(false);
    const [enquiryOpen, setEnquiryOpen] = useState(false);
    const [enqName, setEnqName] = useState(user?.username || '');
    const [enqEmail, setEnqEmail] = useState(user?.email || '');
    const [enqPhone, setEnqPhone] = useState('');
    const [enqMessage, setEnqMessage] = useState('');
    const [idempotencyKey, setIdempotencyKey] = useState(() => `enq-${Date.now()}`);
    const [visitOpen, setVisitOpen] = useState(false);
    const [visitDate, setVisitDate] = useState(() => nextWorkingDayIso());
    const [selectedSlotStart, setSelectedSlotStart] = useState('');
    const [visitPhone, setVisitPhone] = useState('');
    const [visitNotes, setVisitNotes] = useState('');
    const [visitIdempotencyKey, setVisitIdempotencyKey] = useState(() => `visit-${Date.now()}`);
    const [homeFitBudget, setHomeFitBudget] = useState('6000000');
    const [homeFitResult, setHomeFitResult] = useState(null);

    const homeFitMutation = useMutation({
        mutationFn: () => analyzePropertyHomeFit(id, {
            transactionType: property?.transactionType || 'BUY',
            maxBudget: homeFitBudget ? Number(homeFitBudget) : null,
            preferredCity: property?.city || 'Vijayawada',
            preferredLocality: property?.locality || '',
            minBedrooms: property?.bedrooms || 2,
            familyNeedSchools: true,
            familyNeedHospitals: true,
            commuteNeedTransport: true,
            needSecurityAndLift: true,
            preferNegotiable: true,
        }),
        onSuccess: (res) => {
            setHomeFitResult(res);
        },
        onError: (err) => {
            showToast(extractApiErrorMessage(err, 'Unable to run HomeFit 360 check.'), 'error');
        },
    });

    const { data: property, isLoading, isError, error, refetch, } = useQuery({
        queryKey: ['property-detail', id, Boolean(user?.accessToken)],
        queryFn: () => getPropertyById(id),
        enabled: Boolean(id),
    });

    const enquiryMutation = useMutation({
        mutationFn: () => {
            if (!property)
                throw new Error('Property not loaded');
            return submitEnquiry({
                propertyId: property.id,
                propertyCode: property.propertyCode,
                propertyTitle: property.title,
                agentId: property.agentId,
                agentName: property.agentName,
                agentEmail: property.agentEmail,
                customerName: enqName.trim(),
                customerEmail: enqEmail.trim(),
                customerPhone: enqPhone.trim(),
                message: enqMessage.trim(),
                idempotencyKey,
            });
        },
        onSuccess: () => {
            showToast('Enquiry submitted! The assigned agent has been notified.', 'success');
            setEnquiryOpen(false);
            setEnqMessage('');
            setIdempotencyKey(createIdempotencyKey('enq'));
        },
        onError: (err) => {
            showToast(extractApiErrorMessage(err, 'Unable to submit enquiry.'), 'error');
        },
    });

    const { data: visitSlots, isLoading: slotsLoading } = useQuery({
        queryKey: ['visit-slots', property?.agentId, property?.id, visitDate],
        queryFn: () => getAvailableSlots(property.agentId, property.id, visitDate),
        enabled: Boolean(visitOpen && property && visitDate),
    });

    const visitMutation = useMutation({
        mutationFn: () => {
            if (!property)
                throw new Error('Property not loaded');
            return scheduleVisit({
                propertyId: property.id,
                propertyCode: property.propertyCode,
                propertyTitle: property.title,
                propertyCity: property.city,
                propertyLocality: property.locality,
                agentId: property.agentId,
                agentName: property.agentName,
                agentEmail: property.agentEmail,
                customerName: user?.username,
                customerPhone: visitPhone.trim() || undefined,
                visitDate,
                slotStart: selectedSlotStart,
                customerNotes: visitNotes.trim() || undefined,
                idempotencyKey: visitIdempotencyKey,
            });
        },
        onSuccess: () => {
            showToast('Site visit requested! Confirmation sent to your Visits dashboard.', 'success');
            setVisitOpen(false);
            setSelectedSlotStart('');
            setVisitNotes('');
            setVisitIdempotencyKey(createIdempotencyKey('visit'));
        },
        onError: (err) => {
            showToast(extractApiErrorMessage(err, 'Unable to schedule site visit.'), 'error');
        },
    });

    if (isLoading) {
        return (<div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6">
        <Skeleton className="h-6 w-40"/>
        <Skeleton className="aspect-[16/8] w-full rounded-2xl"/>
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2"/>
          <Skeleton className="h-64"/>
        </div>
      </div>);
    }

    if (isError || !property) {
        return (<div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-[#dc2626]"/>
        <h1 className="mt-3 font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b]">
          Unable to load property details
        </h1>
        <p className="mt-2 text-sm text-[#64748b]">
          {extractApiErrorMessage(error, 'This property may no longer be active or the property service is unavailable.')}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="outline" onClick={() => refetch()}>
            Retry
          </Button>
          <Link to="/search" className="inline-flex items-center gap-2 rounded-lg bg-[#0e1a2b] px-4 py-2 text-sm font-semibold text-white">
            <ArrowLeft className="h-4 w-4"/>
            Back to Search
          </Link>
        </div>
      </div>);
    }

    const images = property.images || [];
    const activeImage = images[selectedImageIdx]?.imageUrl || images[0]?.imageUrl || null;
    const unitLabel = formatAreaUnitLabel(property.measurement?.displayUnit);
    const measurement = property.measurement;
    const primaryArea = measurement?.superBuiltUpArea ??
        measurement?.builtUpArea ??
        measurement?.carpetArea ??
        measurement?.plotArea;
    const ownership = property.ownershipRecord;

    async function handleShare() {
        try {
            await navigator.clipboard.writeText(window.location.href);
            showToast('Property link copied to clipboard.', 'success');
        }
        catch {
            showToast('Copy the browser URL bar to share this listing.', 'info');
        }
    }

    const loginRedirectUrl = `/login?redirect=${encodeURIComponent(`/properties/${id}`)}`;
    const registerRedirectUrl = `/register?redirect=${encodeURIComponent(`/properties/${id}`)}`;

    function openEnquiryModal() {
        if (!user) {
            showToast('Please sign in to submit an enquiry.', 'info');
            navigate(loginRedirectUrl);
            return;
        }
        setEnqName((prev) => prev || user.username);
        setEnqEmail((prev) => prev || user.email);
        setEnquiryOpen(true);
    }

    function handleEnquirySubmit(e) {
        e.preventDefault();
        if (!enqName.trim() || !enqEmail.trim() || !enqPhone.trim() || !enqMessage.trim()) {
            showToast('Please complete all enquiry fields.', 'error');
            return;
        }
        enquiryMutation.mutate();
    }

    async function handleSaveToggle() {
        if (!property)
            return;
        if (!user) {
            showToast('Please sign in to save properties.', 'info');
            navigate(loginRedirectUrl);
            return;
        }
        try {
            if (saved) {
                await removeFavourite(property.id);
                setSaved(false);
                showToast(`Removed ${property.propertyCode} from saved properties.`, 'info');
            }
            else {
                await addFavourite({
                    propertyId: property.id,
                    propertyCode: property.propertyCode,
                    propertyTitle: property.title,
                    category: property.category,
                    transactionType: property.transactionType,
                    price: Number(property.price),
                    city: property.city,
                    locality: property.locality,
                    coverImageUrl: images[0]?.imageUrl,
                });
                setSaved(true);
                showToast(`Saved ${property.propertyCode} to your favourites!`, 'success');
            }
        }
        catch (err) {
            showToast(extractApiErrorMessage(err), 'error');
        }
    }

    async function handleCompare() {
        if (!property)
            return;
        if (!user) {
            showToast('Please sign in to compare properties.', 'info');
            navigate(loginRedirectUrl);
            return;
        }
        try {
            await addComparison({
                propertyId: property.id,
                propertyCode: property.propertyCode,
                propertyTitle: property.title,
                category: property.category,
                transactionType: property.transactionType,
                price: Number(property.price),
                city: property.city,
                locality: property.locality,
                bedrooms: property.bedrooms,
                bathrooms: property.bathrooms,
                areaDisplay: primaryArea != null ? `${primaryArea} ${unitLabel}` : null,
                verificationStatus: property.verificationStatus,
                coverImageUrl: images[0]?.imageUrl,
            });
            showToast(`Added ${property.propertyCode} to comparison list.`, 'success');
        }
        catch (err) {
            showToast(extractApiErrorMessage(err), 'error');
        }
    }

    return (<div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:pb-12">
      <Link to="/search" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0e1a2b] hover:text-[#0f8b6d]">
        <ArrowLeft className="h-4 w-4"/>
        Back to Search Results
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {/* SECTION 1 — PROPERTY OVERVIEW */}
          <section className="overflow-hidden rounded-2xl border border-[#e3e8f0] bg-white shadow-xs">
            <div className="relative aspect-[16/9] w-full bg-slate-100">
              <img src={resolvePropertyImageUrl(activeImage)} alt={property.title} className="h-full w-full object-cover"/>
              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <Badge variant="navy">
                  {property.transactionType === 'BUY'
            ? 'For Sale'
            : property.transactionType === 'RENT'
                ? 'For Rent'
                : 'For Lease'}
                </Badge>
                {property.verificationStatus === 'VERIFIED' ? (<Badge variant="emerald" className="bg-white/95">
                    <CheckCircle2 className="h-3.5 w-3.5"/>
                    Verified Listing
                  </Badge>) : (<Badge variant="warning" className="bg-white/95">
                    <Clock className="h-3.5 w-3.5"/>
                    {property.verificationStatus}
                  </Badge>)}
              </div>
            </div>

            {images.length > 1 && (<div className="flex gap-2.5 overflow-x-auto border-b border-slate-100 bg-[#f6f8fc] px-5 py-3">
                {images.map((img, idx) => (<button key={img.id} type="button" onClick={() => setSelectedImageIdx(idx)} className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 cursor-pointer ${idx === selectedImageIdx
                    ? 'border-[#0f8b6d]'
                    : 'border-transparent opacity-75 hover:opacity-100'}`}>
                    <img src={resolvePropertyImageUrl(img.imageUrl)} alt={img.fileName} className="h-full w-full object-cover"/>
                  </button>))}
              </div>)}

            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748b]">
                <span className="font-semibold text-[#0e1a2b]">
                  Property ID: {property.propertyCode}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5"/>
                  Listed {new Date(property.createdAt).toLocaleDateString('en-IN')}
                </span>
              </div>

              <h1 className="mt-2 font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b] sm:text-4xl">
                {property.title}
              </h1>

              <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm text-[#64748b]">
                <MapPin className="h-4 w-4 shrink-0 text-[#0f8b6d]"/>
                {user ? (<span>
                    {property.fullAddress ? `${property.fullAddress}, ` : ''}
                    {property.locality}, {property.city}, {property.district}, {property.stateName} –{' '}
                    {property.pinCode}
                  </span>) : (<span>
                    {property.locality}, {property.city}{' '}
                    <Link to={loginRedirectUrl} className="ml-1 font-semibold text-[#1667c8] hover:underline">
                      (Sign in to view full street address &amp; PIN code)
                    </Link>
                  </span>)}
              </p>

              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <p className="font-[Plus_Jakarta_Sans] text-2xl font-bold text-[#0e1a2b] sm:text-3xl">
                  {formatInrPrice(Number(property.price), property.transactionType)}
                </p>
                {property.negotiable && <Badge variant="emerald">Negotiable</Badge>}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-4">
                {property.bedrooms != null && (<div className="flex items-center gap-2 text-[#1e293b]">
                    <BedDouble className="h-4 w-4 text-[#0f8b6d]"/>
                    <span>
                      <strong>{property.bedrooms}</strong> BHK
                    </span>
                  </div>)}
                {property.bathrooms != null && (<div className="flex items-center gap-2 text-[#1e293b]">
                    <Bath className="h-4 w-4 text-[#0f8b6d]"/>
                    <span>
                      <strong>{property.bathrooms}</strong> Bathrooms
                    </span>
                  </div>)}
                {primaryArea != null && (<div className="flex items-center gap-2 text-[#1e293b]">
                    <Maximize2 className="h-4 w-4 text-[#0f8b6d]"/>
                    <span>
                      <strong>{Number(primaryArea).toLocaleString('en-IN')}</strong> {unitLabel}
                    </span>
                  </div>)}
                <div className="flex items-center gap-2 text-[#1e293b]">
                  <Building2 className="h-4 w-4 text-[#0f8b6d]"/>
                  <span>{property.category.replace(/_/g, ' ')}</span>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2 — PROPERTY DESCRIPTION */}
          <section className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-5">
            <h2 className="font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0e1a2b]">
              Property Description &amp; Specifications
            </h2>
            <p className="text-sm leading-relaxed text-[#475569]">{property.description}</p>

            <div className="grid gap-3 rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4 text-sm sm:grid-cols-2 md:grid-cols-3">
              {property.furnishingStatus && (<div>
                  <span className="text-xs text-[#64748b]">Furnishing</span>
                  <p className="font-semibold text-[#0e1a2b]">{property.furnishingStatus}</p>
                </div>)}
              {property.propertyCondition && (<div>
                  <span className="text-xs text-[#64748b]">Condition</span>
                  <p className="font-semibold text-[#0e1a2b]">{property.propertyCondition}</p>
                </div>)}
              {property.facingDirection && (<div>
                  <span className="text-xs text-[#64748b]">Facing</span>
                  <p className="font-semibold text-[#0e1a2b]">{property.facingDirection}</p>
                </div>)}
              {property.propertyAge && (<div>
                  <span className="text-xs text-[#64748b]">Age of Property</span>
                  <p className="font-semibold text-[#0e1a2b]">{property.propertyAge}</p>
                </div>)}
              {property.floorNumber != null && (<div>
                  <span className="text-xs text-[#64748b]">Floor</span>
                  <p className="font-semibold text-[#0e1a2b]">
                    {property.floorNumber} of {property.totalFloors ?? '-'}
                  </p>
                </div>)}
              {property.parking && (<div>
                  <span className="text-xs text-[#64748b]">Parking</span>
                  <p className="font-semibold text-[#0e1a2b]">{property.parking}</p>
                </div>)}
              {property.societyName && (<div>
                  <span className="text-xs text-[#64748b]">Society / Project</span>
                  <p className="font-semibold text-[#0e1a2b]">{property.societyName}</p>
                </div>)}
              {property.maintenanceCharges != null && (<div>
                  <span className="text-xs text-[#64748b]">Maintenance</span>
                  <p className="font-semibold text-[#0e1a2b]">
                    ₹{Number(property.maintenanceCharges).toLocaleString('en-IN')} / mo
                  </p>
                </div>)}
              {property.surveyNumber && (<div>
                  <span className="text-xs text-[#64748b]">Survey Number</span>
                  <p className="font-semibold text-[#0e1a2b]">{property.surveyNumber}</p>
                </div>)}
              {property.landClassification && (<div>
                  <span className="text-xs text-[#64748b]">Land Classification</span>
                  <p className="font-semibold text-[#0e1a2b]">{property.landClassification}</p>
                </div>)}
              {property.securityDeposit != null && (<div>
                  <span className="text-xs text-[#64748b]">Security Deposit</span>
                  <p className="font-semibold text-[#0e1a2b]">
                    ₹{Number(property.securityDeposit).toLocaleString('en-IN')}
                  </p>
                </div>)}
              {property.leaseDurationMonths != null && (<div>
                  <span className="text-xs text-[#64748b]">Lease Duration</span>
                  <p className="font-semibold text-[#0e1a2b]">
                    {property.leaseDurationMonths} Months
                  </p>
                </div>)}
            </div>

            {property.amenities && property.amenities.length > 0 && (<div>
                <h3 className="text-sm font-semibold text-[#0e1a2b]">Amenities</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {property.amenities.map((amenity) => (<Badge key={amenity} variant="neutral">
                      {amenity}
                    </Badge>))}
                </div>
              </div>)}
          </section>

          {/* SECTION 3 — PROPERTY MEASUREMENTS */}
          <section className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Ruler className="h-5 w-5 text-[#0f8b6d]"/>
              <h2 className="font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0e1a2b]">
                Property Measurements
              </h2>
            </div>

            {!user ? (<LoginGateNotice title="Sign in to view detailed area & plot measurements" description="Carpet area, built-up breakdown, and exact dimensions are available after login." loginTo={loginRedirectUrl} registerTo={registerRedirectUrl} ctaLabel="Sign In"/>) : !measurement ? (<p className="text-sm text-[#64748b]">
                Detailed area measurements have not been supplied for this property.
              </p>) : (<div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                {measurement.carpetArea != null && (<div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-3.5">
                    <span className="text-xs text-[#64748b]">Carpet Area</span>
                    <p className="mt-1 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
                      {Number(measurement.carpetArea).toLocaleString('en-IN')} {unitLabel}
                    </p>
                  </div>)}
                {measurement.builtUpArea != null && (<div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-3.5">
                    <span className="text-xs text-[#64748b]">Built-up Area</span>
                    <p className="mt-1 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
                      {Number(measurement.builtUpArea).toLocaleString('en-IN')} {unitLabel}
                    </p>
                  </div>)}
                {measurement.superBuiltUpArea != null && (<div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-3.5">
                    <span className="text-xs text-[#64748b]">Super Built-up Area</span>
                    <p className="mt-1 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
                      {Number(measurement.superBuiltUpArea).toLocaleString('en-IN')} {unitLabel}
                    </p>
                  </div>)}
                {measurement.balconyArea != null && (<div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-3.5">
                    <span className="text-xs text-[#64748b]">Balcony Area</span>
                    <p className="mt-1 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
                      {Number(measurement.balconyArea).toLocaleString('en-IN')} {unitLabel}
                    </p>
                  </div>)}
                {measurement.plotArea != null && (<div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-3.5">
                    <span className="text-xs text-[#64748b]">Plot / Land Area</span>
                    <p className="mt-1 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
                      {Number(measurement.plotArea).toLocaleString('en-IN')} {unitLabel}
                    </p>
                  </div>)}
                {measurement.plotLength != null && (<div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-3.5">
                    <span className="text-xs text-[#64748b]">Plot Length</span>
                    <p className="mt-1 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
                      {Number(measurement.plotLength).toLocaleString('en-IN')} ft
                    </p>
                  </div>)}
                {measurement.plotWidth != null && (<div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-3.5">
                    <span className="text-xs text-[#64748b]">Plot Width</span>
                    <p className="mt-1 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
                      {Number(measurement.plotWidth).toLocaleString('en-IN')} ft
                    </p>
                  </div>)}
                {property.roadWidthFt != null && (<div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-3.5">
                    <span className="text-xs text-[#64748b]">Road Width</span>
                    <p className="mt-1 font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
                      {Number(property.roadWidthFt).toLocaleString('en-IN')} ft
                    </p>
                  </div>)}
              </div>)}
          </section>

          {/* SECTION 4 — OWNERSHIP HISTORY */}
          <section className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#0f8b6d]"/>
              <h2 className="font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0e1a2b]">
                Ownership History
              </h2>
            </div>

            {!user ? (<LoginGateNotice title="Login required to view ownership history & transfer records" description="Ownership verification logs and builder/title history are protected for signed-in users." loginTo={loginRedirectUrl}/>) : !ownership || !ownership.ownershipHistoryAvailable ? (<div className="rounded-xl border border-slate-200 bg-[#f6f8fc] p-4 text-sm text-[#475569]">
                Ownership history has not been provided or verified.
              </div>) : (<div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {ownership.newlyDeveloped && (<Badge variant="emerald">New Property / First Sale</Badge>)}
                  <Badge variant="navy">
                    Documentary Status: {ownership.documentaryVerificationStatus || 'UNVERIFIED'}
                  </Badge>
                  <Badge variant="neutral">
                    Current Ownership: {ownership.currentOwnershipStatus || 'UNVERIFIED'}
                  </Badge>
                </div>

                <div className="grid gap-3 rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4 text-sm sm:grid-cols-2">
                  {ownership.previousTransfersCount != null && (<div>
                      <span className="text-xs text-[#64748b]">Documented Previous Transfers</span>
                      <p className="font-semibold text-[#0e1a2b]">
                        {ownership.previousTransfersCount}
                      </p>
                    </div>)}
                  {ownership.previousOwnershipPeriod && (<div>
                      <span className="text-xs text-[#64748b]">Previous Ownership Period</span>
                      <p className="font-semibold text-[#0e1a2b]">
                        {ownership.previousOwnershipPeriod}
                      </p>
                    </div>)}
                  {ownership.lastTransferDate && (<div>
                      <span className="text-xs text-[#64748b]">Transfer Date</span>
                      <p className="font-semibold text-[#0e1a2b]">{ownership.lastTransferDate}</p>
                    </div>)}
                  {ownership.developerName && (<div>
                      <span className="text-xs text-[#64748b]">Developer / Builder</span>
                      <p className="font-semibold text-[#0e1a2b]">{ownership.developerName}</p>
                    </div>)}
                  {ownership.titleStatus && (<div>
                      <span className="text-xs text-[#64748b]">Title Status</span>
                      <p className="font-semibold text-[#0e1a2b]">{ownership.titleStatus}</p>
                    </div>)}
                  {ownership.approvals && (<div>
                      <span className="text-xs text-[#64748b]">Approvals</span>
                      <p className="font-semibold text-[#0e1a2b]">{ownership.approvals}</p>
                    </div>)}
                </div>

                {ownership.redactedSummary && (<p className="text-sm text-[#475569]">{ownership.redactedSummary}</p>)}
              </div>)}
          </section>

          {/* SECTION 5 — LAND AND LEGAL DOCUMENTS */}
          <section className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FileCheck2 className="h-5 w-5 text-[#0f8b6d]"/>
              <h2 className="font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0e1a2b]">
                Land &amp; Legal Documents
              </h2>
            </div>

            {!user ? (<LoginGateNotice title="Sign in to inspect legal & land document verification" description="Sale deeds, EC status, RERA records, and survey approvals require an authenticated account." loginTo={loginRedirectUrl}/>) : property.documents && property.documents.length > 0 ? (<div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#e3e8f0] text-xs uppercase text-[#64748b]">
                    <tr>
                      <th className="py-2.5 pr-4">Document</th>
                      <th className="py-2.5 pr-4">Availability</th>
                      <th className="py-2.5 pr-4">Verification Status</th>
                      <th className="py-2.5">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {property.documents.map((doc) => {
                const statusMeta = DOC_STATUS_LABELS[doc.verificationStatus] || {
                    label: doc.verificationStatus,
                    variant: 'neutral',
                };
                return (<tr key={doc.id || doc.documentType}>
                          <td className="py-3 pr-4 font-medium text-[#0e1a2b]">
                            {doc.documentName}
                          </td>
                          <td className="py-3 pr-4 text-xs text-[#475569]">
                            {doc.uploaded ? 'Uploaded' : 'Not Uploaded'}
                          </td>
                          <td className="py-3 pr-4">
                            <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                          </td>
                          <td className="py-3 text-xs text-[#64748b]">
                            {doc.verifiedBy
                        ? `Verified by ${doc.verifiedBy}`
                        : doc.remarks || '—'}
                          </td>
                        </tr>);
            })}
                  </tbody>
                </table>
              </div>) : (<p className="text-sm text-[#64748b]">
                No legal documents have been uploaded for this listing yet.
              </p>)}

            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0"/>
              <span>
                Document upload does not equal legal certification. Platform verification is
                not a substitute for independent legal due diligence.
              </span>
            </div>
          </section>

          {/* SECTION 6 — LOCATION AND MAP */}
          <section className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-5">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#0f8b6d]"/>
              <h2 className="font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0e1a2b]">
                Location &amp; Nearby Facilities
              </h2>
            </div>

            {!user ? (<LoginGateNotice title="Exact address, interactive map & nearby landmarks require sign-in" description={`Currently showing general area (${property.locality}, ${property.city}). Sign in to view exact street address, PIN code, and interactive map pin.`} loginTo={loginRedirectUrl} ctaLabel="Sign In to View Map"/>) : (<>
                <div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-3.5 text-sm text-[#1e293b]">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
                    Full Property Address
                  </span>
                  <p className="mt-1 font-medium text-[#0e1a2b]">
                    {property.fullAddress ? `${property.fullAddress}, ` : ''}
                    {property.locality}, {property.city}, {property.district}, {property.stateName} – {property.pinCode}
                  </p>
                </div>

                <PropertyMap latitude={property.latitude} longitude={property.longitude} title={property.title} locality={property.locality} city={property.city}/>

                <div className="grid gap-3 sm:grid-cols-2">
                  {property.nearbySchools && (<div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-3.5 text-xs">
                      <p className="flex items-center gap-1.5 font-semibold text-[#0e1a2b]">
                        <School className="h-4 w-4 text-[#0f8b6d]"/>
                        Nearby Schools
                      </p>
                      <p className="mt-1 text-[#475569]">{property.nearbySchools}</p>
                    </div>)}
                  {property.nearbyHospitals && (<div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-3.5 text-xs">
                      <p className="flex items-center gap-1.5 font-semibold text-[#0e1a2b]">
                        <Hospital className="h-4 w-4 text-[#0f8b6d]"/>
                        Hospitals
                      </p>
                      <p className="mt-1 text-[#475569]">{property.nearbyHospitals}</p>
                    </div>)}
                  {property.nearbyTransport && (<div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-3.5 text-xs">
                      <p className="flex items-center gap-1.5 font-semibold text-[#0e1a2b]">
                        <TrainFront className="h-4 w-4 text-[#0f8b6d]"/>
                        Public Transport
                      </p>
                      <p className="mt-1 text-[#475569]">{property.nearbyTransport}</p>
                    </div>)}
                  {property.nearbyShopping && (<div className="rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-3.5 text-xs">
                      <p className="flex items-center gap-1.5 font-semibold text-[#0e1a2b]">
                        <ShoppingBag className="h-4 w-4 text-[#0f8b6d]"/>
                        Shopping Centres
                      </p>
                      <p className="mt-1 text-[#475569]">{property.nearbyShopping}</p>
                    </div>)}
                </div>
              </>)}
          </section>
        </div>

        {/* SIDEBAR: SECTION 7 (AGENT INFO) & SECTION 8 (CUSTOMER ACTIONS) */}
        <aside className="space-y-5">
          <div className="sticky top-24 space-y-5">
            <section className="rounded-2xl border border-[#e3e8f0] bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0e1a2b] font-[Plus_Jakarta_Sans] text-lg font-bold text-white">
                  {property.agentName.charAt(0)}
                </div>
                <div>
                  <h2 className="font-[Plus_Jakarta_Sans] text-base font-bold text-[#0e1a2b]">
                    {property.agentName}
                  </h2>
                  <p className="inline-flex items-center gap-1 text-xs font-medium text-[#0f8b6d]">
                    <UserCheck className="h-3.5 w-3.5"/>
                    {property.agentVerified ? 'Verified Agent' : 'Listing Agent'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                {!user && (<p className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs text-[#0e1a2b]">
                    Please <Link to={loginRedirectUrl} className="font-semibold text-[#1667c8] underline">sign in</Link> to unlock full address, documents, agent contact, and visit booking.
                  </p>)}
                <Button variant="accent" size="lg" className="w-full" onClick={() => {
            if (!user) {
                showToast('Please sign in to schedule a site visit.', 'info');
                navigate(loginRedirectUrl);
                return;
            }
            setSelectedSlotStart('');
            setVisitIdempotencyKey(`visit-${Date.now()}`);
            setVisitOpen(true);
        }}>
                  <CalendarCheck className="h-4 w-4"/>
                  Schedule Site Visit
                </Button>

                <Button variant="primary" size="lg" className="w-full" onClick={openEnquiryModal}>
                  <MessageSquare className="h-4 w-4"/>
                  Send Enquiry
                </Button>

                <Button variant="outline" className="w-full" onClick={() => {
            if (!user) {
                showToast('Please sign in to view agent contact details.', 'info');
                navigate(loginRedirectUrl);
                return;
            }
            showToast(`Agent contact email: ${property.agentEmail}`, 'info');
        }}>
                  <Phone className="h-4 w-4"/>
                  Contact Agent
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-4">
                <Button variant="ghost" size="sm" onClick={handleSaveToggle}>
                  <Heart className={`h-4 w-4 ${saved ? 'fill-rose-600 text-rose-600' : ''}`}/>
                  Save
                </Button>
                <Button variant="ghost" size="sm" onClick={handleCompare}>
                  <GitCompareArrows className="h-4 w-4"/>
                  Compare
                </Button>
                <Button variant="ghost" size="sm" onClick={handleShare}>
                  <Share2 className="h-4 w-4"/>
                  Share
                </Button>
              </div>
            </section>

            {/* HOMEFIT 360 SUITABILITY PANEL */}
            <section className="rounded-2xl border border-[#e3e8f0] bg-white p-6 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-[Plus_Jakarta_Sans] text-sm font-bold text-[#0e1a2b]">
                  HomeFit 360 Suitability Check
                </h2>
                <Link to="/homefit-360" className="text-xs font-semibold text-[#1667c8] hover:underline">
                  Full Analyzer
                </Link>
              </div>
              <p className="text-xs text-[#6b778a]">
                Evaluate this property against your target budget, lifestyle needs, and document status.
              </p>
              <div className="flex gap-2">
                <Input
                  id="detail-homefit-budget"
                  type="number"
                  min="0"
                  aria-label="Target budget in INR"
                  value={homeFitBudget}
                  onChange={(e) => setHomeFitBudget(e.target.value)}
                  placeholder="Budget (₹)"
                />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => homeFitMutation.mutate()}
                  disabled={homeFitMutation.isPending}
                >
                  {homeFitMutation.isPending ? 'Scoring...' : 'Analyze'}
                </Button>
              </div>
              {homeFitResult && (
                <div className="pt-2">
                  <HomeFitScoreCard recommendation={homeFitResult} compact/>
                </div>
              )}
            </section>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-[#e3e8f0] bg-white px-4 py-3 shadow-lg lg:hidden">
        <Button variant="outline" className="flex-1" onClick={openEnquiryModal}>
          Send Enquiry
        </Button>
        <Button variant="accent" className="flex-1" onClick={() => {
            if (!user) {
                showToast('Please sign in to schedule a site visit.', 'info');
                navigate(loginRedirectUrl);
                return;
            }
            setSelectedSlotStart('');
            setVisitIdempotencyKey(`visit-${Date.now()}`);
            setVisitOpen(true);
        }}>
          Schedule Visit
        </Button>
      </div>

      {/* Enquiry Modal */}
      {enquiryOpen && (<div role="dialog" aria-modal="true" aria-label="Send property enquiry" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form onSubmit={handleEnquirySubmit} className="w-full max-w-md space-y-4 rounded-2xl border border-[#e3e8f0] bg-white p-6 shadow-xl">
            <h2 className="font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0e1a2b]">
              Enquire About {property.propertyCode}
            </h2>
            <p className="text-xs text-[#64748b]">
              Message goes directly to {property.agentName}.
            </p>
            <Input label="Your Name" value={enqName} onChange={(e) => setEnqName(e.target.value)} required/>
            <Input label="Email" type="email" value={enqEmail} onChange={(e) => setEnqEmail(e.target.value)} required/>
            <Input label="Phone Number" type="tel" value={enqPhone} onChange={(e) => setEnqPhone(e.target.value)} placeholder="+91 9876543210" required/>
            <div className="space-y-1.5">
              <label htmlFor="enq-msg" className="block text-sm font-medium text-[#1e293b]">
                Message
              </label>
              <textarea id="enq-msg" rows={3} required value={enqMessage} onChange={(e) => setEnqMessage(e.target.value)} placeholder="Ask about availability, documents, or price negotiation..." className="w-full rounded-lg border border-[#e3e8f0] p-3 text-sm"/>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEnquiryOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="accent" loading={enquiryMutation.isPending}>
                Submit Enquiry
              </Button>
            </div>
          </form>
        </div>)}

      {/* Schedule Site Visit Modal */}
      {visitOpen && (<div role="dialog" aria-modal="true" aria-label="Schedule site visit" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form onSubmit={(e) => {
                e.preventDefault();
                if (!selectedSlotStart) {
                    showToast('Please select an available time slot.', 'error');
                    return;
                }
                visitMutation.mutate();
            }} className="w-full max-w-md space-y-4 rounded-2xl border border-[#e3e8f0] bg-white p-6 shadow-xl">
            <h2 className="font-[Plus_Jakarta_Sans] text-xl font-bold text-[#0e1a2b]">
              Schedule Site Visit — {property.propertyCode}
            </h2>
            <p className="text-xs text-[#64748b]">
              Tour with {property.agentName}. Past dates and booked slots are automatically blocked.
            </p>

            <Input label="Preferred Date" type="date" min={new Date().toISOString().split('T')[0]} value={visitDate} onChange={(e) => {
                setVisitDate(e.target.value);
                setSelectedSlotStart('');
            }} required/>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-[#1e293b]">
                Available Time Slots
              </span>
              {slotsLoading ? (<Skeleton className="h-20 w-full"/>) : !visitSlots || visitSlots.length === 0 ? (<p className="rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] p-3 text-xs text-[#64748b]">
                  No slots configured on this day (e.g. Sunday off). Choose another date.
                </p>) : (<div className="grid grid-cols-3 gap-2">
                  {visitSlots.map((slot) => (<button key={slot.startTime} type="button" disabled={!slot.available} title={slot.reason || 'Available'} onClick={() => setSelectedSlotStart(slot.startTime)} className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${!slot.available
                        ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through'
                        : selectedSlotStart === slot.startTime
                            ? 'border-[#0f8b6d] bg-[#0f8b6d] text-white'
                            : 'border-[#e3e8f0] bg-white text-[#0e1a2b] hover:border-[#0f8b6d]'}`}>
                      {slot.startTime.slice(0, 5)}
                    </button>))}
                </div>)}
            </div>

            <Input label="Phone Number (optional)" type="tel" value={visitPhone} onChange={(e) => setVisitPhone(e.target.value)} placeholder="+91 9876543210"/>

            <Input label="Notes for Agent (optional)" value={visitNotes} onChange={(e) => setVisitNotes(e.target.value)} placeholder="Any specific documents or areas you want to inspect..."/>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setVisitOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="accent" loading={visitMutation.isPending}>
                Confirm Site Visit
              </Button>
            </div>
          </form>
        </div>)}
    </div>);
}
