'use client';

import { useState } from 'react';
import VirtualizedTable from './VirtualizedTable';

export default function ResultView({ importResult, onReset }) {
  const { stats, records } = importResult;
  const [activeTab, setActiveTab] = useState('success');

  const successRecords = records.filter(r => r.status === 'success');
  const skippedRecords = records.filter(r => r.status === 'skipped');

  const successRate = stats.total > 0 ? Math.round((stats.success / stats.total) * 100) : 0;

  // Custom CSV Exporter for CRM formatting
  const exportCRMCSV = () => {
    const csvHeaders = [
      'created_at',
      'name',
      'email',
      'country_code',
      'mobile_without_country_code',
      'company',
      'city',
      'state',
      'country',
      'lead_owner',
      'crm_status',
      'crm_note',
      'data_source',
      'possession_time',
      'description'
    ];

    // Build headers row
    let csvContent = csvHeaders.join(',') + '\n';

    // Build data rows
    successRecords.forEach(item => {
      const rec = item.record || {};
      const row = csvHeaders.map(h => {
        let val = rec[h];
        if (val === undefined || val === null) return '';
        // Escape quotes and line breaks for compatibility
        let strVal = String(val).replace(/"/g, '""');
        if (strVal.includes(',') || strVal.includes('"') || strVal.includes('\n')) {
          strVal = `"${strVal}"`;
        }
        return strVal;
      });
      csvContent += row.join(',') + '\n';
    });

    // Create download trigger
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `groweasy_mapped_crm_leads_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Metrics Section */}
      <div className="metrics-grid">
        
        {/* Total Mapped */}
        <div className="metric-card">
          <div className="metric-icon-box" style={{ backgroundColor: 'var(--accent-light)', color: 'var(--accent-color)' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
          </div>
          <div className="metric-info">
            <span className="metric-value">{stats.total}</span>
            <span className="metric-label">Total Rows</span>
          </div>
        </div>

        {/* Successfully Imported */}
        <div className="metric-card">
          <div className="metric-icon-box" style={{ backgroundColor: 'var(--success-light)', color: 'var(--success-color)' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <div className="metric-info">
            <span className="metric-value" style={{ color: 'var(--success-color)' }}>{stats.success}</span>
            <span className="metric-label">Mapped Leads</span>
          </div>
        </div>

        {/* Skipped Records */}
        <div className="metric-card">
          <div className="metric-icon-box" style={{ backgroundColor: 'var(--error-light)', color: 'var(--error-color)' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </div>
          <div className="metric-info">
            <span className="metric-value" style={{ color: 'var(--error-color)' }}>{stats.skipped}</span>
            <span className="metric-label">Skipped Records</span>
          </div>
        </div>

        {/* Success Rate */}
        <div className="metric-card">
          <div className="metric-icon-box" style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)', color: '#4f46e5' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="20" x2="18" y2="10"/>
              <line x1="12" y1="20" x2="12" y2="4"/>
              <line x1="6" y1="20" x2="6" y2="14"/>
            </svg>
          </div>
          <div className="metric-info">
            <span className="metric-value" style={{ color: '#4f46e5' }}>{successRate}%</span>
            <span className="metric-label">Mapping Efficiency</span>
          </div>
        </div>

      </div>

      {/* Tables Container */}
      <div className="glass-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Header Options */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>Extraction Results</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Verify lead mappings and export to GrowEasy CRM format
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={onReset} className="btn btn-secondary">
              Import Another
            </button>
            <button 
              onClick={exportCRMCSV} 
              className="btn btn-primary"
              disabled={successRecords.length === 0}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
              </svg>
              Export CRM CSV
            </button>
          </div>
        </div>

        {/* Tabs Control */}
        <div className="tabs-container">
          <button 
            className={`tab-btn ${activeTab === 'success' ? 'active' : ''}`}
            onClick={() => setActiveTab('success')}
          >
            Mapped Leads ({successRecords.length})
          </button>
          <button 
            className={`tab-btn ${activeTab === 'skipped' ? 'active' : ''}`}
            onClick={() => setActiveTab('skipped')}
          >
            Skipped Records ({skippedRecords.length})
          </button>
        </div>

        {/* Tab content */}
        {activeTab === 'success' ? (
          <div>
            {successRecords.length === 0 ? (
              <div className="table-container" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
                No leads successfully mapped in this batch. Check skipped records.
              </div>
            ) : (
              <VirtualizedTable
                headers={['Created At', 'Name', 'Email', 'Mobile', 'Company', 'Location', 'Status', 'Source', 'Notes', 'Possession']}
                rows={successRecords}
                showRowNumbers={false}
                renderRow={(item) => {
                  const rec = item.record || {};
                  return (
                    <>
                      <td style={{ fontSize: '0.75rem' }}>{rec.created_at ? new Date(rec.created_at).toLocaleString() : '—'}</td>
                      <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{rec.name || '—'}</td>
                      <td>{rec.email || '—'}</td>
                      <td>
                        {rec.country_code ? `${rec.country_code} ` : ''}
                        {rec.mobile_without_country_code || '—'}
                      </td>
                      <td>{rec.company || '—'}</td>
                      <td>
                        {[rec.city, rec.state, rec.country].filter(Boolean).join(', ') || '—'}
                      </td>
                      <td>
                        <span className={`badge ${
                          rec.crm_status === 'GOOD_LEAD_FOLLOW_UP' ? 'badge-success' : 
                          rec.crm_status === 'SALE_DONE' ? 'badge-success' : 
                          rec.crm_status === 'DID_NOT_CONNECT' ? 'badge-warning' : 'badge-error'
                        }`}>
                          {(rec.crm_status || '—').replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                          {rec.data_source ? `#${rec.data_source}` : '—'}
                        </span>
                      </td>
                      <td title={rec.crm_note || ''}>{rec.crm_note || '—'}</td>
                      <td>{rec.possession_time || '—'}</td>
                    </>
                  );
                }}
              />
            )}
          </div>
        ) : (
          <div className="table-container">
            {skippedRecords.length === 0 ? (
              <div style={{ padding: '60px', textAlignment: 'center', color: 'var(--text-muted)' }}>
                No records skipped in this batch.
              </div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th style={{ width: '80px' }}>Row Index</th>
                    <th style={{ width: '100px' }}>Status</th>
                    <th>Reason for Skipping</th>
                  </tr>
                </thead>
                <tbody>
                  {skippedRecords.map((item, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 600, color: 'var(--text-light)' }}>Row #{item.originalIndex + 1}</td>
                      <td>
                        <span className="badge badge-error">Skipped</span>
                      </td>
                      <td style={{ color: 'var(--error-color)', fontWeight: 500, whiteSpace: 'normal', maxW: 'unset' }}>
                        {item.skipReason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
