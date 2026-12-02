
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { useAppDispatch } from '@/hooks';
import { setDivContent, setPageCode } from '@/reducers/divSlice';
import SettlementReportPanel from '@/pages/billing-module/settlementReport/SettlementReport';

import ClaimsWorkspace from './ClaimsWorkspace';
import ClaimBatchPanel from './ClaimBatchPanel';
import './styles.less';
import PreClaimClinicalAndCodingReview from './Pre-ClaimClinicalAndCodingReview';

type ClaimsTab = 'statement' | 'claims' | 'settlement' | 'preClaimClinicalAndCodingReview';

const ClaimsScreen: React.FC = () => {
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const getInitialTab = (): ClaimsTab => {
    const tab = searchParams.get('tab');

    if (
      tab === 'claims' ||
      tab === 'settlement' ||
      tab === 'preClaimClinicalAndCodingReview'
    ) {
      return tab;
    }

    return 'statement';
  };

  const [activeTab, setActiveTab] = useState<ClaimsTab>(getInitialTab);

  useEffect(() => {
    dispatch(setPageCode('Claims'));
    dispatch(setDivContent('Claims'));
  }, [dispatch]);

  const handleTabChange = (tab: ClaimsTab) => {
    setActiveTab(tab);

    if (tab === 'statement') {
      setSearchParams({}, { replace: true });
      return;
    }

    setSearchParams({ tab }, { replace: true });
  };

  return (
    <div className="bc-page" data-page="billing-claims-v2">
      <header className="bc-toolbar">
        <div className="bc-toolbar__main">
          <div className="bc-toolbar__title-wrap">
            <span className="bc-toolbar__eyebrow">Waseel</span>
            <h1 className="bc-toolbar__title">Insurance Claims</h1>
          </div>
        </div>

        <nav className="bc-tabs" aria-label="Claims sections">
          <button
            type="button"
            className={`bc-tab${activeTab === 'statement' ? ' bc-tab--active' : ''}`}
            onClick={() => handleTabChange('statement')}
          >
            Statement
          </button>
          <button
            type="button"
            className={`bc-tab${activeTab === 'claims' ? ' bc-tab--active' : ''}`}
            onClick={() => handleTabChange('claims')}
          >
            Claims
          </button>
          <button
            type="button"
            className={`bc-tab${activeTab === 'settlement' ? ' bc-tab--active' : ''}`}
            onClick={() => handleTabChange('settlement')}
          >
            Settlement Report
          </button>
           <button
            type="button"
            className={`bc-tab${activeTab === 'preClaimClinicalAndCodingReview' ? ' bc-tab--active' : ''}`}
            onClick={() => handleTabChange('preClaimClinicalAndCodingReview')}
          >
            Pre-Claim Clinical & Coding Review
          </button>
        </nav>
      </header>

      {activeTab === 'statement' && (
        <div className="bc-body">
          <main className="bc-main">
            <ClaimBatchPanel />
          </main>
        </div>
      )}

      {activeTab === 'claims' && <ClaimsWorkspace />}

      {activeTab === 'preClaimClinicalAndCodingReview' && <PreClaimClinicalAndCodingReview />}

      {activeTab === 'settlement' && <SettlementReportPanel />}
    </div>
  );
};

export default ClaimsScreen;