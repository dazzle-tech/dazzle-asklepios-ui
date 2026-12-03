// ProgressNotesSimple.tsx
import React, { useMemo, useState } from 'react';
import PlusIcon from '@rsuite/icons/Plus';
import MyButton from '@/components/MyButton/MyButton';
import MyTable from '@/components/MyTable';
import AddProgressNotes from '../../encounter-component/progress-notes/AddProgressNotes';
import { useFindByEncounterNotCancelledQuery } from '@/services/patients/progressNoteService';
import { newProgressNote } from '@/types/model-types-constructor-new';
import { ProgressNote as ProgressNoteModel } from '@/types/model-types-new';
import { formatDateWithoutSeconds } from '@/utils';

const NURSE_ROLE_KEY = '157153858530600';
const PHYSICIAN_ROLE_KEY = '157153854130600';
interface ProgressNoteProps {
  patient: any;
  encounter: any;
}

const ProgressNote: React.FC<ProgressNoteProps> = ({ patient, encounter }) => {



  const [openAddModal, setOpenAddModal] = useState(false);
  const [progressNotes, setProgressNotes] = useState<ProgressNoteModel>({ ...newProgressNote });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const encounterId = encounter?.id;

  const { data: progressNotesResponse, refetch, isFetching } = useFindByEncounterNotCancelledQuery(
    { encounterId: Number(encounterId), page, size: rowsPerPage },
    { skip: !encounterId }
  );
  // Selected row highlight
  const isSelected = (rowData: any) =>
    rowData && progressNotes && progressNotes.id === rowData.id ? 'selected-row' : '';

  const handleAddNewProgressNotes = () => {
    setProgressNotes({
      ...newProgressNote,
      patientId: patient?.id,
      encounterId: encounter?.id
    });
    setOpenAddModal(true);
  };

  // Table columns
  const columns = useMemo(
    () => [
      {
        key: 'progressNotes',
        title: 'Progress Notes',
        dataKey: 'progressNotes',
        render: (rowData: any) => <div className="progress-notes-text">{rowData?.noteText}</div>
      },
      {
        key: 'jobRoleLkey',
        title: 'JOB ROLE',
        dataKey: 'jobRoleLkey',
        render: (rowData: any) =>
          rowData?.jobRoleLvalue ? rowData.jobRoleLvalue.lovDisplayVale : rowData.jobRoleLkey
      },
      {
        key: 'createdAt',
        title: 'CREATED AT/BY',
        render: (row: any) =>
          row?.createdDate ? (
            <>
              {row?.createdBy}
              <br />
              <span className="date-table-style">{formatDateWithoutSeconds(row.createdDate)}</span>
            </>
          ) : (
            ' '
          )
      }
    ],
    []
  );

  const totalCount = progressNotesResponse?.totalCount ?? 0;


        // Direction handling for RTL/LTR
    const direction = localStorage.getItem('direction') || 'LTR';
    const isRTL = direction === 'RTL';

    const dir = isRTL ? 'rtl' : 'ltr';
  return (
    <div dir={dir}>
      <AddProgressNotes
        open={openAddModal}
        setOpen={setOpenAddModal}
        progressNote={progressNotes}
        patient={patient}
        encounter={encounter}
        refetch={refetch}
        edit={false}
      />

      <div className="bt-div">
        <div className="bt-right">
          <MyButton onClick={handleAddNewProgressNotes} prefixIcon={() => <PlusIcon />}>
            Add
          </MyButton>
        </div>
      </div>

      <MyTable
        data={progressNotesResponse?.data ?? []}
        columns={columns}
        height={600}
        loading={isFetching}
        onRowClick={rowData => setProgressNotes({ ...rowData })}
        rowClassName={isSelected}
        page={page}
        rowsPerPage={rowsPerPage}
        totalCount={totalCount}
        onPageChange={(_event, newPage) => setPage(newPage)}
        onRowsPerPageChange={event => {
          setRowsPerPage(parseInt(event.target.value, 10));
          setPage(0);
        }}
      />
    </div>
  );
};

export default ProgressNote;
