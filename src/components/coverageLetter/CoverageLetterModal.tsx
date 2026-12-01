import React, { useEffect, useMemo, useState } from 'react';
import { Form, Message, Uploader } from 'rsuite';

import MyButton from '@/components/MyButton/MyButton';
import MyInput from '@/components/MyInput';
import MyModal from '@/components/MyModal/MyModal';
import Translate from '@/components/Translate';
import { useAppDispatch } from '@/hooks';
import {
  CoverageLetter,
  CoverageLetterSaveRequest,
  useCreateCoverageLetterMutation,
  useDeleteCoverageLetterAttachmentMutation,
  useDownloadCoverageLetterAttachmentMutation,
  useGetCoverageLetterAttachmentsQuery,
  useUpdateCoverageLetterMutation,
  useUploadCoverageLetterAttachmentMutation
} from '@/services/encounters/coverageLetterService';
import { useGetAllPayorsQuery } from '@/services/setup/payer/PayorService';
import { useGetActiveServicesByFacilityQuery } from '@/services/setup/serviceService';
import { extractErrorMessage } from '@/utils';
import './coverageLetter.less';
import { notify } from '@/utils/uiReducerActions';

type CoverageLetterForm = {
  referralId: string;
  referralName: string;
  payorId: number | null;
  validFrom: string | null;
  validTo: string | null;
  copaymentPercent: number | string | null;
  coverageLimit: number | string | null;
  serviceIds: number[];
  notes: string;
};

/** A file picked in the uploader, uploaded once the letter is saved. */
type PendingFile = {
  name?: string;
  blobFile?: File;
};

type Props = {
  open: boolean;
  onClose: () => void;
  patientId: number;
  facilityId?: number | null;
  /** Letter to edit; a new letter is created when empty. */
  letter?: CoverageLetter | null;
  onSaved?: (letter: CoverageLetter) => void;
};

const today = () => new Date().toISOString().slice(0, 10);

const emptyForm = (): CoverageLetterForm => ({
  referralId: '',
  referralName: '',
  payorId: null,
  validFrom: today(),
  validTo: null,
  copaymentPercent: null,
  coverageLimit: null,
  serviceIds: [],
  notes: ''
});

const toForm = (letter: CoverageLetter): CoverageLetterForm => ({
  referralId: letter.referralId,
  referralName: letter.referralName,
  payorId: letter.payorId,
  validFrom: letter.validFrom,
  validTo: letter.validTo,
  copaymentPercent: letter.copaymentPercent ?? null,
  coverageLimit: letter.coverageLimit ?? null,
  serviceIds: (letter.services ?? []).map(service => service.serviceId),
  notes: letter.notes ?? ''
});

const toOptionalNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || String(value).trim() === '') {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

/** Fields that block saving, keyed by field name. */
const validate = (form: CoverageLetterForm): Record<string, string> => {
  const errors: Record<string, string> = {};
  if (!form.referralId.trim()) errors.referralId = 'Referral ID is required';
  if (!form.referralName.trim()) errors.referralName = 'Referral name is required';
  if (!form.payorId) errors.payorId = 'Payer is required';
  if (!form.validFrom) errors.validFrom = 'Valid from is required';
  if (!form.validTo) errors.validTo = 'Valid to is required';
  if (form.validFrom && form.validTo && form.validTo < form.validFrom) {
    errors.validTo = 'Valid to must be on or after valid from';
  }
  if (form.validTo && form.validTo < today()) {
    errors.validTo = 'Valid to cannot be in the past';
  }
  const copayment = toOptionalNumber(form.copaymentPercent);
  if (copayment != null && (copayment < 0 || copayment > 100)) {
    errors.copaymentPercent = 'Copayment must be between 0 and 100';
  }
  const limit = toOptionalNumber(form.coverageLimit);
  if (limit != null && limit <= 0) {
    errors.coverageLimit = 'Coverage limit must be greater than zero';
  }
  return errors;
};

/**
 * Create or edit a coverage letter (instant contract) for a referred patient,
 * with its scanned documents.
 */
const CoverageLetterModal: React.FC<Props> = ({
  open,
  onClose,
  patientId,
  facilityId,
  letter,
  onSaved
}) => {
  const dispatch = useAppDispatch();
  const editing = Boolean(letter?.id);

  const [form, setForm] = useState<CoverageLetterForm>(emptyForm);
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(letter ? toForm(letter) : emptyForm());
      setPendingFiles([]);
      setSubmitted(false);
    }
  }, [open, letter]);

  const { data: payorResponse, isFetching: loadingPayors } = useGetAllPayorsQuery(
    { page: 0, size: 500, sort: 'name,asc', isActive: 'true' },
    { skip: !open }
  );
  const payorOptions = useMemo(
    () => (payorResponse?.data ?? []).map((payor: any) => ({ id: payor.id, name: payor.name })),
    [payorResponse]
  );

  const { data: servicesResponse, isFetching: loadingServices } =
    useGetActiveServicesByFacilityQuery(
      { facilityId: Number(facilityId), page: 0, size: 1000 },
      { skip: !open || !facilityId }
    );
  const serviceOptions = useMemo(() => {
    const options = (servicesResponse?.data ?? []).map((service: any) => ({
      id: service.id,
      name: service.code ? `${service.name} (${service.code})` : service.name
    }));
    // Keep services already on the letter selectable even if they are no longer listed.
    (letter?.services ?? []).forEach(service => {
      if (!options.some((option: { id: number }) => option.id === service.serviceId)) {
        options.push({ id: service.serviceId, name: service.serviceName ?? String(service.serviceId) });
      }
    });
    return options;
  }, [servicesResponse, letter]);

  const { data: attachments = [] } = useGetCoverageLetterAttachmentsQuery(Number(letter?.id), {
    skip: !open || !letter?.id
  });

  const [createLetter, { isLoading: creating }] = useCreateCoverageLetterMutation();
  const [updateLetter, { isLoading: updating }] = useUpdateCoverageLetterMutation();
  const [uploadAttachment, { isLoading: uploading }] = useUploadCoverageLetterAttachmentMutation();
  const [downloadAttachment] = useDownloadCoverageLetterAttachmentMutation();
  const [deleteAttachment] = useDeleteCoverageLetterAttachmentMutation();

  const errors = validate(form);
  const validationResult = submitted
    ? {
        details: Object.fromEntries(
          Object.entries(errors).map(([fieldName, message]) => [
            fieldName,
            [{ validationType: 'REJECT', message }]
          ])
        )
      }
    : undefined;

  const handleSave = async () => {
    setSubmitted(true);
    if (Object.keys(errors).length > 0) {
      return;
    }

    const body: CoverageLetterSaveRequest = {
      patientId,
      referralId: form.referralId.trim(),
      referralName: form.referralName.trim(),
      payorId: Number(form.payorId),
      validFrom: String(form.validFrom),
      validTo: String(form.validTo),
      copaymentPercent: toOptionalNumber(form.copaymentPercent),
      coverageLimit: toOptionalNumber(form.coverageLimit),
      serviceIds: form.serviceIds,
      notes: form.notes.trim() || null
    };

    try {
      const saved = editing
        ? await updateLetter({ id: Number(letter?.id), body }).unwrap()
        : await createLetter(body).unwrap();

      for (const pending of pendingFiles) {
        if (pending.blobFile) {
          await uploadAttachment({ coverageLetterId: saved.id, file: pending.blobFile }).unwrap();
        }
      }

      dispatch(notify({ msg: editing ? 'Coverage letter updated' : 'Coverage letter created', sev: 'success' }));
      onSaved?.(saved);
      onClose();
    } catch (error: any) {
      dispatch(notify({ msg: extractErrorMessage(error) || 'Unable to save the coverage letter', sev: 'error' }));
    }
  };

  const handleDownload = async (attachmentId: number, filename: string) => {
    try {
      const blob = await downloadAttachment(attachmentId).unwrap();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error: any) {
      dispatch(notify({ msg: extractErrorMessage(error) || 'Unable to download the file', sev: 'error' }));
    }
  };

  const content = (
    <Form fluid>
      <div className="coverage-letter-form__grid">
        <MyInput
          column
          required
          vr={validationResult}
          fieldLabel="Referral ID"
          fieldName="referralId"
          record={form}
          setRecord={setForm}
          width="100%"
        />
        <MyInput
          column
          required
          vr={validationResult}
          fieldLabel="Referral Name"
          fieldName="referralName"
          record={form}
          setRecord={setForm}
          width="100%"
        />
        <MyInput
          column
          required
          vr={validationResult}
          fieldType="select"
          fieldLabel="Payer"
          fieldName="payorId"
          selectData={payorOptions}
          selectDataLabel="name"
          selectDataValue="id"
          record={form}
          setRecord={setForm}
          loading={loadingPayors}
          searchable
          width="100%"
        />
        <MyInput
          column
          required
          vr={validationResult}
          fieldType="date"
          fieldLabel="Valid From"
          fieldName="validFrom"
          record={form}
          setRecord={setForm}
          width="100%"
        />
        <MyInput
          column
          required
          vr={validationResult}
          fieldType="date"
          fieldLabel="Valid To"
          fieldName="validTo"
          record={form}
          setRecord={setForm}
          width="100%"
        />
        <MyInput
          column
          vr={validationResult}
          fieldType="number"
          fieldLabel="Patient Copayment %"
          fieldName="copaymentPercent"
          placeholder="From payer contract"
          rightAddon="%"
          record={form}
          setRecord={setForm}
          width="100%"
        />
        <MyInput
          column
          vr={validationResult}
          fieldType="number"
          fieldLabel="Coverage Limit"
          fieldName="coverageLimit"
          placeholder="No limit"
          record={form}
          setRecord={setForm}
          width="100%"
        />
        <MyInput
          column
          fieldType="checkPicker"
          fieldLabel="Services"
          fieldName="serviceIds"
          placeholder="All services"
          selectData={serviceOptions}
          selectDataLabel="name"
          selectDataValue="id"
          record={form}
          setRecord={setForm}
          loading={loadingServices}
          searchable
          width="100%"
        />
      </div>

      <MyInput
        column
        fieldType="textarea"
        fieldLabel="Notes"
        fieldName="notes"
        record={form}
        setRecord={setForm}
        width="100%"
      />

      <Message type="info" showIcon className="coverage-letter-form__hint">
        <Translate>
          Leave Patient Copayment empty to use the payer contract copayment. Leave Services empty
          to cover every service; services outside the list are charged as cash.
        </Translate>
      </Message>

      <div className="coverage-letter-form__attachments">
        <div className="coverage-letter-form__attachments-title">
          <Translate>Attachments</Translate>
        </div>

        {attachments.length > 0 ? (
          <ul className="coverage-letter-form__attachment-list">
            {attachments.map(attachment => (
              <li key={attachment.id}>
                <MyButton
                  appearance="link"
                  onClick={() => void handleDownload(attachment.id, attachment.filename)}
                >
                  {attachment.filename}
                </MyButton>
                <MyButton
                  appearance="subtle"
                  color="red"
                  onClick={() =>
                    void deleteAttachment({
                      attachmentId: attachment.id,
                      coverageLetterId: attachment.coverageLetterId
                    })
                  }
                >
                  <Translate>Remove</Translate>
                </MyButton>
              </li>
            ))}
          </ul>
        ) : null}

        <Uploader
          action=""
          autoUpload={false}
          multiple
          draggable
          fileList={pendingFiles}
          onChange={files => setPendingFiles(files as PendingFile[])}
        >
          <div className="coverage-letter-form__dropzone">
            <Translate>Click or drag the referral / coverage letter files here</Translate>
          </div>
        </Uploader>
      </div>
    </Form>
  );

  return (
    <MyModal
      open={open}
      setOpen={(next: boolean) => {
        if (!next) onClose();
      }}
      title={editing ? 'Edit Coverage Letter' : 'New Coverage Letter'}
      size="44vw"
      bodyheight="auto"
      position="center"
      actionButtonLabel={editing ? 'Save' : 'Create'}
      actionButtonLoading={creating || updating || uploading}
      actionButtonFunction={handleSave}
      content={content}
    />
  );
};

export default CoverageLetterModal;
