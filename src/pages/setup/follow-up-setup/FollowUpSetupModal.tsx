import React, { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarCheck } from '@fortawesome/free-solid-svg-icons';
import { Form } from 'rsuite';
import MyModal from '@/components/MyModal/MyModal';
import MyInput from '@/components/MyInput';
import { useAppDispatch } from '@/hooks';
import { notify } from '@/utils/uiReducerActions';
import {
  FollowUpSetup,
  FollowUpSetupSavePayload,
  useAddFollowUpSetupMutation,
  useUpdateFollowUpSetupMutation
} from '@/services/setup/followUpSetupService';
import {
  ALL_DEPARTMENTS,
  BILLING_TYPE_OPTIONS,
  DISCOUNT_TYPE_OPTIONS,
  useFollowUpLookups
} from './useFollowUpLookups';
import './style.less';

interface FollowUpSetupModalProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  mode: 'add' | 'edit';
  record?: FollowUpSetup | null;
  onSuccess?: () => void;
}

type FormState = {
  billingType: string;
  payorId: number | null;
  periodDays: number | string | null;
  departmentId: number | string | null;
  serviceId: number | null;
  discountType: string | null;
  discountValue: number | string | null;
  maxFollowUps: number | string | null;
  isActive: boolean;
};

const emptyForm: FormState = {
  billingType: 'CASH',
  payorId: null,
  periodDays: null,
  departmentId: ALL_DEPARTMENTS,
  serviceId: null,
  discountType: null,
  discountValue: null,
  maxFollowUps: 1,
  isActive: true
};

const toNumber = (value: unknown): number | null => {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
};

/** Backend error → readable message (BadRequestAlertException detail / field errors). */
const toErrorMessage = (err: any): string => {
  const data = err?.data ?? {};
  if (Array.isArray(data?.fieldErrors) && data.fieldErrors.length > 0) {
    return data.fieldErrors.map((fe: any) => `• ${fe.field}: ${fe.message}`).join('\n');
  }
  return data?.detail || data?.title || data?.message || 'Unexpected error';
};

