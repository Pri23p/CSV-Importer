'use client';

import { useState } from 'react';
import VirtualizedTable from './VirtualizedTable';

interface PreviewTableProps {
  parsedData: {
    fileName: string;
    sizeBytes: number;
    headers: string[];
    rows: any[];
  };
  onConfirm: (columnMappings: Record<string, string>) => void;
  onCancel: () => void;
}

const CRM_FIELDS = [
  { key: 'do_not_map', label: '🚫 Do Not Map (Skip Column)' },
  { key: 'created_at', label: '📅 Lead Creation Date' },
  { key: 'name', label: '👤 Lead Name' },
  { key: 'email', label: '✉️ Primary Email' },
  { key: 'country_code', label: '📞 Country Dial Code' },
  { key: 'mobile_without_country_code', label: '📱 Mobile Number' },
  { key: 'company', label: '🏢 Company Name' },
  { key: 'city', label: '📍 City' },
  { key: 'state', label: '📍 State' },
  { key: 'country', label: '🌍 Country' },
  { key: 'lead_owner', label: '🔑 Lead Owner' },
  { key: 'crm_status', label: '⚡ CRM Lead Status' },
  { key: 'crm_note', label: '📝 CRM Note / Remarks' },
  { key: 'data_source', label: '🔌 Data Source' },
  { key: 'possession_time', label: '🔑 Possession Date' },
  { key: 'description', label: '📜 Description' }
];

const runFuzzyMatch = (header: string): string => {
  const norm = header.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (norm.includes('name')) return 'name';
  if (norm.includes('email') || norm.includes('mail')) return 'email';
  if (norm.includes('phone') || norm.includes('mobile') || norm.includes('contact') || norm.includes('number')) return 'mobile_without_country_code';
  if (norm.includes('code') || norm.includes('dial')) return 'country_code';
  if (norm.includes('company')) return 'company';
  if (norm.includes('city') || norm.includes('town')) return 'city';
  if (norm.includes('state') || norm.includes('region')) return 'state';
  if (norm.includes('country') || norm.includes('nation')) return 'country';
  if (norm.includes('status')) return 'crm_status';
  if (norm.includes('note') || norm.includes('comment') || norm.includes('remark') || norm.includes('detail')) return 'crm_note';
  if (norm.includes('source')) return 'data_source';
  if (norm.includes('date') || norm.includes('time') || norm.includes('created')) return 'created_at';
  if (norm.includes('possession')) return 'possession_time';
  if (norm.includes('desc')) return 'description';
  return 'do_not_map';
};

export default function PreviewTable({ parsedData, onConfirm, onCancel }: PreviewTableProps) {
  const { fileName, sizeBytes, headers, rows } = parsedData;

  // Track the custom mapping selections
  const [columnMappings, setColumnMappings] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    headers.forEach(h => {
      initial[h] = runFuzzyMatch(h);
    });
    return initial;
  });

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleMappingChange = (header: string, crmField: string) => {
    setColumnMappings(prev => ({
      ...prev,
      [header]: crmField
    }));
  };

  return (
    <div className="glass-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* File Info Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--accent-color)' }}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            {fileName}
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Size: {formatSize(sizeBytes)} | Total Rows Found: {rows.length}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={onCancel} className="btn btn-secondary">
            Cancel
          </button>
          <button onClick={() => onConfirm(columnMappings)} className="btn btn-primary">
            Confirm Import
          </button>
        </div>
      </div>

      {/* Info Warning */}
      <div style={{ padding: '8px 12px', backgroundColor: 'var(--bg-input)', borderRadius: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        <p style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
          </svg>
          Review and verify columns below. AI mappings are fuzzy matched automatically, adjust any fields using the selection dropdowns.
        </p>
      </div>

      {/* Column Mappings Console */}
      <div 
        style={{ 
          padding: '24px', 
          backgroundColor: 'var(--bg-input)', 
          borderRadius: '12px',
          border: '1px solid var(--border-color)',
        }}
      >
        <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '16px', color: 'var(--text-main)' }}>
          🛠️ Interactive Column Schema Mapper
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {headers.map((h, i) => (
            <div 
              key={i} 
              style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '6px',
                padding: '12px',
                backgroundColor: 'var(--bg-card)',
                borderRadius: '8px',
                border: '1px solid var(--border-color)'
              }}
            >
              <span 
                style={{ 
                  fontSize: '0.75rem', 
                  fontWeight: 700, 
                  color: 'var(--text-light)', 
                  textOverflow: 'ellipsis', 
                  overflow: 'hidden', 
                  whiteSpace: 'nowrap' 
                }}
                title={h}
              >
                CSV Column: "{h}"
              </span>
              <select
                value={columnMappings[h] || 'do_not_map'}
                onChange={(e) => handleMappingChange(h, e.target.value)}
                style={{
                  padding: '8px 10px',
                  borderRadius: '6px',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-input)',
                  color: 'var(--text-main)',
                  fontSize: '0.8rem',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {CRM_FIELDS.map(field => (
                  <option key={field.key} value={field.key}>
                    {field.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Preview Table */}
      <div>
        {rows.length === 0 ? (
          <div className="table-container" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No rows found in this CSV.
          </div>
        ) : (
          <VirtualizedTable
            headers={headers}
            rows={rows}
            showRowNumbers={true}
            renderRow={(row: any) => (
              <>
                {headers.map((h, colIndex) => (
                  <td key={colIndex} title={row[h] || ''}>
                    {row[h] !== undefined && row[h] !== null ? String(row[h]) : '—'}
                  </td>
                ))}
              </>
            )}
          />
        )}
      </div>

    </div>
  );
}
