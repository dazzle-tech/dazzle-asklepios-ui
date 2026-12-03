import { useMemo } from 'react';
import { useAppSelector } from '@/hooks';
import { useGetAllActivePayorsQuery } from '@/services/setup/payer/PayorService';
import { useGetAllDepartmentsWithoutPaginationQuery } from '@/services/security/departmentService';
import { useGetActiveServicesByFacilityQuery } from '@/services/setup/serviceService';

/** Value used in the department select for "All departments" (sent to the backend as null). */
export const ALL_DEPARTMENTS = 'ALL';

/** Follow up is not allowed for these department types, so they are never listed. */
export const EXCLUDED_DEPARTMENT_TYPES = ['LABORATORY', 'RADIOLOGY'];

export const BILLING_TYPE_OPTIONS = [
  { label: 'Cash', value: 'CASH' },
  { label: 'Insurance', value: 'INSURANCE' }
];

export const DISCOUNT_TYPE_OPTIONS = [
  { label: 'Percentage', value: 'PERCENTAGE' },
  { label: 'Fixed Amount', value: 'FIXED_AMOUNT' }
];

type Option = { label: string; value: string | number };

/** Payors, departments (no Lab / Rad) and services of the logged-in facility for the follow up screen. */
export const useFollowUpLookups = (options: { includeServices?: boolean } = {}) => {
  const auth = useAppSelector(state => state.auth);
  const facilityId: number | undefined =
    auth?.selectedDepartment?.facilityId ?? auth?.tenant?.selectedFacility?.id;

  const { data: payorsResponse } = useGetAllActivePayorsQuery({ page: 0, size: 1000, sort: 'name,asc' });
  const { data: departmentsResponse } = useGetAllDepartmentsWithoutPaginationQuery(undefined);
  const { data: servicesResponse } = useGetActiveServicesByFacilityQuery(
    { facilityId: facilityId as number, page: 0, size: 1000, sort: 'name,asc' },
    { skip: !options.includeServices || !facilityId }
  );

  const payorOptions: Option[] = useMemo(
    () => (payorsResponse?.data ?? []).map((p: any) => ({ label: p?.name ?? '', value: p?.id })),
    [payorsResponse?.data]
  );

  const departmentOptions: Option[] = useMemo(
    () =>
      ((departmentsResponse as any[]) ?? [])
        .filter(d => !EXCLUDED_DEPARTMENT_TYPES.includes(d?.departmentType))
        .filter(d => d?.isActive !== false)
        .filter(d => !facilityId || d?.facilityId == null || d.facilityId === facilityId)
        .map(d => ({ label: d?.name ?? '', value: d?.id })),
    [departmentsResponse, facilityId]
  );

  const serviceOptions: Option[] = useMemo(
    () => (servicesResponse?.data ?? []).map((s: any) => ({ label: s?.name ?? '', value: s?.id })),
    [servicesResponse?.data]
  );

  return { facilityId, payorOptions, departmentOptions, serviceOptions };
};
