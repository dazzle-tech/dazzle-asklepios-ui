import { useAppDispatch, useAppSelector } from '@/hooks';
import {
  useGetActiveDepartmentByFacilityListQuery,
  useLazyGetDepartmentByIdQuery
} from '@/services/security/departmentService';
import { useGetActiveUserDepartmentsByUserQuery } from '@/services/security/userDepartmentsService';
import { setSelectedDepartment } from '@/reducers/authSlice';
import React, { useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { MODULES } from '@/config/modules-config';
import './styles.less';
import { formatEnumString } from '@/utils';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faArrowRightArrowLeft,
  faDoorOpen,
  faHouse,
  faLocationDot,
  faUserShield
} from '@fortawesome/free-solid-svg-icons';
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

type PageContext = {
  from?: string;
  message?: string;
  allowedTypes?: string[];
};

const CONTEXT_KEY = 'errorDepartmentTypeContext';

const ErrorDepartmentTypePage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const authSlice = useAppSelector(s => s.auth);

  const selectedDepartment = authSlice.selectedDepartment;

  // Route state is lost on some reloads (e.g. right after a department switch),
  // so keep the last context in sessionStorage and fall back to it.
  const context = useMemo(() => {
    const state = (location.state ?? {}) as PageContext;
    if (state.from) {
      sessionStorage.setItem(CONTEXT_KEY, JSON.stringify(state));
      return state;
    }
    try {
      return JSON.parse(sessionStorage.getItem(CONTEXT_KEY) || '{}') as PageContext;
    } catch {
      return {} as PageContext;
    }
  }, [location.state]);

  const fromPath: string = context.from || '/';
  const allowedTypes: string[] = useMemo(() => {
    if (context.allowedTypes?.length) return context.allowedTypes;
    // Last fallback: the department types of the module that owns the screen.
    const cleanPath = norm(fromPath.split('?')[0]);
    const matchedModule = MODULES.find((m: any) =>
      (m.screens ?? []).some((s: any) => norm(s.navPath) === cleanPath)
    );
    return matchedModule?.departmentTypes ?? [];
  }, [context.allowedTypes, fromPath]);
  const validationFailed = context.message === 'Unable to validate current department type.';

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
    // Load the target screen fresh so every screen reads the new department.
    // (An in-app navigate first would hit the route guard with the old department
    // still cached and bounce back here before the reload.)
    window.location.replace(fromPath);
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

  const initials = (name?: string | null) =>
    (name ?? '?')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0]?.toUpperCase())
      .join('') || '?';

  return (
    <div className="dtp">
      <div className="dtp__card">
        <div className="dtp__hero">
          <div className="dtp__hero-icon">
            <FontAwesomeIcon icon={faArrowRightArrowLeft} />
          </div>
          <div className="dtp__title">
            <Translate>
              {selectedDepartment?.departmentId
                ? 'Switch your department to open this screen'
                : 'Select a department to open this screen'}
            </Translate>
          </div>
          <div className="dtp__subtitle">
            <Translate>Each screen opens from the department type it belongs to.</Translate>
          </div>
        </div>

        {validationFailed ? (
          <div className="dtp__notice">
            <Translate>Unable to validate current department type.</Translate>
          </div>
        ) : (
          <div className="dtp-route">
            <div className="dtp-route__stop dtp-route__stop--from">
              <span className="dtp-route__icon">
                <FontAwesomeIcon icon={faLocationDot} />
              </span>
              <div>
                <div className="dtp-route__label">
                  <Translate>You are here</Translate>
                </div>
                <div className="dtp-route__value">{currentDepartmentName || '-'}</div>
                {currentTypeLabel && <div className="dtp-route__type">{currentTypeLabel}</div>}
              </div>
            </div>

            <div className="dtp-route__arrow" aria-hidden="true">
              <FontAwesomeIcon icon={faArrowRight} />
            </div>

            <div className="dtp-route__stop dtp-route__stop--to">
              <span className="dtp-route__icon">
                <FontAwesomeIcon icon={faDoorOpen} />
              </span>
              <div>
                <div className="dtp-route__label">
                  <Translate>This screen needs</Translate>
                </div>
                <div className="dtp-route__value">{allowedLabel || '-'}</div>
              </div>
            </div>
          </div>
        )}

        {allowedLabel && (
          <div className="dtp-options">
            {loadingOptions ? (
              <div className="dtp-options__hint">
                <Translate>Loading departments...</Translate>
              </div>
            ) : compatibleDepartments.length > 0 ? (
              <>
                <div className="dtp-options__hint">
                  <Translate>Pick one of your departments to continue</Translate>
                </div>
                <div className="dtp-options__grid">
                  {compatibleDepartments.map(ud => (
                    <button
                      type="button"
                      key={ud.id ?? `${ud.departmentId}-${ud.facilityId}`}
                      className="dtp-tile"
                      onClick={() => switchTo(ud)}
                    >
                      <span className="dtp-tile__avatar">{initials(ud.departmentName)}</span>
                      <span className="dtp-tile__body">
                        <span className="dtp-tile__name">
                          <Translate>{ud.departmentName ?? 'Unnamed Department'}</Translate>
                        </span>
                        <span className="dtp-tile__meta">
                          {allowedLabel}
                          {ud.isDefault && (
                            <span className="dtp-tile__badge">
                              <Translate>Default</Translate>
                            </span>
                          )}
                        </span>
                      </span>
                      <span className="dtp-tile__go">
                        <span className="dtp-tile__go-text">
                          <Translate>Switch</Translate>
                        </span>
                        <FontAwesomeIcon icon={faArrowRight} />
                      </span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="dtp__empty">
                <FontAwesomeIcon icon={faUserShield} className="dtp__empty-icon" />
                <div>
                  <Translate>
                    You are not assigned to any department of this type. Ask your system
                    administrator to add one to your account.
                  </Translate>
                </div>
              </div>
            )}
          </div>
        )}

        <button type="button" className="dtp__home" onClick={() => navigate('/')}>
          <FontAwesomeIcon icon={faHouse} />
          <Translate>Take me home</Translate>
        </button>
      </div>
    </div>
  );
};

export default ErrorDepartmentTypePage;
