import { useAppDispatch, useAppSelector } from '@/hooks';
import {
  useGetActiveDepartmentByFacilityListQuery,
  useLazyGetDepartmentByIdQuery
} from '@/services/security/departmentService';
import { useGetActiveUserDepartmentsByUserQuery } from '@/services/security/userDepartmentsService';
import { setSelectedDepartment } from '@/reducers/authSlice';
import React, { useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import * as errors from '@/images/errors';
import { MODULES } from '@/config/modules-config';
import './styles.less';
import { formatEnumString } from '@/utils';
import MyButton from '@/components/MyButton/MyButton';
import Translate from '@/components/Translate';

const norm = (s?: string | null) => (s ?? '').toLowerCase().trim().replace(/^\/+/, '');

type UserDepartmentOption = {
  id?: string | number;
  departmentId?: string | number | null;
  facilityId?: string | number | null;
  departmentName?: string | null;
  facilityName?: string | null;
  isDefault?: boolean;
};

const ErrorDepartmentTypePage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const authSlice = useAppSelector(s => s.auth);

  const selectedDepartment = authSlice.selectedDepartment;
  const fromPath: string = location.state?.from || '/';
  const allowedTypes: string[] = location.state?.allowedTypes || [];
  const validationFailed = location.state?.message === 'Unable to validate current department type.';

  const userId = authSlice.user?.id;
  const facilityId =
    selectedDepartment?.facilityId ?? authSlice?.tenant?.selectedFacility?.id ?? null;

  const [
    getDepartmentById,
    { data: department, isLoading, isFetching, isUninitialized }
  ] = useLazyGetDepartmentByIdQuery();

  const { data: userDepartments, isLoading: isLoadingUserDepartments } =
    useGetActiveUserDepartmentsByUserQuery(
      { userId: userId as number, facilityId: facilityId ?? 'no-facility' },
      { skip: !userId }
    );

  const { data: facilityDepartments, isLoading: isLoadingFacilityDepartments } =
    useGetActiveDepartmentByFacilityListQuery(
      { facilityId: facilityId as number },
      { skip: !facilityId }
    );

  useEffect(() => {
    if (selectedDepartment?.departmentId && isUninitialized) {
      getDepartmentById(selectedDepartment.departmentId);
    }
  }, [selectedDepartment?.departmentId, isUninitialized, getDepartmentById]);

  useEffect(() => {
    if (!fromPath) return;
    if (!department?.departmentType) return;

    const cleanPath = norm(fromPath.split('?')[0]);

    const matchedModule = MODULES.find((m: any) =>
      (m.screens ?? []).some((s: any) => norm(s.navPath) === cleanPath)
    );

    if (!matchedModule?.departmentTypes?.length) return;

    const currentDepartmentType = String(department.departmentType).toUpperCase();
    const moduleDepartmentTypes = matchedModule.departmentTypes.map((x: string) =>
      String(x).toUpperCase()
    );

    if (moduleDepartmentTypes.includes(currentDepartmentType)) {
      navigate(fromPath, { replace: true });
    }
  }, [department?.departmentType, fromPath, navigate]);

  /** The user's own departments in this facility whose type can open the screen. */
  const compatibleDepartments = useMemo(() => {
    const allowed = allowedTypes.map(t => String(t).toUpperCase());
    const typeById = new Map<string, string>();
    (facilityDepartments ?? []).forEach((d: any) => {
      if (d?.id != null) typeById.set(String(d.id), String(d.departmentType ?? '').toUpperCase());
    });

    return ((userDepartments ?? []) as UserDepartmentOption[]).filter(ud => {
      if (ud.departmentId == null) return false;
      if (facilityId != null && ud.facilityId != null && String(ud.facilityId) !== String(facilityId)) {
        return false;
      }
      if (String(ud.departmentId) === String(selectedDepartment?.departmentId ?? '')) return false;
      return allowed.includes(typeById.get(String(ud.departmentId)) ?? '');
    });
  }, [allowedTypes, facilityDepartments, userDepartments, facilityId, selectedDepartment?.departmentId]);

  const switchTo = (ud: UserDepartmentOption) => {
    dispatch(
      setSelectedDepartment({
        departmentId: ud.departmentId ?? null,
        facilityId: ud.facilityId ?? null,
        departmentName: ud.departmentName ?? null,
        facilityName: ud.facilityName ?? null
      })
    );
    // Same as the header switcher: reload so every screen reads the new department.
    navigate(fromPath, { replace: true });
    setTimeout(() => window.location.reload(), 50);
  };

  const isChecking =
    !!selectedDepartment?.departmentId && (isUninitialized || isLoading || isFetching);

  if (isChecking) {
    return null;
  }

  const allowedLabel = allowedTypes.length
    ? allowedTypes.map(formatEnumString).join(' / ')
    : null;
  const currentDepartmentName = selectedDepartment?.departmentName;
  const currentTypeLabel = formatEnumString(department?.departmentType);
  const loadingOptions = isLoadingUserDepartments || isLoadingFacilityDepartments;

  return (
    <div className="error-page">
      <div className="error-page__container">
        <div className="error-page__image">
          <img src={errors['Error403Img']} alt="Department type error" />
        </div>

        <div className="error-page__title">
          <Translate>
            {selectedDepartment?.departmentId
              ? 'Switch your department to open this screen'
              : 'Select a department to open this screen'}
          </Translate>
        </div>

        {validationFailed ? (
          <div className="error-page__message">
            <Translate>Unable to validate current department type.</Translate>
          </div>
        ) : (
          <div className="dept-compare">
            <div className="dept-compare__box dept-compare__box--current">
              <div className="dept-compare__label">
                <Translate>You are working in</Translate>
              </div>
              <div className="dept-compare__value">{currentDepartmentName || '-'}</div>
              {currentTypeLabel && <div className="dept-compare__type">{currentTypeLabel}</div>}
            </div>

            <div className="dept-compare__arrow">&#8594;</div>

            <div className="dept-compare__box dept-compare__box--needed">
              <div className="dept-compare__label">
                <Translate>This screen needs a department of type</Translate>
              </div>
              <div className="dept-compare__value">{allowedLabel || '-'}</div>
            </div>
          </div>
        )}

        {allowedLabel && (
          <div className="dept-options">
            {loadingOptions ? (
              <div className="dept-options__hint">
                <Translate>Loading departments...</Translate>
              </div>
            ) : compatibleDepartments.length > 0 ? (
              <>
                <div className="dept-options__hint">
                  <Translate>Switch to one of your departments below to continue:</Translate>
                </div>
                <div className="dept-options__list">
                  {compatibleDepartments.map(ud => (
                    <div
                      key={ud.id ?? `${ud.departmentId}-${ud.facilityId}`}
                      className="dept-options__item"
                    >
                      <div className="dept-options__name">
                        <Translate>{ud.departmentName ?? 'Unnamed Department'}</Translate>
                        {ud.isDefault && (
                          <span className="dept-options__badge">
                            <Translate>Default</Translate>
                          </span>
                        )}
                      </div>
                      <MyButton onClick={() => switchTo(ud)}>
                        <Translate>Switch & continue</Translate>
                      </MyButton>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="dept-options__empty">
                <Translate>
                  You are not assigned to any department of this type. Ask your system administrator
                  to add one to your account.
                </Translate>
              </div>
            )}
          </div>
        )}

        <MyButton appearance="ghost" onClick={() => navigate('/')}>
          <Translate>Take me home</Translate>
        </MyButton>
      </div>
    </div>
  );
};

export default ErrorDepartmentTypePage;
