import React from 'react';
import { render, screen } from '@testing-library/react';
import ProcessIndicator from '../src/components/ProcessIndicator';
import '@testing-library/jest-dom';

describe('ProcessIndicator Component', () => {
  it('should render loading header and text', () => {
    render(<ProcessIndicator progressInfo={{ currentBatch: 0, totalBatches: 0, processed: 0, total: 0 }} />);
    
    expect(screen.getByText('AI Extracting Leads...')).toBeInTheDocument();
    expect(screen.getByText(/Our AI model is currently parsing/i)).toBeInTheDocument();
  });

  it('should render batch progress metrics and computed percentage', () => {
    const progressInfo = {
      currentBatch: 2,
      totalBatches: 5,
      processed: 20,
      total: 50
    };
    
    render(<ProcessIndicator progressInfo={progressInfo} />);
    
    // Percentage = (20/50)*100 = 40%
    expect(screen.getByText('Batch 2 of 5')).toBeInTheDocument();
    expect(screen.getByText('40%')).toBeInTheDocument();
    expect(screen.getByText('Processed 20 of 50 rows')).toBeInTheDocument();
    expect(screen.getByText('Active Mapping')).toBeInTheDocument();
  });
});
