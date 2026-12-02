import React from 'react';
import { DateRangePicker, Form } from 'rsuite';

import MyInput from '@/components/MyInput';
import MyLabel from '@/components/MyLabel';
import AdvancedSearchFilters from '@/components/AdvancedSearchFilters';

import { useGetWaseelClaimStatusesQuery } from '@/services/waseel-integration/claimService';

import {
  CLAIM_STATUS_OPTIONS,
  filterOptions,
  type ExtraFilterKey,
  type Filters
} from './types';
import type { PayorOption } from './utils';

type ClaimFiltersProps = {
  filtersKey: number;
  payorOptions: PayorOption[];
  payorsLoading?: boolean;
  filters: Filters;
  selectedFilter: ExtraFilterKey | null;
  onFiltersChange: React.Dispatch<React.SetStateAction<Filters>>;
  onSelectedFilterChange: (value: ExtraFilterKey | null) => void;
  onSearch: () => void;
  onReset: () => void;
};

const ClaimFilters: React.FC<ClaimFiltersProps> = ({
  filtersKey,
  payorOptions,
  payorsLoading,
  filters,
  selectedFilter,
  onFiltersChange,
  onSelectedFilterChange,
  onSearch,
  onReset
}) => {
  const selectedFilterConfig = filterOptions.find(item => item.value === selectedFilter);
  const { data: waseelStatusOptions } = useGetWaseelClaimStatusesQuery();

  return (
    <Form fluid className="claims-filters-form" key={filtersKey}>
      <div className="claims-filters-row">
        <MyInput
          fieldLabel="Payor"
          fieldName="payerNphiesId"
          fieldType="select"
          selectData={payorOptions}
          selectDataLabel="label"
          selectDataValue="nphiesId"
          record={filters}
          setRecord={onFiltersChange}
          loading={payorsLoading}
          required
          cleanable
          width="200px"
        />

        <Form.Group className="my-input-container light">
          <Form.ControlLabel>
            <MyLabel label="Encounter Date (From - To)" color="var(--black)" />
          </Form.ControlLabel>
          <DateRangePicker
            value={filters.encounterDateRange}
            onChange={value =>
              onFiltersChange(current => ({ ...current, encounterDateRange: value ?? null }))
            }
            placement="bottomStart"
            cleanable
            style={{ width: '220px' }}
            container={() => document.body}
          />
        </Form.Group>

        <MyInput
          fieldLabel="HIS Claim Status"
          fieldName="status"
          fieldType="select"
          selectData={CLAIM_STATUS_OPTIONS}
          selectDataLabel="label"
          selectDataValue="value"
          searchable={false}
          cleanable
          record={filters}
          setRecord={onFiltersChange}
          width="140px"
        />

        <MyInput
          fieldLabel="Insurance Status"
          fieldName="waseelStatus"
          fieldType="select"
          selectData={waseelStatusOptions ?? []}
          selectDataLabel="label"
          selectDataValue="value"
          searchable={false}
          cleanable
          record={filters}
          setRecord={onFiltersChange}
          width="140px"
        />

        <MyInput
          fieldLabel="Encounter Number"
          fieldName="encounterNumber"
          fieldType="text"
          record={filters}
          setRecord={onFiltersChange}
          width="150px"
        />

        <MyInput
          fieldLabel="Patient MRN"
          fieldName="medicalRecordNumber"
          fieldType="text"
          record={filters}
          setRecord={onFiltersChange}
          width="150px"
        />

        <MyInput
          fieldLabel="Filter By"
          fieldName="selectedFilter"
          fieldType="select"
          selectData={filterOptions}
          selectDataLabel="label"
          selectDataValue="value"
          searchable={false}
          record={{ selectedFilter }}
          setRecord={(value: { selectedFilter: ExtraFilterKey | null }) =>
            onSelectedFilterChange(value.selectedFilter)
          }
          width="160px"
        />

        {selectedFilterConfig?.type === 'text' && (
          <MyInput
            fieldName={selectedFilterConfig.value}
            fieldLabel={selectedFilterConfig.label}
            fieldType="text"
            record={filters}
            setRecord={onFiltersChange}
            width="170px"
          />
        )}

        {selectedFilterConfig?.type === 'select' && (
          <MyInput
            fieldName={selectedFilterConfig.value}
            fieldLabel={selectedFilterConfig.label}
            fieldType="select"
            record={filters}
            setRecord={onFiltersChange}
            selectData={selectedFilterConfig.data ?? []}
            selectDataLabel="label"
            selectDataValue="value"
            searchable
            cleanable
            width="170px"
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

export default ClaimFilters;
