import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, ShieldAlert, Star, Trash2, UploadCloud } from 'lucide-react';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { resolvePropertyImageUrl } from '../../services/propertyService';
import type {
  AreaUnit,
  PropertyCategory,
  PropertyDetailDto,
  PropertyDocumentDto,
  PropertyImageDto,
  PropertyRequestDto,
  TransactionType,
} from '../../types/property';

const CATEGORY_OPTIONS: { value: PropertyCategory; label: string }[] = [
  { value: 'APARTMENT', label: 'Apartment' },
  { value: 'INDEPENDENT_HOUSE', label: 'Independent House' },
  { value: 'VILLA', label: 'Villa' },
  { value: 'RESIDENTIAL_PLOT', label: 'Residential Plot' },
  { value: 'COMMERCIAL_PROPERTY', label: 'Commercial Property' },
  { value: 'AGRICULTURAL_LAND', label: 'Agricultural Land' },
];

const TRANSACTION_OPTIONS: { value: TransactionType; label: string }[] = [
  { value: 'BUY', label: 'For Sale' },
  { value: 'RENT', label: 'For Rent' },
  { value: 'LEASE', label: 'For Lease' },
];

const AREA_UNIT_OPTIONS: { value: AreaUnit; label: string }[] = [
  { value: 'SQ_FT', label: 'Square Feet (sq.ft.)' },
  { value: 'SQ_YARDS', label: 'Square Yards (sq. yards)' },
  { value: 'SQ_METRES', label: 'Square Metres (sq.m.)' },
  { value: 'ACRES', label: 'Acres' },
  { value: 'CENTS', label: 'Cents' },
];

const DEFAULT_DOCUMENT_TEMPLATES: { type: string; name: string }[] = [
  { type: 'SALE_DEED', name: 'Sale Deed' },
  { type: 'MOTHER_DEED', name: 'Mother Deed' },
  { type: 'ENCUMBRANCE_CERTIFICATE', name: 'Encumbrance Certificate (EC)' },
  { type: 'PROPERTY_TAX', name: 'Property Tax Receipts' },
  { type: 'APPROVED_PLAN', name: 'Approved Building Plan' },
  { type: 'CRDA_APPROVAL', name: 'CRDA / RERA / Layout Approval' },
  { type: 'SURVEY_RECORD', name: 'Survey Records / Pattadar Passbook' },
];

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

interface PropertyFormProps {
  initialData?: PropertyDetailDto;
  submitLabel: string;
  submitting: boolean;
  onSubmit: (
    payload: PropertyRequestDto,
    newFiles: File[],
    coverIndex: number
  ) => Promise<void>;
  onDeleteExistingImage?: (imageId: number) => Promise<void>;
}

