
import React, { useEffect, useMemo, useState } from 'react';
import { Form } from 'rsuite';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTrash } from '@fortawesome/free-solid-svg-icons';

import MyInput from '@/components/MyInput';
import MyButton from '@/components/MyButton/MyButton';
import MyTable from '@/components/MyTable';
import Translate from '@/components/Translate';
import Icd10DiagnosisSearch from '@/components/Icd10DiagnosisSearch/Icd10DiagnosisSearch';
import DeletionConfirmationModal from '@/components/DeletionConfirmationModal';
import UserDateCell from '@/components/UserDateCell';
import CopiedAuditCell from './CopiedAuditCell';

import { useAppDispatch } from '@/hooks';
import { notify } from '@/utils/uiReducerActions';

import { useEnumOptions } from '@/services/enumsApi';
import { useLazyGetIcdDiagnosesByIdsQuery } from '@/services/setup/icdTreeService';
import {
    useGetClaimEncounterDiagnosesQuery,
    useCreateClaimEncounterDiagnosisMutation,
    useUpdateClaimEncounterDiagnosisMutation,
    useDeleteClaimEncounterDiagnosisMutation,
} from '@/services/billing/claimEncounterDiagnosisService';
import { useGetOnsetDateRequiredQuery } from '@/services/medicalsheetsEncounter/clinicalVisit/patientDiagnosisService';

import { formatEnumString } from '@/utils';
import dayjs from 'dayjs';
import DiagnosisOnsetInput, {
    onsetDurationValue
} from '@/pages/encounter/medical-notes-and-assessments/patient-diagnosis/DiagnosisOnsetInput';
import { ClaimEncounterDiagnosis } from '@/types/model-types-new';

type ClaimEncounterDiagnosesProps = {
    encounter: any;
    disabled?: boolean;
    onDiagnosisSaved?: () => void;
};

type DiagnosisForm = {
    diagnosisId: number | null;
    type: string | null;
    suspected: boolean;
    major: boolean;
    onsetDuration: number | string | null;
    onsetDurationUnit: string | null;
};

