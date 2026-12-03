import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { setSelectedDepartment } from '@/reducers/authSlice';

export type SelectableDepartment = {
  departmentId?: string | number | null;
  facilityId?: string | number | null;
  departmentName?: string | null;
  facilityName?: string | null;
};

/**
 * Shared "switch department" action, used by the header switcher and the
 * department-type 403 page so both behave the same way.
 * Returns false when the department is already the selected one.
 */
export const useSelectDepartment = () => {
  const dispatch = useAppDispatch();
  const selectedDepartment = useAppSelector(state => state.auth.selectedDepartment);

  return useCallback(
    (dept: SelectableDepartment, options?: { reload?: boolean }) => {
      const next = {
        departmentId: dept.departmentId ?? null,
        facilityId: dept.facilityId ?? null,
        departmentName: dept.departmentName ?? null,
        facilityName: dept.facilityName ?? null
      };

      const isSame =
        String(selectedDepartment?.departmentId ?? '') === String(next.departmentId ?? '') &&
        String(selectedDepartment?.facilityId ?? '') === String(next.facilityId ?? '');
      if (isSame) return false;

      dispatch(setSelectedDepartment(next));

      if (options?.reload) {
        // Reload the current page in place: history state is kept, and every
        // screen reads the new department from a clean start.
        setTimeout(() => window.location.reload(), 50);
      }
      return true;
    },
    [dispatch, selectedDepartment?.departmentId, selectedDepartment?.facilityId]
  );
};