const FollowUpSetupModal: React.FC<FollowUpSetupModalProps> = ({ open, setOpen, mode, record, onSuccess }) => {
  const dispatch = useAppDispatch();
  const [form, setForm] = useState<FormState>(emptyForm);

  const { payorOptions, departmentOptions, serviceOptions } = useFollowUpLookups({ includeServices: open });
  const departmentSelectOptions = [{ label: 'All', value: ALL_DEPARTMENTS }, ...departmentOptions];

  const [addFollowUpSetup, { isLoading: isAdding }] = useAddFollowUpSetupMutation();
  const [updateFollowUpSetup, { isLoading: isUpdating }] = useUpdateFollowUpSetupMutation();
  const isSaving = isAdding || isUpdating;

  const isInsurance = form.billingType === 'INSURANCE';
  const hasService = form.serviceId != null && (form.serviceId as unknown) !== '';

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && record) {
      setForm({
        billingType: record.billingType ?? 'CASH',
        payorId: record.payorId ?? null,
        periodDays: record.periodDays ?? null,
        departmentId: record.departmentId ?? ALL_DEPARTMENTS,
        serviceId: record.serviceId ?? null,
        discountType: record.discountType ?? null,
        discountValue: record.discountValue ?? null,
        maxFollowUps: record.maxFollowUps ?? 1,
        isActive: record.isActive ?? true
      });
    } else {
      setForm(emptyForm);
    }
  }, [open, mode, record]);

  // Dependent fields: payor only for insurance, discount only with a service
  useEffect(() => {
    if (!isInsurance && form.payorId != null) {
      setForm(prev => ({ ...prev, payorId: null }));
    }
  }, [isInsurance, form.payorId]);

  useEffect(() => {
    if (!hasService && (form.discountType != null || form.discountValue != null)) {
      setForm(prev => ({ ...prev, discountType: null, discountValue: null }));
    }
  }, [hasService, form.discountType, form.discountValue]);

  const fail = (msg: string): void => {
    dispatch(notify({ msg, sev: 'error' }));
  };

  const handleSave = async () => {
    const periodDays = toNumber(form.periodDays);
    const maxFollowUps = toNumber(form.maxFollowUps);
    const discountValue = hasService ? toNumber(form.discountValue) : null;
    const discountType = hasService ? form.discountType || null : null;

    if (!form.billingType) return fail('Type (Cash / Insurance) is required');
    if (isInsurance && !form.payorId) return fail('Payor is required for insurance');
    if (!periodDays || periodDays < 1) return fail('Period must be at least 1 day');
    if (!maxFollowUps || maxFollowUps < 1) return fail('Number of follow ups must be at least 1');
    if ((discountType == null) !== (discountValue == null)) {
      return fail('Discount type and discount value must be entered together');
    }
    if (discountValue != null && discountValue < 0) return fail('Discount cannot be negative');
    if (discountType === 'PERCENTAGE' && discountValue != null && discountValue > 100) {
      return fail('Discount percentage cannot be more than 100');
    }

    const payload: FollowUpSetupSavePayload = {
      billingType: form.billingType as FollowUpSetupSavePayload['billingType'],
      payorId: isInsurance ? Number(form.payorId) : null,
      periodDays,
      departmentId: form.departmentId === ALL_DEPARTMENTS || form.departmentId == null ? null : Number(form.departmentId),
      serviceId: hasService ? Number(form.serviceId) : null,
      discountType: discountType as FollowUpSetupSavePayload['discountType'],
      discountValue,
      maxFollowUps,
      isActive: !!form.isActive
    };

    try {
      if (mode === 'edit' && record?.id != null) {
        await updateFollowUpSetup({ id: record.id, ...payload }).unwrap();
        dispatch(notify({ msg: 'Follow up setup updated successfully', sev: 'success' }));
      } else {
        await addFollowUpSetup(payload).unwrap();
        dispatch(notify({ msg: 'Follow up setup added successfully', sev: 'success' }));
      }
      onSuccess?.();
      setOpen(false);
    } catch (err) {
      fail(toErrorMessage(err));
    }
  };

  const direction = localStorage.getItem('direction') || 'LTR';
  const dir = direction === 'RTL' ? 'rtl' : 'ltr';

  return (
    <MyModal
      open={open}
      setOpen={setOpen}
      title={mode === 'edit' ? 'Edit Follow Up Setup' : 'New Follow Up Setup'}
      steps={[{ title: 'Follow Up Setup', icon: <FontAwesomeIcon icon={faCalendarCheck} /> }]}
      size="36vw"
      position="right"
      actionButtonLabel={isSaving ? 'Saving...' : 'Save'}
      actionButtonFunction={handleSave}
      content={
        <Form fluid layout="vertical" className="follow-up-setup-modal-form" dir={dir}>
          <div className="follow-up-row">
            <MyInput
              width="100%"
              fieldName="billingType"
              fieldLabel="Type"
              fieldType="select"
              selectData={BILLING_TYPE_OPTIONS}
              selectDataLabel="label"
              selectDataValue="value"
              record={form}
              setRecord={setForm}
              searchable={false}
              required
            />
            {isInsurance && (
              <MyInput
                width="100%"
                fieldName="payorId"
                fieldLabel="Payor"
                fieldType="select"
                selectData={payorOptions}
                selectDataLabel="label"
                selectDataValue="value"
                record={form}
                setRecord={setForm}
                required
              />
            )}
          </div>

          <div className="follow-up-row">
            <MyInput
              width="100%"
              fieldName="periodDays"
              fieldLabel="Period"
              fieldType="number"
              placeholder="Number of days"
              rightAddon="Days"
              record={form}
              setRecord={setForm}
              required
            />
            <MyInput
              width="100%"
              fieldName="maxFollowUps"
              fieldLabel="Number of Follow Ups"
              fieldType="number"
              placeholder="e.g. 1"
              rightAddon="Times"
              record={form}
              setRecord={setForm}
              required
            />
          </div>

          <div className="follow-up-row">
            <MyInput
              width="100%"
              fieldName="departmentId"
              fieldLabel="Department"
              fieldType="select"
              selectData={departmentSelectOptions}
              selectDataLabel="label"
              selectDataValue="value"
              record={form}
              setRecord={setForm}
              required
            />
            <MyInput
              width="100%"
              fieldName="serviceId"
              fieldLabel="Service (Optional)"
              fieldType="select"
              selectData={serviceOptions}
              selectDataLabel="label"
              selectDataValue="value"
              record={form}
              setRecord={setForm}
            />
          </div>

          {hasService && (
            <div className="follow-up-row">
              <MyInput
                width="100%"
                fieldName="discountType"
                fieldLabel="Discount Type"
                fieldType="select"
                selectData={DISCOUNT_TYPE_OPTIONS}
                selectDataLabel="label"
                selectDataValue="value"
                record={form}
                setRecord={setForm}
                searchable={false}
              />
              <MyInput
                width="100%"
                fieldName="discountValue"
                fieldLabel="Discount Value"
                fieldType="number"
                rightAddon={form.discountType === 'PERCENTAGE' ? '%' : form.discountType === 'FIXED_AMOUNT' ? 'Amount' : null}
                record={form}
                setRecord={setForm}
                disabled={!form.discountType}
              />
            </div>
          )}

          <div className="follow-up-row">
            <MyInput
              width="100%"
              fieldName="isActive"
              fieldLabel="Active"
              fieldType="check"
              record={form}
              setRecord={setForm}
              showLabel={false}
            />
          </div>
        </Form>
      }
    />
  );
};

export default FollowUpSetupModal;
