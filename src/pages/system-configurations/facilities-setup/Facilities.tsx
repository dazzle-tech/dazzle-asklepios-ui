import DeletionConfirmationModal from '@/components/DeletionConfirmationModal';
import MyButton from '@/components/MyButton/MyButton';
import MyTable from '@/components/MyTable';
import Translate from '@/components/Translate';
import { useAppDispatch, useAppSelector } from '@/hooks';
import { setTenant } from '@/reducers/authSlice';
import { setDivContent, setPageCode } from '@/reducers/divSlice';
import {
  useAddFacilityMutation,
  useDeleteFacilityMutation,
  useSearchFacilitiesQuery,
  useUpdateFacilityMutation
} from '@/services/security/facilityService';
import { ApDepartment } from '@/types/model-types';
import { newCreateFacility, newFacility } from '@/types/model-types-constructor-new';
import { CreateFacility, Facility } from '@/types/model-types-new';
import { initialListRequest, ListRequest } from '@/types/types';
import { formatEnumString } from '@/utils';
import { notify } from '@/utils/uiReducerActions';
import AddOutlineIcon from '@rsuite/icons/AddOutline';
import React, { useEffect, useState } from 'react';
import { FaUndo } from 'react-icons/fa';  
import { MdDelete, MdModeEdit } from 'react-icons/md';
import { Panel } from 'rsuite';
import MyTab from '@/components/MyTab';
import { Box } from '@mui/material';
import AddEditFacility from './AddEditFacility';
import DepartmentsTab from './tabs/DepartmentsTab';
import RolesTab from './tabs/RolesTab';
import UsersTab from './tabs/UsersTab';
import './styles.less';
import { useEnumOptions } from '@/services/enumsApi';
import TranslationModal from '@/components/TranslationModal';
import ConfigurationTab from './tabs/FacilityConfigration';
// Header filters: draft values typed in the inputs, applied on Enter / select change.
// Everything is sent to one endpoint and combined with AND.
const emptyHeaderFilters = { code: '', name: '', type: '', emailAddress: '' };
type HeaderFilterField = keyof typeof emptyHeaderFilters;

const Facilities = () => {
  const dispatch = useAppDispatch();
  const tenant = useAppSelector(state => state.auth?.tenant);
  const [facility, setFacility] = useState<Facility>({ ...newFacility });
  const [createFacility, setCreateFacility] = useState<CreateFacility>({ ...newCreateFacility });
  const [departments, setDepartments] = useState<ApDepartment[]>([]);
  const [popupOpen, setPopupOpen] = useState(false);
  const [width, setWidth] = useState<number>(window.innerWidth);
  const [openConfirmDeleteModel, setOpenConfirmDeleteModel] = useState<boolean>(false);
  const [load, setLoad] = useState<boolean>(false);
  const [headerFilters, setHeaderFilters] = useState(emptyHeaderFilters);
  const [appliedFilters, setAppliedFilters] = useState(emptyHeaderFilters);
  // 'all' sends no isActive param
  const [statusFilter, setStatusFilter] = useState<'active' | 'inactive' | 'all'>('active');
  const activeFilter = statusFilter === 'all' ? undefined : statusFilter === 'active';
  // Initialize list request with default filters
  const [listRequest, setListRequest] = useState<ListRequest>({ ...initialListRequest });
   const [translationFields, setTranslationFields] = useState<
        { fieldName: string; value: string }[]
      >([]);
  const [showTranslationModal, setShowTranslationModal] = useState<boolean>(false);
  // Fetch Facilities list response
  const {
    data: facilityListResponse,
    refetch: refetchFacility,
    isFetching
  } = useSearchFacilitiesQuery({ ...appliedFilters, isActive: activeFilter });
  // Save Facility
  const [saveFacility, saveFacilityMutation] = useAddFacilityMutation();
  // Update Facility
  const [updateFacility, updateFacilityMutation] = useUpdateFacilityMutation();
  // Remove Facility
  const [removeFacility] = useDeleteFacilityMutation();
  // To check if we are in edit mode
  const [isEditing, setIsEditing] = useState<boolean>(false);
  // Pagination values
  const pageIndex = listRequest.pageNumber - 1;
  const rowsPerPage = listRequest.pageSize;
  const totalCount = facilityListResponse?.length ?? 0;
  const DayOfWeek = useEnumOptions('DayOfWeek');
  const facilityTypeOptions = useEnumOptions('FacilityType');

  // Effects
  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (saveFacilityMutation.data) {
      setListRequest({ ...listRequest, timestamp: new Date().getTime() });
    }
  }, [saveFacilityMutation.data]);

  // Changing the status filter starts again from the first page
  useEffect(() => {
    setListRequest(prev => ({ ...prev, pageNumber: 1 }));
  }, [statusFilter]);



  // Page header setup
