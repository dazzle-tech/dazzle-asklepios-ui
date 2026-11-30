import React, { useEffect, useState } from 'react';
import { Form } from 'rsuite';
import MyInput from '@/components/MyInput';
import MyModal from '@/components/MyModal/MyModal';
import Translate from '@/components/Translate';
import { useEnumOptions } from '@/services/enumsApi';
import { useAppDispatch } from '@/hooks';
import CoveragePagedSelect, { useLookupPaging } from './CoveragePagedSelect';
import CoverageContractCloneClasses, { toCloneClasses, type CloneSelection } from './CoverageContractCloneClasses';
import { emptyContract, notifyError, notifySuccess, notifyWarning, APPROVAL_COVERAGE_COMPANY_LABELS, approvalCoverageCompanyOptions } from './coverageHelpers';
import {
  useCloneCoverageContractMutation,
  useCreateCoverageContractMutation,
  useSearchCoverageCompaniesQuery,
  useSearchCoveragePriceListsQuery,
  useSearchCoverageTpaInsurancePayersQuery,
  useUpdateCoverageContractMutation,
  normalizeCoverageContract,
  normalizeCoverageLookupItem,
  type CoverageContract,
  type CoverageLookupItem
} from '@/services/setup/coverageManagement/coverageManagementService';

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  contract: CoverageContract;
  onSaved: (contract: CoverageContract) => void;
  /** Set to copy this contract, with the classes and rule tabs the user picks, into the contract being entered. */
  cloneSourceId?: number;
};

const CLONE_STEPS = [
  { title: 'Contract Details', description: 'The new contract' },
  { title: 'Classes & Tabs', description: 'What to copy' }
];

