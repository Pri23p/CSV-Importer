'use client';

export default function ProcessIndicator({ progressInfo }) {
  const { currentBatch = 0, totalBatches = 0, processed = 0, total = 0 } = progressInfo || {};

  // Calculate percentage
  const percentage = total > 0 ? Math.round((processed / total) * 100) : 0;

  return (
    <div className="glass-container" style={{ textAlign: 'center', padding: '60px 40px' }}>
      <div className="spinner-container">
        <div className="spinner"></div>
        
        <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-main)' }}>
          AI Extracting Leads...
        </h3>
        
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '32px', maxWidth: '400px' }}>
          Our AI model is currently parsing, cleaning, and mapping your raw data to the GrowEasy CRM format.
        </p>

        {/* Progress Metrics */}
        {total > 0 && (
          <div style={{ width: '100%', maxWidth: '500px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginBottom: '8px' }}>
              <span>Batch {currentBatch} of {totalBatches}</span>
              <span>{percentage}%</span>
            </div>

            {/* Progress Bar */}
            <div className="progress-bar-bg">
              <div className="progress-bar-fill" style={{ width: `${percentage}%` }}></div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <span>Processed {processed} of {total} rows</span>
              <span style={{ color: 'var(--accent-color)', fontWeight: 600 }}>Active Mapping</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