useEffect(() => {
  dispatch(setPageCode('Facilities'));
  dispatch(setDivContent('Facilities'));

  return () => {
    dispatch(setPageCode(''));
    dispatch(setDivContent(''));
  };
}, [dispatch]);

  // Handle click on Add New Button
  const handleNew = () => {
    setCreateFacility({ ...newCreateFacility });
    setDepartments([]);
    setIsEditing(false);
    setPopupOpen(true);
  };
  //icons column (Edit, Active/Deactivate)
  const iconsForActions = (rowData: Facility) => (
    <div className="container-of-icons">
      <MdModeEdit
        title="Edit"
        size={24}
        fill="var(--primary-gray)"
        onClick={() => {
          setFacility({ ...rowData });
          setIsEditing(true);
          setPopupOpen(true);
        }}
        className="icons-style"
      />
      {rowData?.isActive ? (
        <MdDelete
          title="Deactivate"
          size={24}
          fill="var(--primary-pink)"
          onClick={() => {
            setFacility(rowData);
            setOpenConfirmDeleteModel(true);
          }}
          className="icons-style"
        />
      ) : (
        // back to this function when update the filter(status) in back end
        <FaUndo
          className="icons-style"
          title="Activate"
          size={21}
          fill="var(--primary-gray)"
          onClick={() => {
            setFacility(rowData);
            handleActive(rowData);
          }}
        />
      )}
    </div>
  );


  const validateFacility = () => {
    const missingFields = [];

    if (!facility?.name?.trim()) missingFields.push('Name');
    if (!facility?.type) missingFields.push('Facility Type');
    if (!facility?.defaultCurrency) missingFields.push('Default Currency');

    if (missingFields.length) {
      return `${missingFields.join(', ')} ${missingFields.length > 1 ? 'are' : 'is'} required`;
    }

    return null;
  };

  const buildWorkingDaysPayload = (workingDays: Facility['workingDays']) => {
    if (!DayOfWeek || DayOfWeek.length === 0) return workingDays ?? [];

    const map: Record<string, boolean> = {};
    DayOfWeek.forEach(day => {
      map[day.value] = false;
    });

    (workingDays ?? []).forEach(day => {
      if (day?.dayOfWeek) {
        map[day.dayOfWeek] = day.isWorking !== false;
      }
    });

    return DayOfWeek.map(day => ({
      dayOfWeek: day.value,
      isWorking: !!map[day.value],
    }));
  };

  // Extract readable backend message when available.
  const extractErrorMessage = (response) => {
    try {
      const msg = response?.data?.message;
      if (typeof msg === 'string') return msg.replace(/^error\./i, '');
      return '';
    } catch {
      return '';
    }
  };
  // Handle click on Save Facility button
