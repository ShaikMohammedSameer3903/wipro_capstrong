import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Skeleton } from '../../components/common/Skeleton';
import { PropertyForm } from '../../components/forms/PropertyForm';
import { useToast } from '../../hooks/useToast';
import { extractApiErrorMessage } from '../../services/apiClient';
import {
  deletePropertyImage,
  getPropertyById,
  updateProperty,
  uploadPropertyImages,
} from '../../services/propertyService';
import type { PropertyRequestDto } from '../../types/property';

export default function EditPropertyPage() {
  const { id } = useParams<{ id: string }>();
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['property-edit', id],
    queryFn: () => getPropertyById(id!),
    enabled: Boolean(id),
  });

  async function handleUpdate(
    payload: PropertyRequestDto,
    newFiles: File[],
    coverIndex: number
  ) {
    if (!id) return;
    setSubmitting(true);
    try {
      await updateProperty(id, payload);
      if (newFiles.length > 0) {
        await uploadPropertyImages(id, newFiles, coverIndex);
      }
      showToast('Property updated successfully!', 'success');
      navigate('/agent/properties');
    } catch (err) {
      showToast(extractApiErrorMessage(err, 'Failed to update property.'), 'error');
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
        Edit Property Listing
      </h1>

      {isLoading && (
        <div className="mt-8 space-y-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      )}

      {isError && (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {extractApiErrorMessage(error, 'Unable to load property details.')}
        </div>
      )}

      {data && (
        <div className="mt-8">
          <PropertyForm
            initialData={data}
            submitLabel="Save Property Changes"
            submitting={submitting}
            onSubmit={handleUpdate}
            onDeleteExistingImage={async (imageId) => {
              await deletePropertyImage(data.id, imageId);
              showToast('Image removed.', 'info');
            }}
          />
        </div>
      )}
    </div>
  );
}
