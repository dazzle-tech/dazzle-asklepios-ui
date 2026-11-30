import React, { useEffect, useState } from 'react';
import { Loader } from 'rsuite';
import { MdCheck, MdChevronRight, MdContentCopy, MdInbox, MdRemove } from 'react-icons/md';
import {
  useGetCoverageClonePreviewQuery,
  type CoverageClassCloneSection,
  type CoverageClonePreviewClass,
  type CoverageContractCloneClass
} from '@/services/setup/coverageManagement/coverageManagementService';
import { CLONE_SECTIONS } from './coverageCloneSections';

/** Picked rule ids of each tab of a picked class. */
type ClassPick = Partial<Record<CoverageClassCloneSection, number[]>>;

/** Picked classes of the source contract by class id; a class left out is not copied. */
export type CloneSelection = Record<number, ClassPick>;

const ruleIdsOf = (coverageClass: CoverageClonePreviewClass, section: CoverageClassCloneSection) =>
  coverageClass.sections.find(item => item.section === section)?.rules.map(rule => rule.id) ?? [];

const pickWholeClass = (coverageClass: CoverageClonePreviewClass): ClassPick =>
  Object.fromEntries(coverageClass.sections.map(item => [item.section, item.rules.map(rule => rule.id)]));

const pickEverything = (classes: CoverageClonePreviewClass[]): CloneSelection =>
  Object.fromEntries(classes.map(coverageClass => [coverageClass.id, pickWholeClass(coverageClass)]));

const ruleCount = (coverageClass: CoverageClonePreviewClass) =>
  coverageClass.sections.reduce((total, item) => total + item.rules.length, 0);

const pickedCount = (pick?: ClassPick) =>
  Object.values(pick ?? {}).reduce((total, ruleIds) => total + (ruleIds?.length ?? 0), 0);

/** The request rows: each picked class with the tabs that have picked rules. */
export const toCloneClasses = (selection: CloneSelection | null): CoverageContractCloneClass[] =>
  Object.entries(selection ?? {}).map(([classId, pick]) => ({
    classId: Number(classId),
    sections: Object.entries(pick)
      .filter(([, ruleIds]) => (ruleIds?.length ?? 0) > 0)
      .map(([section, ruleIds]) => ({ section: section as CoverageClassCloneSection, ruleIds: ruleIds as number[] }))
  }));

/** Rows are focused by click or Enter; their checkbox picks without moving the focus. */
const rowProps = (onFocus: () => void) => ({
  role: 'button',
  tabIndex: 0,
  onClick: onFocus,
  onKeyDown: (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') onFocus();
  }
});

type CheckProps = {
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  label: string;
  onToggle: () => void;
};

/** A compact checkbox that sits inside a clickable row without triggering the row. */
const CloneCheck = ({ checked, indeterminate = false, disabled = false, label, onToggle }: CheckProps) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={indeterminate ? 'mixed' : checked}
    aria-label={label}
    disabled={disabled}
    className={`coverage-clone-check${checked ? ' is-checked' : ''}${indeterminate ? ' is-mixed' : ''}`}
    onClick={event => {
      event.stopPropagation();
      onToggle();
    }}
    onKeyDown={event => event.stopPropagation()}
  >
    {indeterminate ? <MdRemove size={14} /> : checked ? <MdCheck size={14} /> : null}
  </button>
);

type Props = {
  sourceContractId: number;
  /** Null until the classes load; then everything is picked. */
  selection: CloneSelection | null;
  setSelection: (selection: CloneSelection) => void;
};

