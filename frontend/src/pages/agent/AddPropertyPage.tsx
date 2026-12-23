import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PropertyForm } from '../../components/forms/PropertyForm';
import { useToast } from '../../hooks/useToast';
import { extractApiErrorMessage } from '../../services/apiClient';
import { createProperty, uploadPropertyImages } from '../../services/propertyService';
import type { PropertyRequestDto } from '../../types/property';

export default function AddPropertyPage() {
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  async function handleCreate(
    payload: PropertyRequestDto,
    newFiles: File[],
    coverIndex: number
  ) {
    setSubmitting(true);
    try {
      const created = await createProperty(payload);
      if (newFiles.length > 0) {
        await uploadPropertyImages(created.id, newFiles, coverIndex);
      }
      showToast('Property submitted for approval!', 'success');
      navigate('/agent/properties');
    } catch (err) {
      showToast(extractApiErrorMessage(err, 'Failed to create property.'), 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link
        to="/agent/properties"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0e1a2b] hover:text-[#0f8b6d]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Properties
      </Link>
      <h1 className="mt-3 font-[DM_Serif_Display] text-3xl font-normal tracking-tight text-[#0e1a2b] sm:text-3xl">
        Add New Property Listing
      </h1>
      <p className="mt-1 text-sm text-[#64748b]">
        Fields adjust automatically based on your chosen property category and transaction type.
      </p>

      <div className="mt-8">
        <PropertyForm
          submitLabel="Submit Property Listing"
          submitting={submitting}
          onSubmit={handleCreate}
        />
      </div>
    </div>
  );
}
