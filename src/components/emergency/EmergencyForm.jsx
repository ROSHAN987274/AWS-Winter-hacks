import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Upload } from 'lucide-react';
import {
  CATEGORY_MAP,
  CHENNAI_LOCALITIES,
  EMERGENCY_CATEGORIES,
  LANGUAGES,
  PRIORITY_LEVELS,
  REQUIRED_ASSISTANCE_OPTIONS,
} from '../../utils/constants';
import { formatCoordinates } from '../../utils/formatters';
import {
  emergencyReportSchema,
  validateAttachmentFile,
} from '../../utils/validators';
import { uploadService } from '../../services/uploadService';
import { useTranslation } from '../../hooks/useTranslation';
import { Button } from '../common/Button';
import { ErrorBanner } from '../common/ErrorBanner';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Textarea } from '../common/Textarea';

const FIELD_ID_MAP = {
  category: 'report-category',
  priority: 'report-priority-CRITICAL',
  affectedCount: 'report-affectedCount',
  preferredLanguage: 'report-preferredLanguage',
  description: 'report-description',
  locality: 'report-locality',
  address: 'report-address',
  contactPhone: 'report-contactPhone',
};

export function EmergencyForm({ user, onSubmitRequest }) {
  const { t } = useTranslation();
  const errorSummaryRef = useRef(null);
  const fileInputRef = useRef(null);
  const submittingRef = useRef(false);

  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Explicit GPS capture state
  const [gpsStatus, setGpsStatus] = useState('IDLE'); // IDLE | LOCATING | CAPTURED | ERROR
  const [gpsAccuracy, setGpsAccuracy] = useState(null);
  const [gpsMessage, setGpsMessage] = useState('');

  // Optional supporting image state
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [uploadState, setUploadState] = useState('IDLE'); // IDLE | UPLOADING | UPLOADED | ERROR
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedObjectKey, setUploadedObjectKey] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(emergencyReportSchema),
    shouldFocusError: false,
    defaultValues: {
      category: '',
      priority: 'HIGH',
      affectedCount: 1,
      preferredLanguage: user?.preferredLanguage || 'en',
      description: '',
      requiredAssistance: [],
      locality: '',
      address: '',
      latitude: null,
      longitude: null,
      contactPhone: user?.phone || '',
    },
  });

  const selectedCategory = watch('category');
  const selectedPriority = watch('priority');
  const affectedCount = watch('affectedCount');
  const selectedAssistance = watch('requiredAssistance') || [];
  const latitude = watch('latitude');
  const longitude = watch('longitude');

  const categoryGuidance = CATEGORY_MAP[selectedCategory]?.guidance || '';

  const fieldErrorList = Object.entries(errors).map(([field, err]) => ({
    fieldId: FIELD_ID_MAP[field] || `report-${field}`,
    message: err.message,
  }));

  if (fileError) {
    fieldErrorList.push({
      fieldId: 'report-attachment',
      message: fileError,
    });
  }

  const focusSummary = () => {
    window.setTimeout(() => {
      errorSummaryRef.current?.focus();
    }, 0);
  };

  const handleStepAffected = (delta) => {
    const current = Number(affectedCount) || 1;
    const next = Math.min(500, Math.max(1, current + delta));
    setValue('affectedCount', next, { shouldValidate: true });
  };

  const handleToggleAssistance = (code) => {
    const exists = selectedAssistance.includes(code);
    const updated = exists
      ? selectedAssistance.filter((item) => item !== code)
      : [...selectedAssistance, code];
    setValue('requiredAssistance', updated, { shouldValidate: false });
  };

  const handleCaptureGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('ERROR');
      setGpsMessage('GPS is not supported on this device. Enter your locality and street address below.');
      return;
    }

    setGpsStatus('LOCATING');
    setGpsMessage('Requesting current location from browser...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        const acc = position.coords.accuracy ? Math.round(position.coords.accuracy) : null;

        setValue('latitude', lat, { shouldValidate: true });
        setValue('longitude', lng, { shouldValidate: true });
        setGpsAccuracy(acc);
        setGpsStatus('CAPTURED');
        setGpsMessage('GPS coordinates captured. Add a landmark or street address if helpful.');
      },
      (geoError) => {
        setGpsStatus('ERROR');
        if (geoError?.code === 1) {
          setGpsMessage('Location permission was denied. Enter your locality and street address manually below.');
        } else if (geoError?.code === 3) {
          setGpsMessage('GPS lookup timed out. Enter your locality and street address manually below.');
        } else {
          setGpsMessage('Could not determine GPS coordinates. Enter your locality and street address manually below.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );
  };

  const handleClearGps = () => {
    setValue('latitude', null, { shouldValidate: true });
    setValue('longitude', null, { shouldValidate: true });
    setGpsAccuracy(null);
    setGpsStatus('IDLE');
    setGpsMessage('');
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    setUploadedObjectKey(null);
    setUploadState('IDLE');
    setUploadProgress(0);

    if (!file) {
      setSelectedFile(null);
      setFileError('');
      return;
    }

    const validationError = validateAttachmentFile(file);
    if (validationError) {
      setSelectedFile(null);
      setFileError(validationError);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    setFileError('');
    setSelectedFile(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setFileError('');
    setUploadedObjectKey(null);
    setUploadState('IDLE');
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onValidSubmit = async (values) => {
    if (submittingRef.current) return;
    if (fileError) {
      focusSummary();
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError('');

    try {
      let attachmentKey = uploadedObjectKey;

      if (selectedFile && !attachmentKey) {
        setUploadState('UPLOADING');
        setUploadProgress(0);
        try {
          attachmentKey = await uploadService.uploadEmergencyAttachment(
            user,
            selectedFile,
            (pct) => setUploadProgress(pct)
          );
          setUploadedObjectKey(attachmentKey);
          setUploadState('UPLOADED');
        } catch (uploadErr) {
          setUploadState('ERROR');
          setSubmitError(
            uploadErr?.message ||
              'Photo could not be uploaded. Remove the photo or check your connection and try submitting again.'
          );
          focusSummary();
          return;
        }
      }

      const hasCoords =
        typeof values.latitude === 'number' && typeof values.longitude === 'number';

      const payload = {
        category: values.category,
        priority: values.priority,
        affectedCount: values.affectedCount,
        preferredLanguage: values.preferredLanguage,
        description: values.description.trim(),
        requiredAssistance: values.requiredAssistance,
        locality: values.locality || (hasCoords ? 'Chennai (GPS pin)' : 'Chennai'),
        address: values.address.trim(),
        coordinates: hasCoords
          ? { lat: values.latitude, lng: values.longitude }
          : null,
        contactPhone: values.contactPhone.trim(),
        attachmentKey: attachmentKey || null,
      };

      await onSubmitRequest(payload);
    } catch (err) {
      setSubmitError(
        err?.message ||
          'We could not send your request. Your details are saved on this page. Check your connection and try again.'
      );
      focusSummary();
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const onInvalidSubmit = () => {
    focusSummary();
  };

  const hasCoordsCaptured =
    typeof latitude === 'number' && typeof longitude === 'number';

  return (
    <form
      onSubmit={handleSubmit(onValidSubmit, onInvalidSubmit)}
      noValidate
      className="max-w-2xl space-y-6 pb-20 sm:pb-4"
    >
      {(submitError || fieldErrorList.length > 0) && (
        <ErrorBanner
          ref={errorSummaryRef}
          title="There is a problem with your emergency report"
          message={submitError}
          errors={fieldErrorList}
        />
      )}

      {/* Fieldset 01: Category, Priority, Count, Language */}
      <div className="rounded border border-border bg-surface p-4 sm:p-5">
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="w-full border-b border-border pb-2.5 font-mono text-14 font-semibold uppercase tracking-wide text-ink-900">
            {t('report.legend01')}
          </legend>
          <div className="mt-4 space-y-5">

        <Select
          id="report-category"
          label={t('report.categoryLabel')}
          hint={categoryGuidance || 'Choose the category that best matches the immediate need.'}
          placeholder={t('report.categoryPlaceholder')}
          required
          error={errors.category?.message}
          options={EMERGENCY_CATEGORIES.map((item) => ({
            value: item.code,
            label: t(`cat.${item.code}`, item.label),
          }))}
          {...register('category')}
        />

        <div className="space-y-2">
          <span className="block text-16 font-semibold text-ink-900">
            {t('report.urgencyLabel')}
            <span className="ml-1 font-bold text-rescue-red-text" aria-hidden="true">
              *
            </span>
          </span>
          <p className="text-14 text-text-secondary">
            Select how urgent the response needs to be. A duty coordinator verifies severity on review.
          </p>
          <div className="space-y-2" role="radiogroup" aria-label="Urgency level">
            {PRIORITY_LEVELS.map((level) => {
              const checked = selectedPriority === level.code;
              return (
                <label
                  key={level.code}
                  htmlFor={`report-priority-${level.code}`}
                  className={[
                    'flex min-h-[48px] cursor-pointer items-start gap-3 rounded border border-l-4 p-3',
                    level.borderLeftClass,
                    checked
                      ? 'border-ink-900 bg-ink-100'
                      : 'border-border-input bg-surface hover:bg-paper',
                  ].join(' ')}
                >
                  <input
                    id={`report-priority-${level.code}`}
                    type="radio"
                    value={level.code}
                    className="mt-1 h-4 w-4 shrink-0"
                    {...register('priority')}
                  />
                  <span>
                    <span className={`block font-mono text-14 font-semibold uppercase ${level.textClass}`}>
                      {t(`priority.${level.code}`, level.label)}
                    </span>
                    <span className="block text-14 text-text-secondary">
                      {level.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {errors.priority?.message && (
            <p role="alert" className="text-14 font-medium text-signal-critical-text">
              Error: {errors.priority.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="report-affectedCount"
              className="block text-16 font-semibold text-ink-900"
            >
              {t('report.peopleLabel')}
              <span className="ml-1 font-bold text-rescue-red-text" aria-hidden="true">
                *
              </span>
            </label>
            <p className="text-14 text-text-secondary">
              Whole number (1 to 500).
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStepAffected(-1)}
                aria-label="Decrease affected people count"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-border-input bg-surface font-mono text-18 font-semibold text-ink-900 hover:bg-paper-200"
              >
                -
              </button>
              <input
                id="report-affectedCount"
                type="number"
                inputMode="numeric"
                min={1}
                max={500}
                aria-invalid={errors.affectedCount ? 'true' : 'false'}
                className="min-h-[44px] w-24 rounded border border-border-input bg-surface px-3 py-2 text-center font-mono text-16 text-text-primary tabular-nums"
                {...register('affectedCount')}
              />
              <button
                type="button"
                onClick={() => handleStepAffected(1)}
                aria-label="Increase affected people count"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-border-input bg-surface font-mono text-18 font-semibold text-ink-900 hover:bg-paper-200"
              >
                +
              </button>
            </div>
            {errors.affectedCount?.message && (
              <p role="alert" className="text-14 font-medium text-signal-critical-text">
                Error: {errors.affectedCount.message}
              </p>
            )}
          </div>

          <Select
            id="report-preferredLanguage"
            label={t('register.preferredLanguage')}
            hint="Used when responders call or message."
            required
            error={errors.preferredLanguage?.message}
            options={LANGUAGES}
            {...register('preferredLanguage')}
          />
        </div>
          </div>
        </fieldset>
      </div>

      {/* Fieldset 02: Situation & Required Assistance */}
      <div className="rounded border border-border bg-surface p-4 sm:p-5">
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="w-full border-b border-border pb-2.5 font-mono text-14 font-semibold uppercase tracking-wide text-ink-900">
            {t('report.legend02')}
          </legend>
          <div className="mt-4 space-y-5">

        <Textarea
          id="report-description"
          label={t('report.descriptionLabel')}
          hint="Include immediate hazards, floor level, access obstructions or medical needs (minimum 15 characters)."
          rows={4}
          required
          error={errors.description?.message}
          {...register('description')}
        />

        <div className="space-y-2">
          <span className="block text-16 font-medium text-text-primary">
            {t('report.assistanceLabel')}
          </span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {REQUIRED_ASSISTANCE_OPTIONS.map((option) => {
              const isChecked = selectedAssistance.includes(option.code);
              return (
                <label
                  key={option.code}
                  htmlFor={`assist-${option.code}`}
                  className={[
                    'flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded border px-3 py-2 text-14',
                    isChecked
                      ? 'border-ink-900 bg-ink-100 font-medium text-ink-900'
                      : 'border-border-input bg-surface text-text-primary hover:bg-paper',
                  ].join(' ')}
                >
                  <input
                    id={`assist-${option.code}`}
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleToggleAssistance(option.code)}
                    className="h-4 w-4 shrink-0"
                  />
                  <span>{option.label}</span>
                </label>
              );
            })}
          </div>
        </div>
          </div>
        </fieldset>
      </div>

      {/* Fieldset 03: GPS Location & Manual Address Fallback */}
      <div className="rounded border border-border bg-surface p-4 sm:p-5">
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="w-full border-b border-border pb-2.5 font-mono text-14 font-semibold uppercase tracking-wide text-ink-900">
            {t('report.legend03')}
          </legend>
          <div className="mt-4 space-y-4">

        <div className="space-y-2 border-b border-border pb-4">
          <p className="text-14 text-text-secondary">
            Share your current GPS coordinates, or enter a street address manually below.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              loading={gpsStatus === 'LOCATING'}
              onClick={handleCaptureGps}
            >
              <MapPin size={16} strokeWidth={1.5} className="inline mr-1.5" aria-hidden="true" />
              {t('report.useGps')}
            </Button>
            {hasCoordsCaptured && (
              <button
                type="button"
                onClick={handleClearGps}
                className="min-h-[44px] px-2 text-14 font-medium text-ink-900 underline"
              >
                Clear GPS
              </button>
            )}
          </div>

          {hasCoordsCaptured && (
            <div
              role="status"
              className="rounded border border-border border-l-4 border-l-signal-normal bg-signal-normal-bg p-3 text-14 text-signal-normal-text"
            >
              <p className="font-mono font-semibold tabular-nums">
                GPS captured: {formatCoordinates(latitude, longitude)}
                {gpsAccuracy ? ` (accuracy ~${gpsAccuracy} m)` : ''}
              </p>
              {gpsMessage && <p className="mt-0.5 text-text-primary">{gpsMessage}</p>}
            </div>
          )}

          {gpsStatus === 'ERROR' && gpsMessage && (
            <div
              role="alert"
              className="rounded border border-border border-l-4 border-l-signal-high bg-signal-high-bg p-3 text-14 text-signal-high-text"
            >
              {gpsMessage}
            </div>
          )}
        </div>

        <Select
          id="report-locality"
          label={t('report.localityLabel')}
          hint="Optional if GPS is captured; helps duty coordinators route faster."
          placeholder="Select locality (or leave blank)"
          error={errors.locality?.message}
          options={[
            ...CHENNAI_LOCALITIES.map((loc) => ({ value: loc, label: loc })),
            { value: 'Other Chennai area', label: 'Other Chennai area' },
          ]}
          {...register('locality')}
        />

        <Textarea
          id="report-address"
          label={t('report.addressLabel')}
          hint={
            hasCoordsCaptured
              ? 'Optional when GPS coordinates are captured. Add gate, floor or landmark notes.'
              : 'Required when GPS is unavailable (minimum 5 characters).'
          }
          rows={3}
          required={!hasCoordsCaptured}
          error={errors.address?.message}
          {...register('address')}
        />
          </div>
        </fieldset>
      </div>

      {/* Fieldset 04: Contact & Optional Photo */}
      <div className="rounded border border-border bg-surface p-4 sm:p-5">
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="w-full border-b border-border pb-2.5 font-mono text-14 font-semibold uppercase tracking-wide text-ink-900">
            {t('report.legend04')}
          </legend>
          <div className="mt-4 space-y-4">

        <Input
          id="report-contactPhone"
          type="tel"
          label={t('report.phoneLabel')}
          hint="10-digit Indian mobile number, e.g. +91 98401 12233"
          autoComplete="tel"
          required
          error={errors.contactPhone?.message}
          {...register('contactPhone')}
        />

        <div className="space-y-2 border-t border-border pt-4">
          <label
            htmlFor="report-attachment"
            className="block text-16 font-medium text-text-primary"
          >
            {t('report.photoLabel')}
          </label>
          <p id="report-attachment-hint" className="text-14 text-text-secondary">
            JPEG, PNG or WebP only, maximum 5 MB. Helpful for flood levels, blocked roads or damage assessment.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="report-attachment"
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded border border-border-input bg-surface px-4 py-2 text-16 font-medium text-ink-900 hover:bg-paper-200"
            >
              <Upload size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>{selectedFile ? 'Change photo' : t('report.choosePhoto')}</span>
            </label>
            <input
              ref={fileInputRef}
              id="report-attachment"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-describedby="report-attachment-hint"
              onChange={handleFileChange}
              className="sr-only"
            />
            {selectedFile && (
              <button
                type="button"
                onClick={handleRemoveFile}
                className="min-h-[44px] px-2 text-14 font-medium text-signal-critical-text underline"
              >
                Remove photo
              </button>
            )}
          </div>

          {selectedFile && (
            <div className="rounded border border-border bg-surface-muted p-3 text-14">
              <p className="font-medium text-ink-900">{selectedFile.name}</p>
              <p className="font-mono text-text-secondary tabular-nums">
                {(selectedFile.size / 1024).toFixed(0)} KB ({selectedFile.type})
              </p>
              {uploadState === 'UPLOADING' && (
                <p role="status" className="mt-1 font-mono text-ink-900 tabular-nums">
                  Uploading photo: {uploadProgress}%
                </p>
              )}
              {uploadState === 'UPLOADED' && (
                <p role="status" className="mt-1 font-medium text-signal-normal-text">
                  Photo uploaded and attached.
                </p>
              )}
            </div>
          )}

          {fileError && (
            <p role="alert" className="text-14 font-medium text-signal-critical-text">
              Error: {fileError}
            </p>
          )}
        </div>
          </div>
        </fieldset>
      </div>

      {/* Sticky mobile submit bar */}
      <div className="sticky bottom-0 z-20 border-t border-border bg-surface p-3 sm:static sm:border-0 sm:bg-transparent sm:p-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="submit"
            variant="danger"
            size="lg"
            loading={submitting}
            className="w-full sm:w-auto"
          >
            {submitting ? t('report.submitting') : t('report.submit')}
          </Button>
          <p className="text-14 text-text-secondary">
            {t('footer.call112')}
          </p>
        </div>
      </div>
    </form>
  );
}