const CoverageContractEditor = ({ open, setOpen, contract, onSaved, cloneSourceId }: Props) => {
  const dispatch = useAppDispatch();
  const [record, setRecord] = useState<CoverageContract>({ ...emptyContract(), ...contract });
  const [cloneSelection, setCloneSelection] = useState<CloneSelection | null>(null);
  const isClone = Boolean(cloneSourceId);
  const guarantorTypes = useEnumOptions('GuarantorType');
  const coverageBasis = useEnumOptions('CoverageBasis');
  const approvalCoverageCompanies = approvalCoverageCompanyOptions(
    useEnumOptions('ApprovalCoverageCompany', {
      labelOverrides: APPROVAL_COVERAGE_COMPANY_LABELS
    })
  );
  const companyLookup = useLookupPaging(`${record.guarantorType || ''}`);
  const tpaInsuranceLookup = useLookupPaging(String(record.companyId || ''));
  const priceListLookup = useLookupPaging(String(record.insurancePayerId || ''));
  const parentLookup = useLookupPaging('parent-insurance');
  const isTpa = record.guarantorType === 'TPA';
  const selectedInsuranceId = record.insurancePayerId || (!isTpa ? record.companyId : undefined);

  const companies = useSearchCoverageCompaniesQuery(
    {
      guarantorType: String(record.guarantorType),
      page: companyLookup.page,
      size: 15,
      search: companyLookup.appliedSearch,
      sort: record.guarantorType === 'INSURANCE' ? 'nameEn,asc' : 'name,asc'
    },
    { skip: !open || !record.guarantorType }
  );
  const tpaInsurances = useSearchCoverageTpaInsurancePayersQuery(
    {
      tpaId: Number(record.companyId),
      page: tpaInsuranceLookup.page,
      size: 15,
      search: tpaInsuranceLookup.appliedSearch
    },
    { skip: !open || !isTpa || !record.companyId }
  );
  const priceLists = useSearchCoveragePriceListsQuery(
    {
      nphiesPayerId: Number(selectedInsuranceId),
      page: priceListLookup.page,
      size: 15,
      search: priceListLookup.appliedSearch
    },
    { skip: !open || !selectedInsuranceId }
  );

  const parentCompanies = useSearchCoverageCompaniesQuery(
    {
      guarantorType: 'INSURANCE',
      page: parentLookup.page,
      size: 15,
      search: parentLookup.appliedSearch,
      sort: 'nameEn,asc'
    },
    { skip: !open }
  );

  const [createContract] = useCreateCoverageContractMutation();
  const [updateContract] = useUpdateCoverageContractMutation();
  const [cloneContract] = useCloneCoverageContractMutation();

  const clearPriceListFields = {
    priceListSetupId: undefined,
    priceListName: undefined,
    startDate: null as string | null,
    endDate: null as string | null
  };

  useEffect(() => {
    if (open) {
      setRecord(normalizeCoverageContract({ ...emptyContract(), ...contract }));
      setCloneSelection(null);
    }
  }, [open, contract]);

  const applyPriceListSelection = (priceListId?: number, selectedItem?: CoverageLookupItem | null) => {
    const selected =
      normalizeCoverageLookupItem(selectedItem) ??
      normalizeCoverageLookupItem(
        (priceLists.data?.data ?? []).find(item => Number(item.id) === Number(priceListId))
      );
    setRecord(previous => ({
      ...previous,
      priceListSetupId: priceListId || undefined,
      priceListName: selected?.name,
      startDate: selected?.startDate ?? null,
      endDate: selected?.endDate ?? null,
      insurancePayerId: selected?.relatedId ?? previous.insurancePayerId,
      insurancePayerName: selected?.relatedName ?? previous.insurancePayerName
    }));
  };

  const isHeaderValid = () => {
    if (
      !record.guarantorType ||
      !record.companyId ||
      !record.coverageBasis ||
      !record.insurancePayerId ||
      !record.priceListSetupId
    ) {
      notifyWarning(dispatch, 'Please complete the required beneficiary details');
      return false;
    }
    if (record.parentPayerId && Number(record.parentPayerId) === Number(selectedInsuranceId)) {
      notifyWarning(dispatch, 'Parent insurance cannot be the same insurance company');
      return false;
    }
    return true;
  };

  const saveHeader = async () => {
    if (!isHeaderValid()) {
      return;
    }
    try {
      const saved = cloneSourceId
        ? await cloneContract({
            sourceId: cloneSourceId,
            body: { contract: record, classes: toCloneClasses(cloneSelection) }
          }).unwrap()
        : record.id
          ? await updateContract(record).unwrap()
          : await createContract(record).unwrap();
      notifySuccess(dispatch, cloneSourceId ? 'Coverage contract cloned' : 'Coverage contract saved');
      onSaved(saved);
      setOpen(false);
    } catch (error: any) {
      notifyError(dispatch, error, 'Unable to save coverage contract');
      // Keeps the modal on the current step.
      throw error;
    }
  };

  const contractForm = (
    <Form fluid className="coverage-form-grid">
      {isClone ? (
        <p className="coverage-clone-note">
          <Translate>
            The copy is saved inactive. Next, pick the classes and rule tabs to copy. Review the copy, then activate
            it.
          </Translate>
        </p>
      ) : null}
      <MyInput
        required
        width="100%"
        fieldLabel="Coverage Type"
        fieldType="select"
        fieldName="guarantorType"
        record={record}
        setRecord={(next: CoverageContract) =>
          setRecord({
            ...next,
            companyId: undefined,
            companyName: undefined,
            insurancePayerId: undefined,
            insurancePayerName: undefined,
            ...clearPriceListFields
          })
        }
        selectData={guarantorTypes}
      />
      <CoveragePagedSelect
        required
        disabled={!record.guarantorType}
        fieldName="companyId"
        fieldLabel={record.guarantorType === 'TPA' ? 'TPA' : 'Insurance Company'}
        record={record}
        setRecord={(next: CoverageContract) => {
          if (record.guarantorType === 'INSURANCE') {
            setRecord({
              ...next,
              insurancePayerId: next.companyId,
              insurancePayerName: undefined,
              ...clearPriceListFields
            });
            return;
          }
          setRecord({
            ...next,
            insurancePayerId: undefined,
            insurancePayerName: undefined,
            ...clearPriceListFields
          });
        }}
        result={companies}
        page={companyLookup.page}
        setPage={companyLookup.setPage}
        search={companyLookup.search}
        setSearch={companyLookup.setSearch}
        resetToken={record.guarantorType}
        onSelected={item => {
          if (record.guarantorType === 'INSURANCE') {
            setRecord(previous => ({
              ...previous,
              companyId: item?.id,
              companyName: item?.name,
              insurancePayerId: item?.id,
              insurancePayerName: item?.name,
              ...clearPriceListFields
            }));
            return;
          }
          setRecord(previous => ({
            ...previous,
            companyId: item?.id,
            companyName: item?.name,
            insurancePayerId: undefined,
            insurancePayerName: undefined,
            ...clearPriceListFields
          }));
        }}
      />
      <MyInput
        required
        width="100%"
        fieldLabel="Coverage on"
        fieldType="select"
        fieldName="coverageBasis"
        record={record}
        setRecord={setRecord}
        selectData={coverageBasis}
      />
      <MyInput
        width="100%"
        fieldLabel="Approval Coverage Co."
        fieldType="select"
        fieldName="approvalCoverageCompany"
        record={record}
        setRecord={setRecord}
        selectData={approvalCoverageCompanies}
        cleanable
      />
      {isTpa ? (
        <CoveragePagedSelect
          required
          disabled={!record.companyId}
          fieldName="insurancePayerId"
          fieldLabel="Insurance Name"
          record={record}
          setRecord={(next: CoverageContract) =>
            setRecord({
              ...next,
              ...clearPriceListFields
            })
          }
          result={tpaInsurances}
          page={tpaInsuranceLookup.page}
          setPage={tpaInsuranceLookup.setPage}
          search={tpaInsuranceLookup.search}
          setSearch={tpaInsuranceLookup.setSearch}
          resetToken={record.companyId}
          placeholder="Select a linked insurance company"
          onSelected={item => {
            setRecord(previous => ({
              ...previous,
              insurancePayerId: item?.id,
              insurancePayerName: item?.name,
              ...clearPriceListFields
            }));
          }}
        />
      ) : (
        <MyInput
          required
          disabled
          width="100%"
          fieldLabel="Insurance Name"
          fieldName="insurancePayerName"
          record={{
            ...record,
            insurancePayerName: record.insurancePayerName || record.companyName || ''
          }}
          setRecord={setRecord}
          placeholder="Filled from the selected insurance company"
        />
      )}
      <CoveragePagedSelect
        required
        disabled={!selectedInsuranceId}
        fieldName="priceListSetupId"
        fieldLabel="Price list"
        record={record}
        setRecord={next => applyPriceListSelection(next.priceListSetupId)}
        result={priceLists}
        page={priceListLookup.page}
        setPage={priceListLookup.setPage}
        search={priceListLookup.search}
        setSearch={priceListLookup.setSearch}
        resetToken={selectedInsuranceId}
        placeholder={
          selectedInsuranceId
            ? 'Select a price list from Price List Setup'
            : isTpa
              ? 'Select insurance name first'
              : 'Select insurance company first'
        }
        onSelected={item => applyPriceListSelection(item?.id, item)}
      />
      <MyInput
        width="100%"
        fieldLabel="Start date"
        fieldType="date"
        fieldName="startDate"
        record={record}
        setRecord={setRecord}
        disabled
      />
      <MyInput
        width="100%"
        fieldLabel="End Date"
        fieldType="date"
        fieldName="endDate"
        record={record}
        setRecord={setRecord}
        disabled
      />
      <CoveragePagedSelect
        fieldName="parentPayerId"
        fieldLabel="Parent Name"
        record={record}
        setRecord={setRecord}
        result={{
          ...parentCompanies,
          data: parentCompanies.data
            ? {
                ...parentCompanies.data,
                data: [
                  ...(record.parentPayerId
                    ? [
                        {
                          id: Number(record.parentPayerId),
                          name: record.parentPayerName || `Insurance #${record.parentPayerId}`,
                          code: ''
                        }
                      ]
                    : []),
                  ...(parentCompanies.data.data ?? []).filter(
                    item =>
                      Number(item.id) !== Number(record.parentPayerId) &&
                      Number(item.id) !== Number(selectedInsuranceId)
                  )
                ]
              }
            : parentCompanies.data
        }}
        page={parentLookup.page}
        setPage={parentLookup.setPage}
        search={parentLookup.search}
        setSearch={parentLookup.setSearch}
        placeholder="Select parent insurance"
        onSelected={item => {
          if (item?.id && Number(item.id) === Number(selectedInsuranceId)) {
            notifyWarning(dispatch, 'Parent insurance cannot be the same insurance company');
            setRecord(previous => ({
              ...previous,
              parentPayerId: null,
              parentPayerName: ''
            }));
            return;
          }
          setRecord(previous => ({
            ...previous,
            parentPayerId: item?.id ?? null,
            parentPayerName: item?.name ?? ''
          }));
        }}
      />
    </Form>
  );

  return (
    <MyModal
      open={open}
      setOpen={setOpen}
      title={isClone ? 'Clone Coverage Contract' : record.id ? 'Edit Coverage Contract' : 'Add Coverage Contract'}
      size={isClone ? '94vw' : '80vw'}
      bodyheight={isClone ? '82vh' : '72vh'}
      steps={isClone ? CLONE_STEPS : []}
      onBeforeNext={isHeaderValid}
      actionButtonLabel={isClone ? 'Clone' : 'Save'}
      actionButtonFunction={saveHeader}
      isDisabledActionBtn={isClone && cloneSelection === null}
      modalColor="var(--primary-blue)"
      content={(activeStep: number) =>
        isClone && activeStep === 1 ? (
          <CoverageContractCloneClasses
            sourceContractId={Number(cloneSourceId)}
            selection={cloneSelection}
            setSelection={setCloneSelection}
          />
        ) : (
          contractForm
        )
      }
    />
  );
};

export default CoverageContractEditor;
