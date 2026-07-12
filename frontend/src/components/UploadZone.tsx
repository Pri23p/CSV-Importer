'use client';

import { useState, useRef } from 'react';

export default function UploadZone({ onUploadSuccess, onError }) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Drag and drop event handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      await uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = async (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      await uploadFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  const uploadFile = async (file) => {
    // Validate file type
    if (!file.name.endsWith('.csv')) {
      onError('Invalid file format. Please upload a .csv file.');
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      onError('File too large. Maximum size is 5MB.');
      return;
    }

    setIsLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    const activeToken = localStorage.getItem('groweasy_crm_token');
    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${activeToken || ''}`
        },
        body: formData,
      });

      if (!response.ok) {
        let errorMsg = 'Failed to upload and parse CSV.';
        try {
          const errorData = await response.json();
          errorMsg = errorData.error || errorMsg;
        } catch {
          errorMsg = `Server Error: ${response.statusText || 'Internal Server Error'} (${response.status})`;
        }
        throw new Error(errorMsg);
      }

      const result = await response.json();
      onUploadSuccess(result);
    } catch (err) {
      console.error(err);
      onError(err.message || 'Server connection error. Make sure the backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to download a test CSV file
  const downloadSampleTemplate = () => {
    const csvContent = 
      "Full Name,Contact Detail,Mail Address,Company Name,Location,Status Info,Details,Creation Date\n" +
      "John Doe,9876543210 (India),john.doe@example.com,GrowEasy,Mumbai,GOOD_LEAD_FOLLOW_UP,Client asked to reschedule,2026-05-13 14:20:48\n" +
      "Sarah Johnson,+91 98765 43211,sarah.johnson@example.com; secondary@example.com,Tech Solutions,Bangalore,Not Dialed,Person was busy. Try next week,2026-05-13 14:25:30\n" +
      "Rajesh Patel,,rajesh.patel@example.com,Startup Inc,Delhi,bad_lead,Not interested,2026-05-13 14:30:15\n" +
      "Priya Singh,+91-9876543213,,Enterprise Corp,Pune,deal closed,Deal closed onboarding in progress,2026-05-13 14:35:22\n" +
      "Invalid Record Example,,,,,Qualified,,2026-05-13 15:00:00\n" + // This should be skipped (no email or mobile)
      "David Smith,+1 (555) 019-2834,david.smith@example.com,Global Corp,New York,sale done,Wants 5 licenses,2026-07-01 10:00:00\n";

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "groweasy_messy_leads_sample.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="glass-container">
      <div 
        className={`upload-zone-wrapper ${isDragActive ? 'drag-active' : ''}`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
      >
        <input 
          ref={fileInputRef}
          type="file" 
          className="file-input" 
          accept=".csv"
          onChange={handleChange}
          disabled={isLoading}
        />
        
        <div className="upload-icon">
          {isLoading ? (
            <svg style={{ animation: 'spin 1s linear infinite' }} width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
          ) : (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
            </svg>
          )}
        </div>

        <h3 className="upload-title">
          {isLoading ? 'Parsing CSV File...' : 'Drop your CSV file here'}
        </h3>
        <p className="upload-subtitle">
          {isLoading ? 'Reading rows and structural layout...' : 'or click to browse files'}
        </p>

        <span className="badge" style={{ backgroundColor: 'var(--accent-light)', color: 'var(--accent-color)', marginBottom: '20px' }}>
          Supported file: .csv (max 5MB)
        </span>

        <p className="upload-meta">
          <strong>Intelligent Processing:</strong> Columns will automatically be mapped using AI.
          You don't need fixed header names! Feel free to download our pre-made messy template to test.
        </p>
      </div>

      <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'center' }}>
        <button 
          onClick={downloadSampleTemplate} 
          className="btn btn-secondary"
          style={{ width: '100%', maxWidth: '300px' }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
          </svg>
          Download Sample CSV Template
        </button>
      </div>
    </div>
  );
}
