'use client';

import { useState, useEffect } from 'react';
import UploadZone from '../components/UploadZone';
import PreviewTable from '../components/PreviewTable';
import ProcessIndicator from '../components/ProcessIndicator';
import ResultView from '../components/ResultView';

export default function Home() {
  // Authentication states
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // Navigation State: 'import' or 'manage'
  const [activeTab, setActiveTab] = useState('import');
  
  // Import Flow State: 'UPLOAD' | 'PREVIEW' | 'PROCESSING' | 'RESULT'
  const [flowStage, setFlowStage] = useState('UPLOAD');
  
  // Theme State: 'dark' | 'light'
  const [theme, setTheme] = useState('dark');
  
  // Data States
  const [parsedData, setParsedData] = useState<any>(null); // RAW CSV headers & rows
  const [progressInfo, setProgressInfo] = useState({ currentBatch: 0, totalBatches: 0, processed: 0, total: 0 });
  const [importResult, setImportResult] = useState<any>(null); // AI Mapped output
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
 
  // Persistent Lead DB (Stored in localStorage)
  const [leadsDb, setLeadsDb] = useState([]);

  // Mock Custom CRM Fields
  const [customFields, setCustomFields] = useState([
    { name: 'property_type', type: 'Text', description: 'Type of property interested in (e.g. 2BHK, Villa)' },
    { name: 'budget_range', type: 'Number', description: 'Client budget range in INR' }
  ]);
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState('Text');
  const [newFieldDesc, setNewFieldDesc] = useState('');

  // Mock Connected Ad Accounts state
  const [adAccounts, setAdAccounts] = useState([
    { id: 1, name: 'Meta Ads Manager (VK)', status: 'Connected', leadCount: 142, icon: '📱' },
    { id: 2, name: 'Google Ads (Search & Display)', status: 'Connected', leadCount: 89, icon: '🔍' },
    { id: 3, name: 'TikTok Ads Campaign', status: 'Not Connected', leadCount: 0, icon: '🎵' }
  ]);

  // Mock Tele-calling agents
  const [callingAgents, setCallingAgents] = useState([
    { name: 'Sarah Johnson', status: 'Available', callsMade: 42, avgDuration: '3m 12s' },
    { name: 'Priya Singh', status: 'On Call', callsMade: 31, avgDuration: '4m 05s' },
    { name: 'Rajesh Patel', status: 'Offline', callsMade: 25, avgDuration: '2m 50s' }
  ]);

  // Toast / Status banner alert inside mock tabs
  const [tabMessage, setTabMessage] = useState(null);
  
  const showTabMessage = (msg) => {
    setTabMessage(msg);
    setTimeout(() => setTabMessage(null), 3000);
  };

  const handleAddCustomField = (e) => {
    e.preventDefault();
    if (!newFieldName.trim()) return;
    const isDuplicate = customFields.some(f => f.name.toLowerCase() === newFieldName.trim().toLowerCase());
    if (isDuplicate) {
      alert('A field with this name already exists.');
      return;
    }
    setCustomFields([
      ...customFields,
      { name: newFieldName.trim().toLowerCase().replace(/\s+/g, '_'), type: newFieldType, description: newFieldDesc.trim() || 'No description provided' }
    ]);
    setNewFieldName('');
    setNewFieldDesc('');
    showTabMessage('Custom field successfully registered in CRM schema!');
  };

  const toggleAdAccountConnection = (id) => {
    setAdAccounts(adAccounts.map(acc => {
      if (acc.id === id) {
        const nextStatus = acc.status === 'Connected' ? 'Not Connected' : 'Connected';
        return {
          ...acc,
          status: nextStatus,
          leadCount: nextStatus === 'Connected' ? Math.floor(Math.random() * 50) + 10 : 0
        };
      }
      return acc;
    }));
    showTabMessage('Ad account connection status toggled!');
  };

  const fetchLeads = async () => {
    const activeToken = localStorage.getItem('groweasy_crm_token');
    if (!activeToken) return;

    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    try {
      const response = await fetch(`${apiBase}/api/leads`, {
        headers: {
          'Authorization': `Bearer ${activeToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setLeadsDb(data.leads);
        }
      } else if (response.status === 401) {
        localStorage.removeItem('groweasy_crm_token');
        localStorage.removeItem('groweasy_crm_user');
        window.location.href = '/login';
      }
    } catch (err) {
      console.error('Failed to fetch leads from backend database:', err);
    }
  };

  // Load leads from SQLite DB on mount after checking auth
  useEffect(() => {
    const savedToken = localStorage.getItem('groweasy_crm_token');
    const savedUser = localStorage.getItem('groweasy_crm_user');
    
    if (!savedToken) {
      window.location.href = '/login';
      return;
    }
    
    setToken(savedToken);
    if (savedUser) setUser(JSON.parse(savedUser));
    setIsAuthLoading(false);
    
    // Sync UI theme
    const savedTheme = localStorage.getItem('groweasy_theme') || 'dark';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    // Fetch database leads
    fetchLeads();
  }, []);

  // Theme Toggler
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('groweasy_theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
  };

  // Upload handler
  const handleUploadSuccess = (data) => {
    setErrorMsg(null);
    setParsedData(data);
    setFlowStage('PREVIEW');
  };

  const handleUploadError = (msg) => {
    setErrorMsg(msg);
  };

  // Confirm and start AI mapping
  const handleConfirmImport = async (columnMappings?: Record<string, string>) => {
    if (!parsedData || !parsedData.rows) return;
    
    const activeToken = localStorage.getItem('groweasy_crm_token');
    if (!activeToken) return;

    setErrorMsg(null);
    setFlowStage('PROCESSING');
    setProgressInfo({
      currentBatch: 0,
      totalBatches: Math.ceil(parsedData.rows.length / 10),
      processed: 0,
      total: parsedData.rows.length
    });

    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    try {
      const response = await fetch(`${apiBase}/api/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${activeToken}`
        },
        body: JSON.stringify({
          headers: parsedData.headers,
          rows: parsedData.rows,
          columnMappings // Send manual mapping configurations
        }),
      });

      if (!response.ok) {
        throw new Error('Connection failed. Make sure the backend server is running.');
      }

      // Stream progress via SSE reader
      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        
        // Keep the last partial line in buffer
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.trim().startsWith('data:')) {
            const dataStr = line.replace('data:', '').trim();
            try {
              const event = JSON.parse(dataStr);

              if (event.type === 'progress') {
                setProgressInfo(event.progress);
              } else if (event.type === 'complete') {
                setImportResult(event.result);
                
                // Refresh local database leads state
                fetchLeads();

                setFlowStage('RESULT');
              } else if (event.type === 'error') {
                throw new Error(event.error);
              }
            } catch (jsonErr) {
              console.error('Failed to parse SSE line:', line, jsonErr);
            }
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Mapping error. Please check your backend endpoints.');
      setFlowStage('UPLOAD');
    }
  };

  const handleCancelImport = () => {
    setParsedData(null);
    setFlowStage('UPLOAD');
    setErrorMsg(null);
  };

  const handleResetFlow = () => {
    setParsedData(null);
    setImportResult(null);
    setFlowStage('UPLOAD');
    setErrorMsg(null);
  };

  const clearDatabase = async () => {
    const activeToken = localStorage.getItem('groweasy_crm_token');
    if (!activeToken) return;

    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    if (confirm('Are you sure you want to clear the CRM database?')) {
      try {
        const response = await fetch(`${apiBase}/api/leads/clear`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${activeToken}`
          }
        });
        if (response.ok) {
          setLeadsDb([]);
          showTabMessage('CRM database successfully cleared.');
        } else {
          throw new Error('Failed to clear database on the server.');
        }
      } catch (err: any) {
        console.error(err);
        alert(err.message || 'Error clearing database on server.');
      }
    }
  };

  if (isAuthLoading) {
    return (
      <div 
        style={{ 
          width: '100vw', 
          height: '100vh', 
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center', 
          justifyContent: 'center', 
          background: 'var(--bg-main)',
          color: 'var(--text-main)'
        }}
      >
        <div className="spinner" style={{ marginBottom: '16px' }}></div>
        <div style={{ fontSize: '0.9rem', fontWeight: 600, opacity: 0.8 }}>Checking Authentication...</div>
      </div>
    );
  }

  return (
    <div className="app-container">
      
      {/* Sidebar Layout */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">GE</div>
          <span className="logo-text">GrowEasy</span>
        </div>

        <div className="sidebar-profile">
          <div className="profile-avatar">VT</div>
          <div className="profile-info">
            <span className="profile-name">VK Test</span>
            <span className="profile-role">OWNER</span>
          </div>
        </div>

        <nav className="sidebar-menu">
          <div className="menu-section-title">Main Menu</div>
          
          <div 
            className={`menu-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <div className="menu-icon">📊</div>
            <span>Dashboard</span>
          </div>

          <div 
            className={`menu-item ${activeTab === 'manage' ? 'active' : ''}`}
            onClick={() => setActiveTab('manage')}
          >
            <div className="menu-icon">👥</div>
            <span>Manage Leads</span>
          </div>

          <div className="menu-section-title">Control Center</div>
          
          <div 
            className={`menu-item ${activeTab === 'import' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('import');
              setErrorMsg(null);
            }}
          >
            <div className="menu-icon">📥</div>
            <span>Lead Sources</span>
          </div>

          <div 
            className={`menu-item ${activeTab === 'ad-accounts' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('ad-accounts');
              setErrorMsg(null);
            }}
          >
            <div className="menu-icon">📧</div>
            <span>Ad Accounts</span>
          </div>
          <div 
            className={`menu-item ${activeTab === 'whatsapp' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('whatsapp');
              setErrorMsg(null);
            }}
          >
            <div className="menu-icon">💬</div>
            <span>WhatsApp Account</span>
          </div>
          <div 
            className={`menu-item ${activeTab === 'tele-calling' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('tele-calling');
              setErrorMsg(null);
            }}
          >
            <div className="menu-icon">📞</div>
            <span>Tele Calling</span>
          </div>
          <div 
            className={`menu-item ${activeTab === 'crm-fields' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('crm-fields');
              setErrorMsg(null);
            }}
          >
            <div className="menu-icon">⚙️</div>
            <span>CRM Fields</span>
          </div>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="main-wrapper">
        
        {/* Top Header */}
        <header className="header">
          <div className="header-title-container">
            <h1 className="header-title">
              {activeTab === 'import' && 'Lead Sources'}
              {activeTab === 'manage' && 'Manage Leads'}
              {activeTab === 'dashboard' && 'Dashboard Overview'}
              {activeTab === 'ad-accounts' && 'Ad Accounts Integrations'}
              {activeTab === 'whatsapp' && 'WhatsApp Account Integration'}
              {activeTab === 'tele-calling' && 'Tele Calling Agent Dashboard'}
              {activeTab === 'crm-fields' && 'CRM Custom & Target Fields'}
            </h1>
            <span className="header-subtitle">
              {activeTab === 'import' && 'Connect, manage, and import all your lead channels from one dashboard.'}
              {activeTab === 'manage' && 'Monitor lead status, assign tasks, and close deals faster.'}
              {activeTab === 'dashboard' && 'Active statistics and performance charts.'}
              {activeTab === 'ad-accounts' && 'Manage your Google and Facebook ad accounts and track leads.'}
              {activeTab === 'whatsapp' && 'Integrate with WhatsApp API, manage chat flows, and set auto-responders.'}
              {activeTab === 'tele-calling' && 'Dialers, agent status, and active outbound calling metrics.'}
              {activeTab === 'crm-fields' && 'Configure schema fields and custom properties for lead ingestion.'}
            </span>
          </div>

          <div className="header-actions">
            {/* Dark / Light Toggle */}
            <button 
              className="theme-toggle-btn" 
              onClick={toggleTheme} 
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, opacity: 0.8 }}>{user?.name || 'VK Test'}</span>
            <button 
              className="theme-toggle-btn" 
              onClick={() => {
                localStorage.removeItem('groweasy_crm_token');
                localStorage.removeItem('groweasy_crm_user');
                window.location.href = '/login';
              }} 
              title="Sign Out"
              style={{ fontSize: '1rem', border: '1px solid var(--border-color)' }}
            >
              🚪
            </button>
          </div>
        </header>

        {/* Content Pane */}
        <section className="content-area">
          
          {/* Error Message banner */}
          {errorMsg && (
            <div 
              style={{ 
                backgroundColor: 'var(--error-light)', 
                border: '1px solid var(--error-color)',
                color: 'var(--error-color)',
                padding: '16px 20px',
                borderRadius: '8px',
                marginBottom: '24px',
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/>
                  <line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <span><strong>Error:</strong> {errorMsg}</span>
              </div>
              <button 
                onClick={() => setErrorMsg(null)}
                style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '1.2rem' }}
              >
                &times;
              </button>
            </div>
          )}

          {/* Render Views based on Sidebar Selection */}
          
          {/* Tab 1: Lead Sources (CSV Importer) */}
          {activeTab === 'import' && (
            <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '1.4rem' }}>Import Leads via CSV</h2>
              </div>
              
              {flowStage === 'UPLOAD' && (
                <UploadZone onUploadSuccess={handleUploadSuccess} onError={handleUploadError} />
              )}

              {flowStage === 'PREVIEW' && parsedData && (
                <PreviewTable 
                  parsedData={parsedData} 
                  onConfirm={(columnMappings) => handleConfirmImport(columnMappings)} 
                  onCancel={handleCancelImport} 
                />
              )}

              {flowStage === 'PROCESSING' && (
                <ProcessIndicator progressInfo={progressInfo} />
              )}

              {flowStage === 'RESULT' && importResult && (
                <ResultView importResult={importResult} onReset={handleResetFlow} />
              )}
            </div>
          )}

          {/* Tab 2: Manage Leads (Persistent Database) */}
          {activeTab === 'manage' && (
            <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '1.4rem' }}>Your Leads Database</h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Contains {leadsDb.length} leads imported successfully.
                  </p>
                </div>
                {leadsDb.length > 0 && (
                  <button onClick={clearDatabase} className="btn btn-secondary" style={{ borderColor: 'var(--error-color)', color: 'var(--error-color)' }}>
                    Clear Database
                  </button>
                )}
              </div>

              <div className="glass-container">
                {leadsDb.length === 0 ? (
                  <div style={{ padding: '80px 40px', textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📂</div>
                    <h3 style={{ marginBottom: '8px' }}>No Leads Registered Yet</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px', maxWidth: '400px', margin: '0 auto' }}>
                      Import a CSV file containing lead information to see your CRM database populate with parsed records.
                    </p>
                    <button onClick={() => setActiveTab('import')} className="btn btn-primary">
                      Go to Lead Importer
                    </button>
                  </div>
                ) : (
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Created At</th>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Mobile</th>
                          <th>Company</th>
                          <th>Location</th>
                          <th>Status</th>
                          <th>Source</th>
                          <th>Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {leadsDb.map((lead, idx) => (
                          <tr key={idx}>
                            <td style={{ fontSize: '0.75rem' }}>{lead.created_at ? new Date(lead.created_at).toLocaleString() : '—'}</td>
                            <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>{lead.name || '—'}</td>
                            <td>{lead.email || '—'}</td>
                            <td>
                              {lead.country_code ? `${lead.country_code} ` : ''}
                              {lead.mobile_without_country_code || '—'}
                            </td>
                            <td>{lead.company || '—'}</td>
                            <td>
                              {[lead.city, lead.state, lead.country].filter(Boolean).join(', ') || '—'}
                            </td>
                            <td>
                              <span className={`badge ${
                                lead.crm_status === 'GOOD_LEAD_FOLLOW_UP' ? 'badge-success' : 
                                lead.crm_status === 'SALE_DONE' ? 'badge-success' : 
                                lead.crm_status === 'DID_NOT_CONNECT' ? 'badge-warning' : 'badge-error'
                              }`}>
                                {(lead.crm_status || '—').replace(/_/g, ' ')}
                              </span>
                            </td>
                            <td>
                              <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                                {lead.data_source ? `#${lead.data_source}` : '—'}
                              </span>
                            </td>
                            <td title={lead.crm_note || ''}>{lead.crm_note || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 3: Dashboard Overview */}
          {activeTab === 'dashboard' && (
            <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <h2 style={{ fontSize: '1.4rem' }}>CRM Performance Dashboard</h2>
              
              <div className="metrics-grid">
                <div className="metric-card">
                  <div className="metric-icon-box" style={{ backgroundColor: 'var(--accent-light)', color: 'var(--accent-color)' }}>📈</div>
                  <div className="metric-info">
                    <span className="metric-value">{leadsDb.length}</span>
                    <span className="metric-label">Total Leads</span>
                  </div>
                </div>
                <div className="metric-card">
                  <div className="metric-icon-box" style={{ backgroundColor: 'var(--success-light)', color: 'var(--success-color)' }}>🤝</div>
                  <div className="metric-info">
                    <span className="metric-value">
                      {leadsDb.filter(l => l.crm_status === 'SALE_DONE').length}
                    </span>
                    <span className="metric-label">Sales Won</span>
                  </div>
                </div>
                <div className="metric-card">
                  <div className="metric-icon-box" style={{ backgroundColor: 'var(--warning-light)', color: 'var(--warning-color)' }}>⚡</div>
                  <div className="metric-info">
                    <span className="metric-value">
                      {leadsDb.filter(l => l.crm_status === 'GOOD_LEAD_FOLLOW_UP').length}
                    </span>
                    <span className="metric-label">Follow-ups Active</span>
                  </div>
                </div>
                <div className="metric-card">
                  <div className="metric-icon-box" style={{ backgroundColor: 'var(--error-light)', color: 'var(--error-color)' }}>⚠️</div>
                  <div className="metric-info">
                    <span className="metric-value">
                      {leadsDb.filter(l => l.crm_status === 'BAD_LEAD').length}
                    </span>
                    <span className="metric-label">Bad Leads</span>
                  </div>
                </div>
              </div>

              <div className="glass-container" style={{ padding: '40px', textAlign: 'center' }}>
                <h3>Quick Database Status</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '8px' }}>
                  {leadsDb.length > 0 ? (
                    `Your CRM database is active and currently hosting ${leadsDb.length} records in state. Use the sidebar to import more or manage them.`
                  ) : (
                    'Your database is empty. Go to Lead Sources and upload a CSV file to begin.'
                  )}
                </p>
              </div>
            </div>
          )}

          {/* Render toast alerts for mock operations */}
          {tabMessage && (
            <div style={{
              position: 'fixed',
              bottom: '30px',
              right: '30px',
              backgroundColor: 'var(--success-color)',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '8px',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 1000,
              fontSize: '0.9rem',
              fontWeight: 600,
              animation: 'spin 0.2s ease-out'
            }}>
              {tabMessage}
            </div>
          )}

          {/* Tab 4: Ad Accounts */}
          {activeTab === 'ad-accounts' && (
            <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <h2 style={{ fontSize: '1.4rem' }}>Connect Ad Accounts</h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                {adAccounts.map(acc => (
                  <div key={acc.id} className="glass-container" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '2rem' }}>{acc.icon}</span>
                        <div>
                          <h3 style={{ fontSize: '1.1rem' }}>{acc.name}</h3>
                          <span className={`badge ${acc.status === 'Connected' ? 'badge-success' : 'badge-error'}`} style={{ marginTop: '4px' }}>
                            {acc.status}
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={() => toggleAdAccountConnection(acc.id)}
                        className={`btn ${acc.status === 'Connected' ? 'btn-secondary' : 'btn-primary'}`}
                        style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                      >
                        {acc.status === 'Connected' ? 'Disconnect' : 'Connect'}
                      </button>
                    </div>

                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '14px', display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Leads Tracked (30 days):</span>
                      <strong style={{ color: 'var(--accent-color)' }}>{acc.leadCount} leads</strong>
                    </div>
                  </div>
                ))}
              </div>

              {/* Mock Charts Box */}
              <div className="glass-container" style={{ padding: '30px', textAlign: 'center' }}>
                <h3 style={{ marginBottom: '10px' }}>Lead Acquisition Source Trends</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
                  Visualization of incoming leads synchronized from active ad networks.
                </p>
                <div style={{ height: '200px', backgroundColor: 'var(--bg-input)', borderRadius: '8px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', padding: '20px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', width: '20%' }}>
                    <div style={{ height: '140px', width: '100%', background: 'linear-gradient(to top, var(--accent-color), #f43f5e)', borderRadius: '4px' }}></div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Meta Ads (61%)</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', width: '20%' }}>
                    <div style={{ height: '90px', width: '100%', background: 'linear-gradient(to top, #3b82f6, #06b6d4)', borderRadius: '4px' }}></div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>Google Ads (39%)</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', width: '20%' }}>
                    <div style={{ height: '10px', width: '100%', backgroundColor: 'var(--border-color)', borderRadius: '4px' }}></div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>TikTok Ads (0%)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 5: WhatsApp Account */}
          {activeTab === 'whatsapp' && (
            <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <h2 style={{ fontSize: '1.4rem' }}>WhatsApp Business Integration</h2>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
                {/* QR Code Connect Panel */}
                <div className="glass-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', justifyContent: 'center', padding: '40px' }}>
                  <div style={{ width: '140px', height: '140px', padding: '8px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 0 15px rgba(16, 185, 129, 0.2)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: '100%', height: '100%', background: 'repeating-conic-gradient(from 45deg, #000 0% 25%, #fff 0% 50%) 50% / 20px 20px', opacity: 0.85 }}></div>
                    <div style={{ position: 'absolute', top: '10%', left: '5%', right: '5%', height: '3px', backgroundColor: 'var(--success-color)', boxShadow: '0 0 8px var(--success-color)' }}></div>
                  </div>
                  <div style={{ textAlign: 'center', marginTop: '8px' }}>
                    <h3 style={{ fontSize: '1.1rem' }}>Scan QR to Connect API</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px' }}>
                      Open WhatsApp on your mobile, tap Menu or Settings &gt; Linked Devices, and scan this code.
                    </p>
                  </div>
                  <span className="badge badge-warning">Waiting for Scan</span>
                </div>

                {/* Templates Manager */}
                <div className="glass-container" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <h3 style={{ fontSize: '1.1rem' }}>Pre-Approved Message Templates</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    Trigger automated greeting/follow-up flows directly into mapped contacts.
                  </p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
                    <div style={{ padding: '12px', backgroundColor: 'var(--bg-input)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <strong style={{ fontSize: '0.8rem' }}>welcome_lead_intro</strong>
                        <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>Active</span>
                      </div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                        "Hi name, welcome to GrowEasy! Our sales agent lead_owner will get in touch with you shortly..."
                      </p>
                      <button 
                        onClick={() => showTabMessage('Sample Welcome Message sent to mock queue!')}
                        className="btn btn-secondary" 
                        style={{ padding: '4px 8px', fontSize: '0.7rem', marginTop: '8px' }}
                      >
                        Send Test Message
                      </button>
                    </div>

                    <div style={{ padding: '12px', backgroundColor: 'var(--bg-input)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <strong style={{ fontSize: '0.8rem' }}>followup_property_detail</strong>
                        <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>Active</span>
                      </div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                        "Hello name, we noticed you are interested in property_type project. Here are the brochures..."
                      </p>
                      <button 
                        onClick={() => showTabMessage('Sample Follow-up Brochure sent to mock queue!')}
                        className="btn btn-secondary" 
                        style={{ padding: '4px 8px', fontSize: '0.7rem', marginTop: '8px' }}
                      >
                        Send Test Message
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 6: Tele Calling */}
          {activeTab === 'tele-calling' && (
            <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <h2 style={{ fontSize: '1.4rem' }}>Calling Agents & Dialer Status</h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                {callingAgents.map((agent, i) => (
                  <div key={i} className="metric-card" style={{ justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                      <div className="profile-avatar" style={{ background: agent.status === 'Offline' ? '#64748b' : agent.status === 'On Call' ? 'var(--error-color)' : 'var(--success-color)' }}>
                        {agent.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <strong style={{ fontSize: '0.9rem' }}>{agent.name}</strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Calls today: {agent.callsMade}</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                      <span className={`badge ${
                        agent.status === 'Available' ? 'badge-success' : 
                        agent.status === 'On Call' ? 'badge-error' : 'badge-warning'
                      }`} style={{ fontSize: '0.65rem' }}>
                        {agent.status}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-light)' }}>Avg: {agent.avgDuration}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Calling Dialer Dashboard mockup */}
              <div className="glass-container">
                <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Dialer Performance Today</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', textAlign: 'center', marginBottom: '20px' }}>
                  <div style={{ padding: '16px', backgroundColor: 'var(--bg-input)', borderRadius: '8px' }}>
                    <h4 style={{ fontSize: '1.5rem', color: 'var(--accent-color)' }}>98 calls</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Outbound Dials</span>
                  </div>
                  <div style={{ padding: '16px', backgroundColor: 'var(--bg-input)', borderRadius: '8px' }}>
                    <h4 style={{ fontSize: '1.5rem', color: 'var(--success-color)' }}>74%</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Connection Rate</span>
                  </div>
                  <div style={{ padding: '16px', backgroundColor: 'var(--bg-input)', borderRadius: '8px' }}>
                    <h4 style={{ fontSize: '1.5rem', color: '#4f46e5' }}>3.2 hrs</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Speaking Time</span>
                  </div>
                </div>

                <div style={{ padding: '12px', border: '1px solid var(--border-color)', borderRadius: '8px', fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span><strong>Did you know?</strong> Connect an inbound lead spreadsheet under Lead Sources to assign follow-up tasks to callers.</span>
                  <button onClick={() => setActiveTab('import')} className="btn btn-primary" style={{ padding: '4px 8px', fontSize: '0.7rem' }}>
                    Import CSV
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab 7: CRM Fields */}
          {activeTab === 'crm-fields' && (
            <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <h2 style={{ fontSize: '1.4rem' }}>CRM Target Schema Structure</h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Map CSV files dynamically to these fields. Register custom fields below.
                  </p>
                </div>
              </div>

              {/* Master Schema Table */}
              <div className="glass-container" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <h3 style={{ fontSize: '1.1rem' }}>Standard Fields (Fixed Targets)</h3>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Field Key</th>
                        <th>DataType</th>
                        <th>Constraints / Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>created_at</td>
                        <td><span className="badge" style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)', color: '#4f46e5' }}>Date</span></td>
                        <td>Lead creation date. Standardized to ISO string. Must be parseable by JavaScript.</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>name</td>
                        <td><span className="badge" style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)', color: '#4f46e5' }}>Text</span></td>
                        <td>Cleansed full name. Joins split columns like First & Last Name automatically.</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>email</td>
                        <td><span className="badge" style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)', color: '#4f46e5' }}>Text</span></td>
                        <td>Primary email address. Secondary emails are appended to crm_note.</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>mobile_without_country_code</td>
                        <td><span className="badge" style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)', color: '#4f46e5' }}>Number</span></td>
                        <td>Phone number excluding dialing codes, spaces, or dashes.</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>crm_status</td>
                        <td><span className="badge badge-warning">Enum</span></td>
                        <td>Strictly restricted to: <code>GOOD_LEAD_FOLLOW_UP</code>, <code>DID_NOT_CONNECT</code>, <code>BAD_LEAD</code>, <code>SALE_DONE</code>.</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>data_source</td>
                        <td><span className="badge badge-warning">Enum</span></td>
                        <td>Must match: <code>leads_on_demand</code>, <code>meridian_tower</code>, <code>eden_park</code>, <code>varah_swamy</code>, <code>sarjapur_plots</code>.</td>
                      </tr>
                      <tr>
                        <td style={{ fontWeight: 600, color: 'var(--text-main)' }}>crm_note</td>
                        <td><span className="badge" style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)', color: '#4f46e5' }}>Text</span></td>
                        <td>Combined overflow notes, alternative emails/phones, and agent remarks.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Custom Fields section */}
                <h3 style={{ fontSize: '1.1rem', marginTop: '10px' }}>Custom Fields (Added in Workspace)</h3>
                {customFields.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No custom fields added yet.</p>
                ) : (
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Field Key</th>
                          <th>DataType</th>
                          <th>Constraints / Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customFields.map((field, idx) => (
                          <tr key={idx}>
                            <td style={{ fontWeight: 600, color: 'var(--accent-color)' }}>{field.name}</td>
                            <td><span className="badge" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success-color)' }}>{field.type}</span></td>
                            <td>{field.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Add Custom Field Form */}
                <form onSubmit={handleAddCustomField} style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <strong style={{ fontSize: '0.9rem' }}>Register New Custom Field</strong>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Field Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. spouse_name" 
                        value={newFieldName}
                        onChange={(e) => setNewFieldName(e.target.value)}
                        style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }}
                        required
                      />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Field Type</label>
                      <select 
                        value={newFieldType}
                        onChange={(e) => setNewFieldType(e.target.value)}
                        style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)', cursor: 'pointer' }}
                      >
                        <option value="Text">Text</option>
                        <option value="Number">Number</option>
                        <option value="Date">Date</option>
                        <option value="Boolean">Boolean</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', gridColumn: 'span 2' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 600 }}>Field Description</label>
                      <input 
                        type="text" 
                        placeholder="Explain constraints or purpose of this field..." 
                        value={newFieldDesc}
                        onChange={(e) => setNewFieldDesc(e.target.value)}
                        style={{ padding: '10px', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)', color: 'var(--text-main)' }}
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '8px 16px', fontSize: '0.85rem' }}>
                    Add CRM Field
                  </button>
                </form>
              </div>
            </div>
          )}

        </section>
      </main>
    </div>
  );
}