/** Second step of the contract clone: the classes, tabs and single rules to copy. */
const CoverageContractCloneClasses = ({ sourceContractId, selection, setSelection }: Props) => {
  const preview = useGetCoverageClonePreviewQuery(sourceContractId);
  const classes = preview.data ?? [];
  const picked = selection ?? {};
  const [focusedClassId, setFocusedClassId] = useState<number | null>(null);
  const [focusedSection, setFocusedSection] = useState<CoverageClassCloneSection>(CLONE_SECTIONS[0].key);
  /** Rules whose own lists are folded away; every list is open at first. */
  const [foldedRuleIds, setFoldedRuleIds] = useState<number[]>([]);

  const toggleFolded = (ruleId: number) =>
    setFoldedRuleIds(previous =>
      previous.includes(ruleId) ? previous.filter(id => id !== ruleId) : [...previous, ruleId]
    );

  const focusClass = (coverageClass: CoverageClonePreviewClass) => {
    setFocusedClassId(coverageClass.id);
    setFocusedSection(coverageClass.sections.find(item => item.rules.length > 0)?.section ?? CLONE_SECTIONS[0].key);
  };

  useEffect(() => {
    if (selection === null && preview.data) {
      setSelection(pickEverything(preview.data));
    }
  }, [selection, preview.data, setSelection]);

  useEffect(() => {
    if (focusedClassId === null && preview.data?.length) {
      focusClass(preview.data[0]);
    }
  }, [focusedClassId, preview.data]);

  const updateClass = (classId: number, pick: ClassPick | null) => {
    const others: CloneSelection = Object.fromEntries(
      Object.entries(picked).filter(([id]) => Number(id) !== classId)
    );
    setSelection(pick ? { ...others, [classId]: pick } : others);
  };

  const setSectionRules = (coverageClass: CoverageClonePreviewClass, section: CoverageClassCloneSection, ruleIds: number[]) =>
    updateClass(coverageClass.id, { ...(picked[coverageClass.id] ?? {}), [section]: ruleIds });

  const toggleClass = (coverageClass: CoverageClonePreviewClass) =>
    updateClass(coverageClass.id, picked[coverageClass.id] ? null : pickWholeClass(coverageClass));

  const toggleSection = (coverageClass: CoverageClonePreviewClass, section: CoverageClassCloneSection) => {
    const all = ruleIdsOf(coverageClass, section);
    const current = picked[coverageClass.id]?.[section] ?? [];
    setSectionRules(coverageClass, section, current.length === all.length ? [] : all);
  };

  const toggleRule = (coverageClass: CoverageClonePreviewClass, section: CoverageClassCloneSection, ruleId: number) => {
    const current = picked[coverageClass.id]?.[section] ?? [];
    setSectionRules(
      coverageClass,
      section,
      current.includes(ruleId) ? current.filter(id => id !== ruleId) : [...current, ruleId]
    );
  };

  if (preview.isLoading) {
    return <Loader center content="Loading classes..." />;
  }

  if (preview.isError) {
    return <div className="coverage-clone-empty">Unable to load the classes of this contract. Close and try again.</div>;
  }

  if (classes.length === 0) {
    return (
      <div className="coverage-clone-empty">
        <MdInbox size={28} />
        This contract has no active classes. Only the contract details will be copied.
      </div>
    );
  }

  const focusedClass = classes.find(coverageClass => coverageClass.id === focusedClassId) ?? classes[0];
  const focusedPick = picked[focusedClass.id];
  const sectionMeta = CLONE_SECTIONS.find(item => item.key === focusedSection) ?? CLONE_SECTIONS[0];
  const SectionIcon = sectionMeta.icon;
  const section = focusedClass.sections.find(item => item.section === focusedSection);
  const sectionRules = section?.rules ?? [];
  const sectionPicked = focusedPick?.[focusedSection] ?? [];
  const sectionColumns = section?.columns ?? [];
  const hasDetails = sectionRules.some(rule => (rule.details ?? []).length > 0);
  const totalRules = classes.reduce((total, coverageClass) => total + ruleCount(coverageClass), 0);
  const totalPicked = classes.reduce((total, coverageClass) => total + pickedCount(picked[coverageClass.id]), 0);

  return (
    <div className="coverage-clone-step">
      <div className="coverage-clone-summary">
        <span className="coverage-clone-summary-icon">
          <MdContentCopy size={18} />
        </span>
        <div className="coverage-clone-summary-text">
          <strong>
            {Object.keys(picked).length} of {classes.length} classes · {totalPicked} of {totalRules} rules
          </strong>
          <span>Pick a class to see its tabs, and a tab to see its rules. Anything left out is not copied.</span>
        </div>
        <div className="coverage-clone-summary-actions">
          <button type="button" className="coverage-clone-link" onClick={() => setSelection(pickEverything(classes))}>
            Select everything
          </button>
          <button type="button" className="coverage-clone-link is-muted" onClick={() => setSelection({})}>
            Clear
          </button>
        </div>
      </div>

      <div className="coverage-clone-board">
        <div className="coverage-clone-column">
          <div className="coverage-clone-column-title">Classes</div>
          {classes.map(coverageClass => {
            const pick = picked[coverageClass.id];
            const total = ruleCount(coverageClass);
            const count = pickedCount(pick);
            const included = Boolean(pick);
            return (
              <div
                key={coverageClass.id}
                className={`coverage-clone-row${coverageClass.id === focusedClass.id ? ' is-focused' : ''}`}
                {...rowProps(() => focusClass(coverageClass))}
              >
                <CloneCheck
                  label={`Copy class ${coverageClass.name}`}
                  checked={included && count === total}
                  indeterminate={included && count < total}
                  onToggle={() => toggleClass(coverageClass)}
                />
                <span className="coverage-clone-row-text">
                  <span className="coverage-clone-row-title">
                    {coverageClass.name}
                    {coverageClass.isDefault ? <span className="coverage-default-class-tag">Default</span> : null}
                  </span>
                  <span className="coverage-clone-row-meta">{coverageClass.policyName || 'No policy linked'}</span>
                </span>
                <span className={`coverage-clone-count${included ? ' is-active' : ''}`}>
                  {included ? `${count}/${total}` : 'Skipped'}
                </span>
              </div>
            );
          })}
        </div>

        <div className="coverage-clone-column">
          <div className="coverage-clone-column-title">Tabs of {focusedClass.name}</div>
          {CLONE_SECTIONS.map(({ key, label, icon: Icon }) => {
            const total = ruleIdsOf(focusedClass, key).length;
            const count = focusedPick?.[key]?.length ?? 0;
            return (
              <div
                key={key}
                className={`coverage-clone-row${key === focusedSection ? ' is-focused' : ''}${total === 0 ? ' is-empty' : ''}`}
                {...rowProps(() => setFocusedSection(key))}
              >
                <CloneCheck
                  label={`Copy every ${label} rule`}
                  disabled={total === 0}
                  checked={total > 0 && count === total}
                  indeterminate={count > 0 && count < total}
                  onToggle={() => toggleSection(focusedClass, key)}
                />
                <span className="coverage-clone-tab-icon">
                  <Icon size={16} />
                </span>
                <span className="coverage-clone-row-text">
                  <span className="coverage-clone-row-title">{label}</span>
                </span>
                <span className={`coverage-clone-count${count > 0 ? ' is-active' : ''}`}>
                  {total === 0 ? 'Empty' : `${count}/${total}`}
                </span>
              </div>
            );
          })}
        </div>

        <div className="coverage-clone-column coverage-clone-rules">
          <div className="coverage-clone-rules-head">
            <span className="coverage-clone-tab-icon is-large">
              <SectionIcon size={20} />
            </span>
            <div className="coverage-clone-rules-heading">
              <div className="coverage-clone-rules-title">{sectionMeta.label}</div>
              <div className="coverage-clone-sections-hint">{sectionMeta.description}</div>
            </div>
            {sectionRules.length > 0 ? (
              <span className={`coverage-clone-count${sectionPicked.length > 0 ? ' is-active' : ''}`}>
                {sectionPicked.length} of {sectionRules.length} selected
              </span>
            ) : null}
          </div>

          {sectionRules.length === 0 ? (
            <div className="coverage-clone-empty">
              <MdInbox size={28} />
              No active rules in this tab
            </div>
          ) : (
            <div className="coverage-clone-table-wrap">
              <table className="coverage-clone-table">
                <thead>
                  <tr>
                    <th className="is-check">
                      <CloneCheck
                        label={`Copy every ${sectionMeta.label} rule`}
                        checked={sectionPicked.length === sectionRules.length}
                        indeterminate={sectionPicked.length > 0 && sectionPicked.length < sectionRules.length}
                        onToggle={() => toggleSection(focusedClass, focusedSection)}
                      />
                    </th>
                    {sectionColumns.map(column => (
                      <th key={column}>{column}</th>
                    ))}
                    {hasDetails ? <th className="is-toggle" aria-label="Details" /> : null}
                  </tr>
                </thead>
                <tbody>
                  {sectionRules.map(rule => {
                    const selected = sectionPicked.includes(rule.id);
                    const cells = rule.cells ?? [];
                    const details = rule.details ?? [];
                    const open = details.length > 0 && !foldedRuleIds.includes(rule.id);
                    return (
                      <React.Fragment key={rule.id}>
                        <tr
                          className={`${selected ? 'is-selected' : ''}${open ? ' is-open' : ''}`}
                          {...rowProps(() => toggleRule(focusedClass, focusedSection, rule.id))}
                        >
                          <td className="is-check">
                            <CloneCheck
                              label={`Copy rule ${cells[0] ?? rule.id}`}
                              checked={selected}
                              onToggle={() => toggleRule(focusedClass, focusedSection, rule.id)}
                            />
                          </td>
                          {cells.map((cell, index) => (
                            <td key={index}>{cell}</td>
                          ))}
                          {hasDetails ? (
                            <td className="is-toggle">
                              {details.length > 0 ? (
                                <button
                                  type="button"
                                  className={`coverage-clone-fold${open ? ' is-open' : ''}`}
                                  aria-expanded={open}
                                  aria-label={open ? 'Hide details' : 'Show details'}
                                  onClick={event => {
                                    event.stopPropagation();
                                    toggleFolded(rule.id);
                                  }}
                                  onKeyDown={event => event.stopPropagation()}
                                >
                                  <MdChevronRight size={18} />
                                </button>
                              ) : null}
                            </td>
                          ) : null}
                        </tr>
                        {open ? (
                          <tr className="coverage-clone-subrow">
                            <td colSpan={sectionColumns.length + 2}>
                              <div className="coverage-clone-details">
                                {details.map(detail => (
                                  <div key={detail.title} className="coverage-clone-detail-block">
                                    <div className="coverage-clone-detail-title">
                                      {detail.title}
                                      <span className="coverage-clone-count">{detail.rows.length}</span>
                                    </div>
                                    <table className="coverage-clone-subtable">
                                      <thead>
                                        <tr>
                                          {detail.columns.map(column => (
                                            <th key={column}>{column}</th>
                                          ))}
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {detail.rows.map((row, rowIndex) => (
                                          <tr key={rowIndex}>
                                            {row.map((cell, cellIndex) => (
                                              <td key={cellIndex}>{cell}</td>
                                            ))}
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                ))}
                                <div className="coverage-clone-detail-note">Copied with this rule.</div>
                              </div>
                            </td>
                          </tr>
                        ) : null}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoverageContractCloneClasses;