export function PropertyForm({
  initialData,
  submitLabel,
  submitting,
  onSubmit,
  onDeleteExistingImage,
}: PropertyFormProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [category, setCategory] = useState<PropertyCategory>(
    initialData?.category || 'APARTMENT'
  );
  const [transactionType, setTransactionType] = useState<TransactionType>(
    initialData?.transactionType || 'BUY'
  );
  const [price, setPrice] = useState(initialData ? String(initialData.price) : '');
  const [negotiable, setNegotiable] = useState(initialData?.negotiable ?? true);
  const [propertyCondition, setPropertyCondition] = useState(
    initialData?.propertyCondition || 'Ready to Move'
  );
  const [furnishingStatus, setFurnishingStatus] = useState(
    initialData?.furnishingStatus || 'Semi-Furnished'
  );

  // Rental fields
  const [monthlyRent, setMonthlyRent] = useState(
    initialData?.monthlyRent ? String(initialData.monthlyRent) : ''
  );
  const [securityDeposit, setSecurityDeposit] = useState(
    initialData?.securityDeposit ? String(initialData.securityDeposit) : ''
  );
  const [leaseDurationMonths, setLeaseDurationMonths] = useState(
    initialData?.leaseDurationMonths ? String(initialData.leaseDurationMonths) : '11'
  );
  const [availableFrom, setAvailableFrom] = useState(initialData?.availableFrom || '');

  // Location
  const [stateName, setStateName] = useState(initialData?.stateName || 'Andhra Pradesh');
  const [district, setDistrict] = useState(initialData?.district || 'NTR');
  const [city, setCity] = useState(initialData?.city || 'Vijayawada');
  const [locality, setLocality] = useState(initialData?.locality || '');
  const [fullAddress, setFullAddress] = useState(initialData?.fullAddress || '');
  const [pinCode, setPinCode] = useState(initialData?.pinCode || '520010');

  // Specifications
  const [bedrooms, setBedrooms] = useState(
    initialData?.bedrooms != null ? String(initialData.bedrooms) : '2'
  );
  const [bathrooms, setBathrooms] = useState(
    initialData?.bathrooms != null ? String(initialData.bathrooms) : '2'
  );
  const [balconies, setBalconies] = useState(
    initialData?.balconies != null ? String(initialData.balconies) : '1'
  );
  const [floorNumber, setFloorNumber] = useState(
    initialData?.floorNumber != null ? String(initialData.floorNumber) : ''
  );
  const [totalFloors, setTotalFloors] = useState(
    initialData?.totalFloors != null ? String(initialData.totalFloors) : ''
  );
  const [parking, setParking] = useState(initialData?.parking || '1 Covered Car Parking');
  const [facingDirection, setFacingDirection] = useState(
    initialData?.facingDirection || 'East'
  );
  const [propertyAge, setPropertyAge] = useState(initialData?.propertyAge || 'New');
  const [societyName, setSocietyName] = useState(initialData?.societyName || '');
  const [maintenanceCharges, setMaintenanceCharges] = useState(
    initialData?.maintenanceCharges != null ? String(initialData.maintenanceCharges) : ''
  );
  const [liftAvailable, setLiftAvailable] = useState(initialData?.liftAvailable ?? true);
  const [waterSupply, setWaterSupply] = useState(
    initialData?.waterSupply || 'Municipal & Borewell'
  );
  const [securityAvailable, setSecurityAvailable] = useState(
    initialData?.securityAvailable ?? true
  );
  const [amenitiesText, setAmenitiesText] = useState(
    initialData?.amenities?.join(', ') || 'Covered Parking, Lift, Security'
  );

  // Plot / Land fields
  const [surveyNumber, setSurveyNumber] = useState(initialData?.surveyNumber || '');
  const [landClassification, setLandClassification] = useState(
    initialData?.landClassification || ''
  );
  const [roadAccess, setRoadAccess] = useState(initialData?.roadAccess || '');
  const [roadWidthFt, setRoadWidthFt] = useState(
    initialData?.roadWidthFt != null ? String(initialData.roadWidthFt) : ''
  );
  const [landUse, setLandUse] = useState(initialData?.landUse || '');
  const [boundaryDetails, setBoundaryDetails] = useState(
    initialData?.boundaryDetails || ''
  );

  // Measurements
  const [displayUnit, setDisplayUnit] = useState<AreaUnit>(
    initialData?.measurement?.displayUnit || 'SQ_FT'
  );
  const [carpetArea, setCarpetArea] = useState(
    initialData?.measurement?.carpetArea != null
      ? String(initialData.measurement.carpetArea)
      : ''
  );
  const [builtUpArea, setBuiltUpArea] = useState(
    initialData?.measurement?.builtUpArea != null
      ? String(initialData.measurement.builtUpArea)
      : ''
  );
  const [superBuiltUpArea, setSuperBuiltUpArea] = useState(
    initialData?.measurement?.superBuiltUpArea != null
      ? String(initialData.measurement.superBuiltUpArea)
      : ''
  );
  const [balconyArea, setBalconyArea] = useState(
    initialData?.measurement?.balconyArea != null
      ? String(initialData.measurement.balconyArea)
      : ''
  );
  const [plotArea, setPlotArea] = useState(
    initialData?.measurement?.plotArea != null
      ? String(initialData.measurement.plotArea)
      : ''
  );
  const [plotLength, setPlotLength] = useState(
    initialData?.measurement?.plotLength != null
      ? String(initialData.measurement.plotLength)
      : ''
  );
  const [plotWidth, setPlotWidth] = useState(
    initialData?.measurement?.plotWidth != null
      ? String(initialData.measurement.plotWidth)
      : ''
  );

  // Ownership History
  const [ownershipAvailable, setOwnershipAvailable] = useState(
    initialData?.ownershipRecord?.ownershipHistoryAvailable ?? false
  );
  const [newlyDeveloped, setNewlyDeveloped] = useState(
    initialData?.ownershipRecord?.newlyDeveloped ?? false
  );
  const [previousTransfersCount, setPreviousTransfersCount] = useState(
    initialData?.ownershipRecord?.previousTransfersCount != null
      ? String(initialData.ownershipRecord.previousTransfersCount)
      : ''
  );
  const [developerName, setDeveloperName] = useState(
    initialData?.ownershipRecord?.developerName || ''
  );
  const [titleStatus, setTitleStatus] = useState(
    initialData?.ownershipRecord?.titleStatus || ''
  );
  const [redactedSummary, setRedactedSummary] = useState(
    initialData?.ownershipRecord?.redactedSummary || ''
  );

  // Legal Documents
  const [documents, setDocuments] = useState<PropertyDocumentDto[]>(() => {
    const existing = initialData?.documents || [];
    return DEFAULT_DOCUMENT_TEMPLATES.map((tpl) => {
      const found = existing.find((d) => d.documentType === tpl.type);
      return (
        found || {
          documentType: tpl.type,
          documentName: tpl.name,
          uploaded: false,
          verificationStatus: 'NOT_UPLOADED',
        }
      );
    });
  });

  // Images
  const [existingImages, setExistingImages] = useState<PropertyImageDto[]>(
    initialData?.images || []
  );
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [coverIndex, setCoverIndex] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);

  const isPlotOrLand =
    category === 'RESIDENTIAL_PLOT' || category === 'AGRICULTURAL_LAND';
  const isApartmentOrVilla = category === 'APARTMENT' || category === 'VILLA';
  const isRental = transactionType === 'RENT' || transactionType === 'LEASE';

  function handleImageSelect(e: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files || []);
    setFormError(null);
    const valid: File[] = [];
    for (const file of selected) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setFormError('Only JPEG, PNG, and WebP images are supported.');
        continue;
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setFormError(`"${file.name}" exceeds the 5 MB file size limit.`);
        continue;
      }
      valid.push(file);
    }
    const urls = valid.map((f) => URL.createObjectURL(f));
    setNewFiles((prev) => [...prev, ...valid]);
    setPreviewUrls((prev) => [...prev, ...urls]);
  }

  function removePendingImage(index: number) {
    URL.revokeObjectURL(previewUrls[index]);
    setNewFiles((prev) => prev.filter((_, idx) => idx !== index));
    setPreviewUrls((prev) => prev.filter((_, idx) => idx !== index));
    if (coverIndex === index) setCoverIndex(0);
  }

  async function removeExistingImage(imageId: number) {
    if (!onDeleteExistingImage) return;
    await onDeleteExistingImage(imageId);
    setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
  }

  function toggleDocumentUploaded(index: number) {
    setDocuments((prev) =>
      prev.map((doc, idx) =>
        idx === index
          ? {
              ...doc,
              uploaded: !doc.uploaded,
              verificationStatus: !doc.uploaded ? 'PENDING_VERIFICATION' : 'NOT_UPLOADED',
            }
          : doc
      )
    );
  }

  const toNum = (val: string): number | null =>
    val.trim() === '' ? null : Number(val);

  async function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);

    const effectivePrice = isRental && monthlyRent ? Number(monthlyRent) : Number(price);
    if (!title.trim() || !description.trim() || !locality.trim() || !fullAddress.trim()) {
      setFormError('Please fill in all required title, description, and location fields.');
      return;
    }
    if (!Number.isFinite(effectivePrice) || effectivePrice <= 0) {
      setFormError('Please enter a valid positive price or monthly rent.');
      return;
    }

    const payload: PropertyRequestDto = {
      title: title.trim(),
      description: description.trim(),
      category,
      transactionType,
      price: effectivePrice,
      negotiable,
      propertyCondition,
      furnishingStatus: isPlotOrLand ? undefined : furnishingStatus,
      stateName: stateName.trim(),
      district: district.trim(),
      city: city.trim(),
      locality: locality.trim(),
      fullAddress: fullAddress.trim(),
      pinCode: pinCode.trim(),
      bedrooms: !isPlotOrLand && category !== 'COMMERCIAL_PROPERTY' ? toNum(bedrooms) : null,
      bathrooms: !isPlotOrLand ? toNum(bathrooms) : null,
      balconies: !isPlotOrLand && category !== 'COMMERCIAL_PROPERTY' ? toNum(balconies) : null,
      floorNumber: !isPlotOrLand ? toNum(floorNumber) : null,
      totalFloors: !isPlotOrLand ? toNum(totalFloors) : null,
      parking: !isPlotOrLand ? parking : undefined,
      facingDirection,
      propertyAge: !isPlotOrLand ? propertyAge : undefined,
      societyName: isApartmentOrVilla ? societyName : undefined,
      maintenanceCharges: isApartmentOrVilla ? toNum(maintenanceCharges) : null,
      monthlyRent: isRental ? toNum(monthlyRent) : null,
      securityDeposit: isRental ? toNum(securityDeposit) : null,
      leaseDurationMonths: isRental ? toNum(leaseDurationMonths) : null,
      availableFrom: isRental && availableFrom ? availableFrom : null,
      liftAvailable: !isPlotOrLand && liftAvailable,
      waterSupply,
      securityAvailable,
      surveyNumber: isPlotOrLand ? surveyNumber : undefined,
      landClassification: isPlotOrLand ? landClassification : undefined,
      roadAccess: isPlotOrLand || category === 'INDEPENDENT_HOUSE' ? roadAccess : undefined,
      roadWidthFt: isPlotOrLand || category === 'INDEPENDENT_HOUSE' ? toNum(roadWidthFt) : null,
      landUse: isPlotOrLand ? landUse : undefined,
      boundaryDetails: isPlotOrLand ? boundaryDetails : undefined,
      amenities: isPlotOrLand
        ? []
        : amenitiesText
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean),
      measurement: {
        displayUnit,
        carpetArea: isPlotOrLand ? null : toNum(carpetArea),
        builtUpArea: isPlotOrLand ? null : toNum(builtUpArea),
        superBuiltUpArea: isPlotOrLand ? null : toNum(superBuiltUpArea),
        balconyArea: isPlotOrLand ? null : toNum(balconyArea),
        plotArea: isPlotOrLand || category === 'INDEPENDENT_HOUSE' || category === 'VILLA' ? toNum(plotArea) : null,
        plotLength: isPlotOrLand || category === 'INDEPENDENT_HOUSE' ? toNum(plotLength) : null,
        plotWidth: isPlotOrLand || category === 'INDEPENDENT_HOUSE' ? toNum(plotWidth) : null,
      },
      ownershipRecord: {
        ownershipHistoryAvailable: ownershipAvailable,
        newlyDeveloped,
        previousTransfersCount: ownershipAvailable ? toNum(previousTransfersCount) : null,
        developerName: newlyDeveloped ? developerName : null,
        titleStatus: ownershipAvailable ? titleStatus : null,
        redactedSummary: ownershipAvailable
          ? redactedSummary
          : 'Ownership history has not been provided or verified.',
      },
      documents,
    };

    await onSubmit(payload, newFiles, coverIndex);
  }

  return (
    <form onSubmit={handleFormSubmit} className="space-y-8">
      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {formError}
        </div>
      )}

      {/* Section 1: Basic Information */}
      <section className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-4">
        <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
          1. Basic Property Information
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Property Category"
            value={category}
            onChange={(e) => setCategory(e.target.value as PropertyCategory)}
            options={CATEGORY_OPTIONS}
          />
          <Select
            label="Transaction Type"
            value={transactionType}
            onChange={(e) => setTransactionType(e.target.value as TransactionType)}
            options={TRANSACTION_OPTIONS}
          />
        </div>

        <Input
          label="Property Title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Skyline Residency 2BHK Apartment in Benz Circle"
        />

        <div className="space-y-1.5">
          <label htmlFor="prop-desc" className="block text-sm font-medium text-[#1e293b]">
            Property Description
          </label>
          <textarea
            id="prop-desc"
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe layout, ventilation, nearby landmarks, and highlights..."
            className="w-full rounded-lg border border-[#e3e8f0] bg-white p-3 text-sm text-[#1e293b] focus:border-[#0e1a2b] focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {!isRental ? (
            <Input
              label="Asking Price (INR)"
              type="number"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="4850000"
            />
          ) : (
            <Input
              label="Monthly Rent (INR)"
              type="number"
              required
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(e.target.value)}
              placeholder="18500"
            />
          )}

          <Input
            label="Property Condition"
            value={propertyCondition}
            onChange={(e) => setPropertyCondition(e.target.value)}
            placeholder="Ready to Move / New"
          />

          {!isPlotOrLand && (
            <Select
              label="Furnishing Status"
              value={furnishingStatus}
              onChange={(e) => setFurnishingStatus(e.target.value)}
              options={[
                { value: 'Unfurnished', label: 'Unfurnished' },
                { value: 'Semi-Furnished', label: 'Semi-Furnished' },
                { value: 'Fully Furnished', label: 'Fully Furnished' },
              ]}
            />
          )}
        </div>

        {isRental && (
          <div className="grid gap-4 rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] p-4 sm:grid-cols-3">
            <Input
              label="Security Deposit (INR)"
              type="number"
              value={securityDeposit}
              onChange={(e) => setSecurityDeposit(e.target.value)}
              placeholder="50000"
            />
            <Input
              label="Lease Duration (Months)"
              type="number"
              value={leaseDurationMonths}
              onChange={(e) => setLeaseDurationMonths(e.target.value)}
              placeholder="11"
            />
            <Input
              label="Available From"
              type="date"
              value={availableFrom}
              onChange={(e) => setAvailableFrom(e.target.value)}
            />
          </div>
        )}

        <label className="inline-flex items-center gap-2 text-sm text-[#475569] cursor-pointer">
          <input
            type="checkbox"
            checked={negotiable}
            onChange={(e) => setNegotiable(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-[#0f8b6d]"
          />
          Price / Rent is negotiable
        </label>
      </section>

      {/* Section 2: Location */}
      <section className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-4">
        <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
          2. Location Details
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <Input label="State" value={stateName} onChange={(e) => setStateName(e.target.value)} />
          <Input label="District" value={district} onChange={(e) => setDistrict(e.target.value)} />
          <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            label="Area / Locality"
            required
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            placeholder="Benz Circle, Patamata, Poranki..."
          />
          <Input
            label="PIN Code"
            required
            value={pinCode}
            onChange={(e) => setPinCode(e.target.value)}
            placeholder="520010"
          />
          <Input
            label="Facing Direction"
            value={facingDirection}
            onChange={(e) => setFacingDirection(e.target.value)}
            placeholder="East / North"
          />
        </div>

        <Input
          label="Complete Address"
          required
          value={fullAddress}
          onChange={(e) => setFullAddress(e.target.value)}
          placeholder="Street / Landmark / Colony"
        />
      </section>

      {/* Section 3: Conditional Specifications */}
      <section className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-4">
        <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
          3. {isPlotOrLand ? 'Land & Plot Specifications' : 'Building & Unit Specifications'}
        </h2>

        {!isPlotOrLand ? (
          <>
            <div className="grid gap-4 sm:grid-cols-4">
              {category !== 'COMMERCIAL_PROPERTY' && (
                <>
                  <Input
                    label="Bedrooms (BHK)"
                    type="number"
                    value={bedrooms}
                    onChange={(e) => setBedrooms(e.target.value)}
                  />
                  <Input
                    label="Balconies"
                    type="number"
                    value={balconies}
                    onChange={(e) => setBalconies(e.target.value)}
                  />
                </>
              )}
              <Input
                label="Bathrooms"
                type="number"
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
              />
              <Input
                label="Property Age"
                value={propertyAge}
                onChange={(e) => setPropertyAge(e.target.value)}
                placeholder="New / 3 Years"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Floor Number"
                type="number"
                value={floorNumber}
                onChange={(e) => setFloorNumber(e.target.value)}
              />
              <Input
                label="Total Building Floors"
                type="number"
                value={totalFloors}
                onChange={(e) => setTotalFloors(e.target.value)}
              />
              <Input
                label="Parking"
                value={parking}
                onChange={(e) => setParking(e.target.value)}
              />
            </div>

            {isApartmentOrVilla && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Society / Apartment Name"
                  value={societyName}
                  onChange={(e) => setSocietyName(e.target.value)}
                />
                <Input
                  label="Monthly Maintenance Charges (INR)"
                  type="number"
                  value={maintenanceCharges}
                  onChange={(e) => setMaintenanceCharges(e.target.value)}
                />
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Water Supply"
                value={waterSupply}
                onChange={(e) => setWaterSupply(e.target.value)}
              />
              <Input
                label="Amenities (comma-separated)"
                value={amenitiesText}
                onChange={(e) => setAmenitiesText(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-6 pt-1 text-sm text-[#475569]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={liftAvailable}
                  onChange={(e) => setLiftAvailable(e.target.checked)}
                />
                Elevator Lift Available
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={securityAvailable}
                  onChange={(e) => setSecurityAvailable(e.target.checked)}
                />
                24/7 Security Available
              </label>
            </div>
          </>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Survey Number"
              value={surveyNumber}
              onChange={(e) => setSurveyNumber(e.target.value)}
              placeholder="e.g., RS-214/2B"
            />
            <Input
              label="Land Classification"
              value={landClassification}
              onChange={(e) => setLandClassification(e.target.value)}
              placeholder="Residential Approved / Agricultural"
            />
            <Input
              label="Road Access"
              value={roadAccess}
              onChange={(e) => setRoadAccess(e.target.value)}
              placeholder="30ft Blacktop Road"
            />
            <Input
              label="Road Width (ft)"
              type="number"
              value={roadWidthFt}
              onChange={(e) => setRoadWidthFt(e.target.value)}
              placeholder="30"
            />
            <Input
              label="Land Use"
              value={landUse}
              onChange={(e) => setLandUse(e.target.value)}
              placeholder="Residential / Farming"
            />
            <Input
              label="Boundary Details"
              value={boundaryDetails}
              onChange={(e) => setBoundaryDetails(e.target.value)}
              placeholder="Compound wall / Fencing"
            />
          </div>
        )}
      </section>

      {/* Section 4: Measurements */}
      <section className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
              4. Property Measurements
            </h2>
            <p className="text-xs text-[#64748b]">
              Values are stored in your chosen unit alongside a normalized sq.ft. index.
            </p>
          </div>
          <div className="w-60">
            <Select
              label="Measurement Unit"
              value={displayUnit}
              onChange={(e) => setDisplayUnit(e.target.value as AreaUnit)}
              options={AREA_UNIT_OPTIONS}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          {!isPlotOrLand && (
            <>
              <Input
                label="Carpet Area"
                type="number"
                value={carpetArea}
                onChange={(e) => setCarpetArea(e.target.value)}
              />
              <Input
                label="Built-up Area"
                type="number"
                value={builtUpArea}
                onChange={(e) => setBuiltUpArea(e.target.value)}
              />
              <Input
                label="Super Built-up Area"
                type="number"
                value={superBuiltUpArea}
                onChange={(e) => setSuperBuiltUpArea(e.target.value)}
              />
              <Input
                label="Balcony Area"
                type="number"
                value={balconyArea}
                onChange={(e) => setBalconyArea(e.target.value)}
              />
            </>
          )}

          {(isPlotOrLand || category === 'INDEPENDENT_HOUSE' || category === 'VILLA') && (
            <>
              <Input
                label="Plot Area"
                type="number"
                value={plotArea}
                onChange={(e) => setPlotArea(e.target.value)}
              />
              <Input
                label="Plot Length (ft)"
                type="number"
                value={plotLength}
                onChange={(e) => setPlotLength(e.target.value)}
              />
              <Input
                label="Plot Width (ft)"
                type="number"
                value={plotWidth}
                onChange={(e) => setPlotWidth(e.target.value)}
              />
            </>
          )}
        </div>
      </section>

      {/* Section 5: Property Images */}
      <section className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
              5. Property Photographs
            </h2>
            <p className="text-xs text-[#64748b]">
              Upload JPEG, PNG, or WebP images (max 5 MB each).
            </p>
          </div>
          <label className="inline-flex items-center gap-2 rounded-lg border border-[#e3e8f0] bg-[#f6f8fc] px-4 py-2 text-sm font-semibold text-[#0e1a2b] hover:bg-slate-100 cursor-pointer">
            <UploadCloud className="h-4 w-4 text-[#0f8b6d]" />
            Select Images
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageSelect}
              className="hidden"
            />
          </label>
        </div>

        {(existingImages.length > 0 || previewUrls.length > 0) && (
          <div className="grid gap-4 sm:grid-cols-3 md:grid-cols-4">
            {existingImages.map((img) => (
              <div
                key={`existing-${img.id}`}
                className="relative overflow-hidden rounded-xl border border-[#e3e8f0] bg-slate-50"
              >
                <img
                  src={resolvePropertyImageUrl(img.imageUrl)}
                  alt={img.fileName}
                  className="aspect-[4/3] w-full object-cover"
                />
                {img.cover && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-[#0e1a2b] px-2 py-0.5 text-[10px] font-semibold text-white">
                    <Star className="h-3 w-3" />
                    Cover
                  </span>
                )}
                {onDeleteExistingImage && (
                  <button
                    type="button"
                    onClick={() => removeExistingImage(img.id)}
                    aria-label="Remove uploaded image"
                    className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-red-600 shadow hover:bg-white cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ))}

            {previewUrls.map((url, idx) => (
              <div
                key={`new-${idx}`}
                className="relative overflow-hidden rounded-xl border border-emerald-300 bg-emerald-50/30"
              >
                <img
                  src={url}
                  alt={newFiles[idx]?.name || 'Preview'}
                  className="aspect-[4/3] w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setCoverIndex(idx)}
                  className={`absolute left-2 top-2 rounded px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                    coverIndex === idx
                      ? 'bg-[#0f8b6d] text-white'
                      : 'bg-white/90 text-[#0e1a2b]'
                  }`}
                >
                  {coverIndex === idx ? 'Cover' : 'Set Cover'}
                </button>
                <button
                  type="button"
                  onClick={() => removePendingImage(idx)}
                  aria-label="Remove selected image"
                  className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-red-600 shadow hover:bg-white cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {existingImages.length === 0 && previewUrls.length === 0 && (
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-[#e3e8f0] bg-[#f6f8fc] p-6 text-sm text-[#64748b]">
            <ImagePlus className="h-5 w-5 text-[#0f8b6d]" />
            No photos selected yet. Add clear exterior and interior property photos.
          </div>
        )}
      </section>

      {/* Section 6: Ownership History & Legal Docs */}
      <section className="rounded-2xl border border-[#e3e8f0] bg-white p-6 space-y-5">
        <h2 className="font-[Plus_Jakarta_Sans] text-lg font-bold text-[#0e1a2b]">
          6. Ownership History &amp; Legal Documentation
        </h2>

        <div className="flex flex-wrap gap-6 text-sm text-[#475569]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={ownershipAvailable}
              onChange={(e) => setOwnershipAvailable(e.target.checked)}
            />
            Ownership History Available
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={newlyDeveloped}
              onChange={(e) => setNewlyDeveloped(e.target.checked)}
            />
            New Property / First Sale
          </label>
        </div>

        {(ownershipAvailable || newlyDeveloped) && (
          <div className="grid gap-4 sm:grid-cols-2">
            {ownershipAvailable && (
              <Input
                label="Number of Previous Transfers"
                type="number"
                value={previousTransfersCount}
                onChange={(e) => setPreviousTransfersCount(e.target.value)}
              />
            )}
            {newlyDeveloped && (
              <Input
                label="Developer / Builder Name"
                value={developerName}
                onChange={(e) => setDeveloperName(e.target.value)}
              />
            )}
            <Input
              label="Title Status"
              value={titleStatus}
              onChange={(e) => setTitleStatus(e.target.value)}
              placeholder="e.g., Freehold / Documented Transfer"
            />
            <Input
              label="Redacted Ownership Summary"
              value={redactedSummary}
              onChange={(e) => setRedactedSummary(e.target.value)}
              placeholder="Do not include Aadhaar, phone numbers, or private addresses"
            />
          </div>
        )}

        <div>
          <h3 className="text-sm font-semibold text-[#0e1a2b]">
            Available Legal Documents
          </h3>
          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
            {documents.map((doc, idx) => (
              <label
                key={doc.documentType}
                className="flex items-center justify-between rounded-xl border border-[#e3e8f0] bg-[#f6f8fc] px-3.5 py-2.5 text-sm cursor-pointer"
              >
                <span className="flex items-center gap-2.5 text-[#1e293b]">
                  <input
                    type="checkbox"
                    checked={doc.uploaded}
                    onChange={() => toggleDocumentUploaded(idx)}
                  />
                  {doc.documentName}
                </span>
                <span className="text-[11px] font-semibold text-[#64748b]">
                  {doc.uploaded ? 'Pending Review' : 'Not Uploaded'}
                </span>
              </label>
            ))}
          </div>
          <p className="mt-3 flex items-center gap-2 text-xs text-amber-800">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            Uploaded documents remain Pending Verification until reviewed by an authorized
            administrator.
          </p>
        </div>
      </section>

      <div className="flex justify-end gap-3">
        <Button type="submit" variant="accent" size="lg" loading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