const handleSave = async () => {
  setLoad(true);

  const missingFields = [];

  if (!createFacility.name?.trim()) missingFields.push('Facility Name');
  if (!createFacility.type) missingFields.push('Facility Type');
  if (!createFacility.defaultCurrency) missingFields.push('Default Currency');
  if (!createFacility.code) missingFields.push('Code');

  if (missingFields.length) {
    dispatch(
      notify({
        msg: `• ${missingFields.join(', ')} ${
          missingFields.length > 1 ? 'are' : 'is'
        } required`,
        sev: 'error'
      })
    );

    setLoad(false);
    return;
  }

  try {
    const workingDaysPayload = buildWorkingDaysPayload(createFacility.workingDays);
    await saveFacility({ ...createFacility, workingDays: workingDaysPayload }).unwrap();
    setPopupOpen(false);
    dispatch(
      notify({
        msg: 'The Facility has been saved successfully',
        sev: 'success'
      })
    ); 
      setTranslationFields([
                  {
                    fieldName: 'name',
                    value: createFacility.name
                  }
                ]);
   setShowTranslationModal(true)
    refetchFacility();
  } catch(error) {
    const errorMsg = extractErrorMessage(error) || 'Failed to save this Facility';
    dispatch(notify({ msg: errorMsg, sev: 'warning' }));
  }

  setLoad(false);
};

  // Handle click on Update Facility button
  const handleUpdate = async () => {
    setLoad(true);

    const missingFields = [];

    if (!facility.name?.trim()) missingFields.push('Facility Name');
    if (!facility.type) missingFields.push('Facility Type');
    if (!facility.defaultCurrency) missingFields.push('Default Currency');
    if (!facility.code) missingFields.push('Code');

    if (missingFields.length) {
      dispatch(
        notify({
          msg: `• ${missingFields.join(', ')} ${
            missingFields.length > 1 ? 'are' : 'is'
          } required`,
          sev: 'error'
        })
      );

      setLoad(false);
      return;
    }

  try {
    const workingDaysPayload = buildWorkingDaysPayload(facility.workingDays);
    const updated = await updateFacility({ ...facility, workingDays: workingDaysPayload }).unwrap();
    if (
      updated?.id != null &&
      tenant?.selectedFacility &&
      String(tenant.selectedFacility.id) === String(updated.id)
    ) {
      dispatch(
        setTenant({
          ...tenant,
          selectedFacility: { ...tenant.selectedFacility, ...updated }
        })
      );
    }
      setPopupOpen(false);
    dispatch(
      notify({
        msg: 'Facility has been updated successfully',
        sev: 'success'
        })
      );
        setTranslationFields([
                  {
                    fieldName: 'name',
                    value: facility.name
                  }
                ]);
      setShowTranslationModal(true)
      refetchFacility();
    } catch(error) {
     const errorMsg = extractErrorMessage(error) || 'Failed to updateu this Facility';
    dispatch(notify({ msg: errorMsg, sev: 'warning' }));
    }

    setLoad(false);
  };

  // Handle remove Facility
  const handleRemove = async () => {
    setPopupOpen(false);
    setLoad(true);
    await updateFacility({ ...facility, isActive: false })
      .unwrap()
      .then(() => {
        refetchFacility();
        dispatch(notify({ msg: 'The Facility was deactivated successfully', sev: 'success' }));
      })
      .catch(() => {
        dispatch(notify({ msg: 'Failed to deactivate this Facility', sev: 'error' }));
      });
    setLoad(false);
    setOpenConfirmDeleteModel(false);
  };
  // back to this function when update the filter in back end
  // Handle Activation Facility
  const handleActive = async (rowData: Facility) => {
    setLoad(true);
    await updateFacility({ ...rowData, isActive: true })
      .unwrap()
      .then(() => {
        refetchFacility();
        dispatch(notify({ msg: 'The Facility was activated successfully', sev: 'success' }));
      })
      .catch(() => {
        dispatch(notify({ msg: 'Failed to activate this Facility', sev: 'error' }));
      });
    setLoad(false);
  };
  // Handle page change in navigation
  const handlePageChange = (_: unknown, newPage: number) => {
    setListRequest({ ...listRequest, pageNumber: newPage + 1 });
  };
  // Handle change rows per page in navigation
  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setListRequest({
      ...listRequest,
      pageSize: parseInt(event.target.value, 10),
      pageNumber: 1
    });
  };
  // ClassName for selected row
  const isSelected = rowData => {
    if (rowData && facility && rowData.id === facility.id) {
      return 'selected-row';
    } else return '';
  };
  // Applying one header filter also applies whatever is typed in the others
  const applyHeaderFilter = (field: HeaderFilterField, value: string) => {
    const next = { ...headerFilters, [field]: value };
    setHeaderFilters(next);
    setAppliedFilters(next);
    setListRequest(prev => ({ ...prev, pageNumber: 1 }));
  };

  const headerSearch = (field: HeaderFilterField, placeholder?: string) => ({
    searchable: true,
    searchPlaceholder: placeholder,
    searchValue: headerFilters[field],
    onSearchChange: (value: string) => setHeaderFilters(prev => ({ ...prev, [field]: value })),
    onSearchSubmit: (value?: string) => applyHeaderFilter(field, value ?? headerFilters[field])
  });

  //Table columns
  const tableColumns = [
    {
      key: 'code',
      title: <Translate>Code</Translate>,
      width: 120,
      ...headerSearch('code'),
      dataKey: 'code'
    },
    {
      key: 'name',
      title: <Translate>Facility Name</Translate>,
      width: 220,
      ...headerSearch('name'),
      dataKey: 'name'
    },
    {
      key: 'type',
      title: <Translate>Facility Type</Translate>,
      width: 180,
      ...headerSearch('type'),
      searchType: 'select' as const,
      searchOptions: [{ label: 'All', value: '' }, ...(facilityTypeOptions ?? [])],
      render: rowData => <p>{formatEnumString(rowData?.type)}</p>
    },
    {
      key: 'emailAddress',
      title: <Translate>Email Address</Translate>,
      width: 220,
      ...headerSearch('emailAddress'),
      dataKey: 'emailAddress'
    },
    {
      key: 'defaultLabDepartmentName',
      title: <Translate>Default Lab Department</Translate>,
      flexGrow: 3,
      dataKey: 'defaultLabDepartmentName'
    },
    {
      key: 'defaultRadDepartmentName',
      title: <Translate>Default Radiology Department</Translate>,
      flexGrow: 3,
      dataKey: 'defaultRadDepartmentName'
    },
    {
      key: 'defaultTeleConsultationDepartmentName',
      title: <Translate>Default Teleconsultation Department</Translate>,
      flexGrow: 3,
      dataKey: 'defaultTeleConsultationDepartmentName'
    },
    {
      key: 'isActive',
      title: <Translate>Status</Translate>,
      width: 120,
      searchable: true,
      searchType: 'select' as const,
      searchOptions: [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
        { label: 'All', value: 'all' }
      ],
      searchValue: statusFilter,
      onSearchChange: (value: string) => setStatusFilter(value as 'active' | 'inactive' | 'all'),
      render: rowData => {
        return <p>{rowData?.isActive ? 'Active' : 'Inactive'}</p>;
      }
    },
    {
      key: 'actions',
      title: <Translate></Translate>,
      flexGrow: 3,
      render: rowData => iconsForActions(rowData)
    }
  ];

          // Direction handling for RTL/LTR
    const direction = localStorage.getItem('direction') || 'LTR';
    const isRTL = direction === 'RTL';

    const dir = isRTL ? 'rtl' : 'ltr';



  return (
    <div dir={dir}>
      <div>
        <Panel>
          <MyTable
            height={450}
            data={facilityListResponse ?? []}
            loading={isFetching || load}
            columns={tableColumns}
            rowClassName={isSelected}
            onRowClick={rowData => {
              setFacility(rowData);
              setDepartments(Array.isArray(rowData.department) ? rowData.department : []);
            }}
            sortColumn={listRequest.sortBy}
            sortType={listRequest.sortType}
            onSortChange={(sortBy, sortType) => {
              if (sortBy) setListRequest({ ...listRequest, sortBy, sortType });
            }}
            page={pageIndex}
            rowsPerPage={rowsPerPage}
            totalCount={totalCount}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleRowsPerPageChange}
            tableButtons={
              <div className="container-of-add-new-button">
                <MyButton
                  prefixIcon={() => <AddOutlineIcon />}
                  color="var(--deep-blue)"
                  width="109px"
                  height="32px"
                  onClick={handleNew}
                >
                  Add New
                </MyButton>
              </div>
            }
            dontTranslateData 
          />
          <AddEditFacility
            open={popupOpen}
            setOpen={setPopupOpen}
            facility={isEditing ? facility : createFacility}
            setFacility={isEditing ? setFacility : setCreateFacility}
            handleSave={isEditing ? handleUpdate : handleSave}
            width={width}
          />
          <DeletionConfirmationModal
            open={openConfirmDeleteModel}
            setOpen={setOpenConfirmDeleteModel}
            itemToDelete="Facility"
            actionButtonFunction={handleRemove}
          />
          <TranslationModal
                  open={showTranslationModal}
                  setOpen={setShowTranslationModal}
                  fields={translationFields}
                />
        </Panel>
      </div>

      {/* Facility-related tabs (similar behavior to Users tabs) */}
      {facility?.id && (
        <Box mt={3}>
          <MyTab
          lazy
            data={[
              {
                title: 'Departments',
                content: <DepartmentsTab facility={facility} width={width} />,
                disabled: !facility?.id
              },
              {
                title: 'Roles',
                content: <RolesTab facility={facility} />,
                disabled: !facility?.id
              },
              {
                title: 'Users',
                content: <UsersTab facility={facility} />,
                disabled: !facility?.id
              },
              {
                title: 'Configuration',
                content: <ConfigurationTab facility={facility} setFacility={setFacility} updateFacility={updateFacility} />,
                disabled: !facility?.id
              }
            ]}
          />
        </Box>
      )}
    </div>
  );
};

export default Facilities;