const ClaimEncounterDiagnoses: React.FC<ClaimEncounterDiagnosesProps> = ({
    encounter,
    disabled = false,
    onDiagnosisSaved
}) => {
    const dispatch = useAppDispatch();

    const encounterId = encounter?.id ? Number(encounter.id) : null;

    const diagnosisTypeOptions = useEnumOptions('DiagnosisType');

    // Insurance visits: the primary diagnosis records when the patient's complaint started (the claim onset)
    const { data: onsetDateRequired = false } = useGetOnsetDateRequiredQuery(
        { encounterId: encounterId as number },
        { skip: !encounterId }
    );

    const {
        data: encounterDiagnoses = [],
        isFetching,
        refetch
    } = useGetClaimEncounterDiagnosesQuery(
        { encounterId: encounterId as number },
        {
            skip: !encounterId,
            refetchOnMountOrArgChange: true
        }
    );

    const [
        createClaimEncounterDiagnosis,
        { isLoading: isCreating }
    ] = useCreateClaimEncounterDiagnosisMutation();

    const [
        updateClaimEncounterDiagnosis,
        { isLoading: isUpdating }
    ] = useUpdateClaimEncounterDiagnosisMutation();

    const [
        deleteClaimEncounterDiagnosis,
        { isLoading: isDeleting }
    ] = useDeleteClaimEncounterDiagnosisMutation();

    const isSaving = isCreating || isUpdating || isDeleting;

    const [diagnoses, setDiagnoses] = useState<ClaimEncounterDiagnosis[]>([]);

    const [diagnosis, setDiagnosis] = useState<DiagnosisForm>({
        diagnosisId: null,
        type: null,
        suspected: false,
        major: false,
        onsetDuration: null,
        onsetDurationUnit: null
    });

    const [editingDiagnosisId, setEditingDiagnosisId] = useState<number | null>(
        null
    );

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    const [selectedDiagnosisToDelete, setSelectedDiagnosisToDelete] =
        useState<ClaimEncounterDiagnosis | null>(null);

    const [fetchIcdByIds] = useLazyGetIcdDiagnosesByIdsQuery();

    const [icdMap, setIcdMap] = useState<Record<number, any>>({});

    useEffect(() => {
        setDiagnoses(encounterDiagnoses);
    }, [encounterDiagnoses]);

    const diagnosisIds = useMemo(() => {
        return Array.from(
            new Set(
                diagnoses
                    .map(item => Number(item.diagnosisId))
                    .filter(id => Number.isFinite(id) && id > 0)
            )
        );
    }, [diagnoses]);

    useEffect(() => {
        let cancelled = false;

        const loadIcd = async () => {
            const missing = diagnosisIds.filter(id => !icdMap[id]);

            if (!missing.length) return;

            try {
                const response = await fetchIcdByIds({
                    ids: missing,
                    timestamp: Date.now()
                }).unwrap();

                if (cancelled) return;

                setIcdMap(previous => {
                    const next = { ...previous };

                    for (const item of response ?? []) {
                        const id = Number((item as any)?.id);

                        if (Number.isFinite(id) && id > 0) {
                            next[id] = item;
                        }
                    }

                    return next;
                });
            } catch {
                // Ignore ICD lookup errors.
            }
        };

        loadIcd();

        return () => {
            cancelled = true;
        };
    }, [diagnosisIds, fetchIcdByIds, icdMap]);

    const clearForm = () => {
        setDiagnosis({
            diagnosisId: null,
            type: null,
            suspected: false,
            major: false,
            onsetDuration: null,
            onsetDurationUnit: null
        });

        setEditingDiagnosisId(null);
    };

    const showError = (error: any, defaultMessage: string) => {
        const data = error?.data ?? {};

        dispatch(
            notify({
                msg:
                    data?.detail ||
                    data?.message ||
                    data?.title ||
                    defaultMessage,
                sev: 'error'
            })
        );
    };

    const handleAddOrUpdate = async () => {
        if (!encounterId) return;

        if (!diagnosis.diagnosisId) {
            dispatch(
                notify({
                    msg: 'Diagnosis is required.',
                    sev: 'warning'
                })
            );
            return;
        }

        if (!diagnosis.type) {
            dispatch(
                notify({
                    msg: 'Type is required.',
                    sev: 'warning'
                })
            );
            return;
        }

        if (
            onsetDateRequired &&
            diagnosis.type === 'PRIMARY' &&
            (onsetDurationValue(diagnosis.onsetDuration) === null || !diagnosis.onsetDurationUnit)
        ) {
            dispatch(
                notify({
                    msg: 'Onset is required.',
                    sev: 'warning'
                })
            );
            return;
        }

        const payload = {
            diagnosisId: diagnosis.diagnosisId,
            type: diagnosis.type,
            suspected: diagnosis.suspected,
            major: diagnosis.major,
            onsetDuration: onsetDurationValue(diagnosis.onsetDuration),
            onsetDurationUnit: diagnosis.onsetDurationUnit
        };

        try {
            if (editingDiagnosisId !== null) {
                await updateClaimEncounterDiagnosis({
                    id: editingDiagnosisId,
                    ...payload
                }).unwrap();

                dispatch(
                    notify({
                        msg: 'Diagnosis updated successfully',
                        sev: 'success'
                    })
                );
            } else {
                await createClaimEncounterDiagnosis({
                    encounterId,
                    ...payload
                }).unwrap();

                dispatch(
                    notify({
                        msg: 'Diagnosis added successfully',
                        sev: 'success'
                    })
                );
            }

            clearForm();
            await refetch();
            onDiagnosisSaved?.();
        } catch (error: any) {
            showError(error, 'Failed to save diagnosis');
        }
    };

    const handleEdit = (row: ClaimEncounterDiagnosis) => {
        setEditingDiagnosisId(row.id);

        setDiagnosis({
            diagnosisId: row.diagnosisId,
            type: row.type,
            suspected: row.suspected,
            major: row.major,
            onsetDuration: row.onsetDuration ?? null,
            onsetDurationUnit: row.onsetDurationUnit ?? null
        });
    };

    const handleOpenDeleteModal = (row: ClaimEncounterDiagnosis) => {
        setSelectedDiagnosisToDelete(row);
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (selectedDiagnosisToDelete?.id == null) return;

        try {
            await deleteClaimEncounterDiagnosis(
                selectedDiagnosisToDelete.id
            ).unwrap();

            if (editingDiagnosisId === selectedDiagnosisToDelete.id) {
                clearForm();
            }

            setDeleteModalOpen(false);
            setSelectedDiagnosisToDelete(null);

            dispatch(
                notify({
                    msg: 'Diagnosis deleted successfully',
                    sev: 'success'
                })
            );

            await refetch();
            onDiagnosisSaved?.();
        } catch (error: any) {
            showError(error, 'Failed to delete diagnosis');
        }
    };

    const tableColumns = useMemo(
        () => [
            {
                key: 'diagnosisId',
                title: <Translate>Code</Translate>,
                flexGrow: 2,
                render: (row: ClaimEncounterDiagnosis) => {
                    const id = Number(row?.diagnosisId);
                    const icd = id ? icdMap[id] : null;

                    return icd?.icdCode ?? '';
                }
            },
            {
                key: 'diagnosisDesc',
                title: <Translate>Description</Translate>,
                flexGrow: 6,
                render: (row: ClaimEncounterDiagnosis) => {
                    const id = Number(row?.diagnosisId);
                    const icd = id ? icdMap[id] : null;

                    return (
                        icd?.icdShortDescription ||
                        icd?.icdFullDescription ||
                        ''
                    );
                }
            },
            {
                key: 'type',
                title: <Translate>Type</Translate>,
                flexGrow: 2,
                render: (row: ClaimEncounterDiagnosis) =>
                    formatEnumString(row?.type ?? '')
            },
            {
                key: 'onsetDate',
                title: <Translate>Onset</Translate>,
                flexGrow: 2,
                render: (row: ClaimEncounterDiagnosis) =>
                    row?.onsetDate ? (
                        <>
                            {row.onsetDuration ?? ''} {formatEnumString(row.onsetDurationUnit ?? '')}
                            <br />
                            {dayjs(row.onsetDate).format('DD-MM-YYYY')}
                        </>
                    ) : (
                        ''
                    )
            },
            {
                key: 'suspected',
                title: <Translate>Suspected</Translate>,
                flexGrow: 2,
                render: (row: ClaimEncounterDiagnosis) =>
                    row?.suspected ? 'Yes' : 'No'
            },
            {
                key: 'major',
                title: <Translate>Chronic</Translate>,
                flexGrow: 2,
                render: (row: ClaimEncounterDiagnosis) =>
                    row?.major ? 'Yes' : 'No'
            },
            {
                key: 'originalCreatedDate',
                title: <Translate>ORIGINAL CREATED BY / AT</Translate>,
                render: (row: ClaimEncounterDiagnosis) => (
                    <UserDateCell
                        login={row?.originalCreatedBy}
                        date={row?.originalCreatedDate}
                    />
                )
            },
            {
                key: 'createdDate',
                title: <Translate>COPIED BY / AT</Translate>,
                render: (row: ClaimEncounterDiagnosis) => (
                    <CopiedAuditCell row={row} />
                )
            },
            {
                key: 'lastModifiedDate',
                title: <Translate>COPY UPDATED BY / AT</Translate>,
                render: (row: ClaimEncounterDiagnosis) => (
                    <UserDateCell
                        login={row?.lastModifiedBy}
                        date={row?.lastModifiedDate}
                    />
                )
            },
            {
                key: 'actions',
                title: <Translate>Actions</Translate>,
                flexGrow: 2,
                render: (row: ClaimEncounterDiagnosis) => (
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <MyButton
                            appearance="link"
                            onClick={() => handleEdit(row)}
                            disabled={disabled || isSaving}
                        >
                            Edit
                        </MyButton>

                        <button
                            type="button"
                            onClick={() => handleOpenDeleteModal(row)}
                            disabled={disabled || isSaving}
                            style={{
                                border: 'none',
                                background: 'transparent',
                                cursor:
                                    disabled || isSaving
                                        ? 'not-allowed'
                                        : 'pointer'
                            }}
                        >
                            <FontAwesomeIcon icon={faTrash} />
                        </button>
                    </div>
                )
            }
        ],
        [icdMap, disabled, isSaving]
    );

    return (
        <div style={{ width: '100%' }}>
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
                    gap: '16px',
                    width: '100%',
                    minWidth: 0
                }}
            >
                <div>
                    <Form fluid>
                        <Icd10DiagnosisSearch
                            diagnosisId={diagnosis.diagnosisId}
                            setDiagnosisId={(id: number | null) =>
                                setDiagnosis(previous => ({
                                    ...previous,
                                    diagnosisId: id
                                }))
                            }
                            label=""
                            disabled={disabled || isSaving}
                        />

                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '16px',
                                marginTop: '12px'
                            }}
                        >
                            <MyInput
                                width="15vw"
                                required
                                fieldType="select"
                                selectData={diagnosisTypeOptions ?? []}
                                selectDataLabel="label"
                                selectDataValue="value"
                                fieldName="type"
                                record={diagnosis}
                                setRecord={setDiagnosis}
                                fieldLabel="Type"
                                disabled={disabled || isSaving}
                            />


                            <MyInput
                                width="100%"
                                fieldLabel="Suspected"
                                fieldType="checkbox"
                                fieldName="suspected"
                                record={diagnosis}
                                setRecord={setDiagnosis}
                                disabled={disabled || isSaving}
                            />

                            <MyInput
                                width="100%"
                                fieldLabel="Chronic"
                                fieldType="checkbox"
                                fieldName="major"
                                record={diagnosis}
                                setRecord={setDiagnosis}
                                disabled={disabled || isSaving}
                            />
                        </div>

                        {onsetDateRequired && (
                            <div style={{ marginTop: '12px' }}>
                                <DiagnosisOnsetInput
                                    encounterId={encounterId}
                                    record={diagnosis}
                                    setRecord={setDiagnosis}
                                    required={diagnosis.type === 'PRIMARY'}
                                    disabled={disabled || isSaving}
                                />
                            </div>
                        )}

                        <div
                            style={{
                                display: 'flex',
                                gap: '8px',
                                marginTop: '12px'
                            }}
                        >
                            <MyButton
                                onClick={handleAddOrUpdate}
                                disabled={disabled || isSaving || isFetching}
                            >
                                {isSaving
                                    ? 'Saving...'
                                    : editingDiagnosisId !== null
                                      ? 'Update'
                                      : 'Add'}
                            </MyButton>

                            <MyButton
                                onClick={clearForm}
                                disabled={disabled || isSaving}
                            >
                                Clear
                            </MyButton>
                        </div>
                    </Form>
                </div>

                <div>
                    <MyTable
                        data={diagnoses}
                        totalCount={diagnoses.length}
                        loading={isFetching || isSaving}
                        columns={tableColumns}
                    />
                </div>
            </div>

            <DeletionConfirmationModal
                open={deleteModalOpen}
                setOpen={setDeleteModalOpen}
                itemToDelete="diagnosis"
                actionType="delete"
                confirmationQuestion="Are you sure you want to remove this diagnosis?"
                actionButtonLabel="Delete"
                actionButtonFunction={handleConfirmDelete}
            />
        </div>
    );
};

export default ClaimEncounterDiagnoses;
