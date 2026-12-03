import React, { useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarCheck, faListCheck, faMoneyBillWave } from '@fortawesome/free-solid-svg-icons';
import { Form } from 'rsuite';
import MyModal from '@/components/MyModal/MyModal';
import MyInput from '@/components/MyInput';
import { useAppDispatch } from '@/hooks';
import { notify } from '@/utils/uiReducerActions';
import { formatEnumString } from '@/utils';
import {
  FollowUpFeeMode,
  FollowUpSetup,
  FollowUpSetupSavePayload,
  FollowUpVisitTier,
  useAddFollowUpSetupMutation,
  useGetFollowUpRuleTypesQuery,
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

type TierForm = {
  visitNumber: number;
  feeMode: FollowUpFeeMode;
  discountType: string | null;
  discountValue: number | string | null;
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

const FEE_MODE_OPTIONS = [
  { label: 'Full Fee', value: 'FULL' },
  { label: 'Free', value: 'FREE' },
  { label: 'Discount', value: 'DISCOUNT' }
];

/** Readable labels for rule options; anything not listed falls back to "Title Case". */
const RULE_OPTION_LABELS: Record<string, string> = {
  SHARED_MAX_LIMIT: 'Continue on the same max limit',
  MAX_LIMIT_PER_VISIT: 'New max limit for each visit',
  NO_PATIENT_SHARE: 'No patient share on follow ups',
  REUSE_INDEX_APPROVAL: 'Use the first visit approval',
  NEW_APPROVAL_REQUIRED: 'New approval required',
  SAME_EPISODE: 'Linked to the first visit (same NPHIES episode)',
  SEPARATE_EPISODE: 'Separate claim (own episode)',
  ANY_IN_DEPARTMENT: 'Any practitioner in the department',
  SAME_PRACTITIONER: 'Same practitioner',
  SAME_SPECIALTY: 'Same specialty',
  NOT_REQUIRED: 'Not required',
  SAME_DIAGNOSIS: 'Same diagnosis required',
  INDEX_VISIT: 'First visit',
  LAST_VISIT: 'Last visit'
};

const MAX_TIER_ROWS = 20;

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
  /** Selected option per rule type, e.g. { PATIENT_SHARE: 'SHARED_MAX_LIMIT' } */
  const [ruleOptions, setRuleOptions] = useState<Record<string, string>>({});
  /** Consultation fee per follow up number, kept for numbers above maxFollowUps too (restored if raised again) */
  const [tiers, setTiers] = useState<Record<number, TierForm>>({});

  const { payorOptions, departmentOptions, serviceOptions } = useFollowUpLookups({ includeServices: open });
  const departmentSelectOptions = [{ label: 'All', value: ALL_DEPARTMENTS }, ...departmentOptions];

  const { data: ruleCatalog = [] } = useGetFollowUpRuleTypesQuery(undefined, { skip: !open });

  const isInsurance = form.billingType === 'INSURANCE';
  const hasService = form.serviceId != null && (form.serviceId as unknown) !== '';

  const [addFollowUpSetup, { isLoading: isAdding }] = useAddFollowUpSetupMutation();
  const [updateFollowUpSetup, { isLoading: isUpdating }] = useUpdateFollowUpSetupMutation();
  const isSaving = isAdding || isUpdating;

  const applicableRules = useMemo(
    () => ruleCatalog.filter(rule => isInsurance || !rule.insuranceOnly),
    [ruleCatalog, isInsurance]
  );

  const tierCount = Math.min(Math.max(toNumber(form.maxFollowUps) ?? 0, 0), MAX_TIER_ROWS);
  const visibleTiers: TierForm[] = Array.from({ length: tierCount }, (_, i) => {
    const visitNumber = i + 1;
    return tiers[visitNumber] ?? { visitNumber, feeMode: 'FULL', discountType: null, discountValue: null };
  });

  // Fill the form when the modal opens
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
      setRuleOptions(Object.fromEntries((record.rules ?? []).map(r => [r.ruleType, r.ruleOption])));
      setTiers(
        Object.fromEntries(
          (record.visitTiers ?? []).map(t => [
            t.visitNumber,
            {
              visitNumber: t.visitNumber,
              feeMode: t.feeMode,
              discountType: t.discountType ?? null,
              discountValue: t.discountValue ?? null
            }
          ])
        )
      );
    } else {
      setForm(emptyForm);
      setRuleOptions({});
      setTiers({});
    }
  }, [open, mode, record]);

  // Rules not chosen yet get the catalog default
  useEffect(() => {
    if (!open || ruleCatalog.length === 0) return;
    setRuleOptions(prev => {
      const next = { ...prev };
      ruleCatalog.forEach(rule => {
        if (!next[rule.ruleType]) next[rule.ruleType] = rule.defaultOption;
      });
      return next;
    });
  }, [open, ruleCatalog]);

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

  const fail = (msg: string): false => {
    dispatch(notify({ msg, sev: 'error' }));
    return false;
  };

  const validateDiscount = (type: string | null, value: number | null, what: string): boolean => {
    if ((type == null) !== (value == null)) return fail(`${what}: discount type and value must be entered together`);
    if (value != null && value < 0) return fail(`${what}: discount cannot be negative`);
    if (type === 'PERCENTAGE' && value != null && value > 100) {
      return fail(`${what}: discount percentage cannot be more than 100`);
    }
    return true;
  };

  /** Step 0 – general fields */
  const validateGeneral = (): boolean => {
    const periodDays = toNumber(form.periodDays);
    const maxFollowUps = toNumber(form.maxFollowUps);
    if (!form.billingType) return fail('Type (Cash / Insurance) is required');
    if (isInsurance && !form.payorId) return fail('Payor is required for insurance');
    if (!periodDays || periodDays < 1) return fail('Period must be at least 1 day');
    if (!maxFollowUps || maxFollowUps < 1) return fail('Number of follow ups must be at least 1');
    if (maxFollowUps > MAX_TIER_ROWS) return fail(`Number of follow ups cannot be more than ${MAX_TIER_ROWS}`);
    if (hasService) {
      return validateDiscount(form.discountType || null, toNumber(form.discountValue), 'Service discount');
    }
    return true;
  };

  /** Step 2 – follow up fees */
  const validateTiers = (): boolean => {
    for (const tier of visibleTiers) {
      if (tier.feeMode !== 'DISCOUNT') continue;
      const value = toNumber(tier.discountValue);
      if (!tier.discountType || value == null) {
        return fail(`Follow up #${tier.visitNumber}: discount type and value are required`);
      }
      if (!validateDiscount(tier.discountType, value, `Follow up #${tier.visitNumber}`)) return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateGeneral() || !validateTiers()) return;

    const visitTiers: FollowUpVisitTier[] = visibleTiers.map(t => ({
      visitNumber: t.visitNumber,
      feeMode: t.feeMode,
      discountType: t.feeMode === 'DISCOUNT' ? (t.discountType as FollowUpVisitTier['discountType']) : null,
      discountValue: t.feeMode === 'DISCOUNT' ? toNumber(t.discountValue) : null
    }));

    const payload: FollowUpSetupSavePayload = {
      billingType: form.billingType as FollowUpSetupSavePayload['billingType'],
      payorId: isInsurance ? Number(form.payorId) : null,
      periodDays: toNumber(form.periodDays),
      departmentId:
        form.departmentId === ALL_DEPARTMENTS || form.departmentId == null ? null : Number(form.departmentId),
      serviceId: hasService ? Number(form.serviceId) : null,
      discountType: hasService ? ((form.discountType || null) as FollowUpSetupSavePayload['discountType']) : null,
      discountValue: hasService ? toNumber(form.discountValue) : null,
      maxFollowUps: toNumber(form.maxFollowUps),
      isActive: !!form.isActive,
      rules: applicableRules.map(rule => ({
        ruleType: rule.ruleType,
        ruleOption: ruleOptions[rule.ruleType] ?? rule.defaultOption
      })),
      visitTiers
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

  const updateTier = (visitNumber: number, next: Partial<TierForm>) => {
    setTiers(prev => {
      const current = prev[visitNumber] ?? { visitNumber, feeMode: 'FULL', discountType: null, discountValue: null };
      const merged = { ...current, ...next, visitNumber } as TierForm;
      if (merged.feeMode !== 'DISCOUNT') {
        merged.discountType = null;
        merged.discountValue = null;
      }
      return { ...prev, [visitNumber]: merged };
    });
  };

  const direction = localStorage.getItem('direction') || 'LTR';
  const dir = direction === 'RTL' ? 'rtl' : 'ltr';

  const generalStep = (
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
            fieldLabel="Service Discount Type"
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
            fieldLabel="Service Discount Value"
            fieldType="number"
            rightAddon={
              form.discountType === 'PERCENTAGE' ? '%' : form.discountType === 'FIXED_AMOUNT' ? 'Amount' : null
            }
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
  );

  const rulesStep = (
    <Form fluid layout="vertical" className="follow-up-setup-modal-form" dir={dir}>
      <p className="follow-up-hint">
        Rules apply to the whole follow up episode (the first visit and its follow ups).
        {!isInsurance && ' Insurance rules (limit, patient share, approval, claim) are hidden for cash.'}
      </p>
      {applicableRules.map(rule => (
        <div className="follow-up-row" key={rule.ruleType}>
          <MyInput
            width="100%"
            fieldName={rule.ruleType}
            fieldLabel={rule.label}
            fieldType="select"
            selectData={rule.options.map(option => ({
              label: RULE_OPTION_LABELS[option] ?? formatEnumString(option),
              value: option
            }))}
            selectDataLabel="label"
            selectDataValue="value"
            record={ruleOptions}
            setRecord={setRuleOptions}
            searchable={false}
          />
        </div>
      ))}
    </Form>
  );

  // Short summary shown on each follow up card, e.g. "Free" or "50% off"
  const feeSummary = (tier: TierForm) => {
    if (tier.feeMode === 'FREE') return 'Free';
    if (tier.feeMode === 'DISCOUNT') {
      const value = toNumber(tier.discountValue);
      if (value == null || !tier.discountType) return 'Discount';
      return tier.discountType === 'PERCENTAGE' ? `${value}% off` : `${value} off`;
    }
    return 'Full fee';
  };

  const feesStep = (
    <Form fluid layout="vertical" className="follow-up-setup-modal-form" dir={dir}>
      <div className="follow-up-fees-intro">
        <p>
          The first visit is charged normally. Choose what the patient pays for the consultation on each
          follow up visit after it.
        </p>
        <ul>
          <li><b>Full fee</b>: the normal consultation price.</li>
          <li><b>Free</b>: no consultation charge on that visit.</li>
          <li><b>Discount</b>: the price minus a percentage or a fixed amount.</li>
        </ul>
      </div>

      {visibleTiers.map(tier => {
        const isDiscount = tier.feeMode === 'DISCOUNT';
        const setTier = (next: TierForm) => updateTier(tier.visitNumber, next);
        return (
          <div className="follow-up-fee-card" key={tier.visitNumber}>
            <div className="follow-up-fee-card__header">
              <span className="follow-up-fee-card__title">Follow up visit {tier.visitNumber}</span>
              <span className={`follow-up-fee-card__badge is-${tier.feeMode.toLowerCase()}`}>
                {feeSummary(tier)}
              </span>
            </div>
            <div className={`follow-up-fee-card__fields${isDiscount ? ' has-discount' : ''}`}>
              <MyInput
                width="100%"
                fieldName="feeMode"
                fieldLabel="Consultation Fee"
                fieldType="select"
                selectData={FEE_MODE_OPTIONS}
                selectDataLabel="label"
                selectDataValue="value"
                record={tier}
                setRecord={setTier}
                searchable={false}
                cleanable={false}
              />
              {isDiscount && (
                <MyInput
                  width="100%"
                  fieldName="discountType"
                  fieldLabel="Discount Type"
                  fieldType="select"
                  selectData={DISCOUNT_TYPE_OPTIONS}
                  selectDataLabel="label"
                  selectDataValue="value"
                  record={tier}
                  setRecord={setTier}
                  searchable={false}
                  required
                />
              )}
              {isDiscount && (
                <MyInput
                  width="100%"
                  fieldName="discountValue"
                  fieldLabel="Value"
                  fieldType="number"
                  rightAddon={tier.discountType === 'PERCENTAGE' ? '%' : tier.discountType ? 'Amount' : null}
                  record={tier}
                  setRecord={setTier}
                  disabled={!tier.discountType}
                  required
                />
              )}
            </div>
          </div>
        );
      })}
    </Form>
  );

  return (
    <MyModal
      open={open}
      setOpen={setOpen}
      title={mode === 'edit' ? 'Edit Follow Up Setup' : 'New Follow Up Setup'}
      steps={[
        { title: 'General', icon: <FontAwesomeIcon icon={faCalendarCheck} /> },
        { title: 'Rules', icon: <FontAwesomeIcon icon={faListCheck} /> },
        { title: 'Follow Up Fees', icon: <FontAwesomeIcon icon={faMoneyBillWave} /> }
      ]}
      size="40vw"
      position="right"
      actionButtonLabel={isSaving ? 'Saving...' : 'Save'}
      actionButtonFunction={handleSave}
      onBeforeNext={step => (step === 0 ? validateGeneral() : true)}
      content={(step: number) => (step === 0 ? generalStep : step === 1 ? rulesStep : feesStep)}
    />
  );
};

export default FollowUpSetupModal;
