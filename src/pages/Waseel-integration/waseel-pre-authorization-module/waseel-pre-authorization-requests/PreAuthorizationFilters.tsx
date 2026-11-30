import React from 'react';
import { Form } from 'rsuite';

import MyInput from '@/components/MyInput';
import AdvancedSearchFilters from '@/components/AdvancedSearchFilters';
import { useEnumOptions } from '@/services/enumsApi';

import { filterOptions, STATUS_FILTER, type FilterOption, type Filters } from './types';

type PreAuthorizationFiltersProps = {
  filtersKey: number;
  filters: Filters;
  selectedFilter: string | null;
  onFiltersChange: React.Dispatch<React.SetStateAction<Filters>>;
  onSelectedFilterChange: (value: string | null) => void;
  onSearch: () => void;
  onReset: () => void;
};

const PreAuthorizationFilters: React.FC<PreAuthorizationFiltersProps> = ({
  filtersKey,
  filters,
  selectedFilter,
  onFiltersChange,
  onSelectedFilterChange,
  onSearch,
  onReset
}) => {
  const selectedFilterConfig = filterOptions.find(item => item.value === selectedFilter);
  const requestStatuses = useEnumOptions('PreAuthorizationRequestStatus');
  const selectData =
    selectedFilter === STATUS_FILTER ? requestStatuses : (selectedFilterConfig as FilterOption | undefined)?.data ?? [];

  return (
    <Form fluid className="pre-auth-filters-form" key={filtersKey}>
      <div className="dynamic-filters-container">
        <MyInput
          fieldLabel="Filter By"
          fieldName="selectedFilter"
          fieldType="select"
          selectData={filterOptions}
          selectDataLabel="label"
          selectDataValue="value"
          searchable={false}
          record={{ selectedFilter }}
          setRecord={(value: { selectedFilter: string | null }) =>
            onSelectedFilterChange(value.selectedFilter)
          }
          width="250px"
        />

        {selectedFilterConfig?.type === 'text' && (
          <MyInput
            fieldName={selectedFilter as keyof Filters}
            fieldLabel={selectedFilterConfig.label}
            fieldType="text"
            record={filters}
            setRecord={onFiltersChange}
            width="250px"
          />
        )}

        {selectedFilterConfig?.type === 'date' && (
          <MyInput
            fieldName={selectedFilter as keyof Filters}
            fieldLabel={selectedFilterConfig.label}
            fieldType="date"
            record={filters}
            setRecord={onFiltersChange}
            width="250px"
          />
        )}

        {selectedFilterConfig?.type === 'select' && (
          <MyInput
            fieldName={selectedFilter as keyof Filters}
            fieldLabel={selectedFilterConfig.label}
            fieldType="select"
            record={filters}
            setRecord={onFiltersChange}
            selectData={selectData}
            selectDataLabel="label"
            selectDataValue="value"
            searchable
            cleanable
            width="250px"
          />
        )}

        <AdvancedSearchFilters
          showAdvancedButton={false}
          searchOnClick={onSearch}
          clearOnClick={onReset}
        />
      </div>
    </Form>
  );
};

export default PreAuthorizationFilters;
