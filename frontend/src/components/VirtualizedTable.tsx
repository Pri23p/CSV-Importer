'use client';

import { useState, useRef } from 'react';

/**
 * High-performance virtualized table component.
 * Renders only the visible rows to handle very large datasets without lagging the browser.
 */
export default function VirtualizedTable({ 
  headers, 
  rows, 
  rowHeight = 48, 
  containerHeight = 440, 
  renderRow,
  showRowNumbers = true
}) {
  const containerRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);

  const totalRows = rows.length;
  const totalHeight = totalRows * rowHeight;

  const handleScroll = (e) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  // Calculate visible indices with safety buffers (5 rows above and below)
  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - 5);
  const endIndex = Math.min(totalRows - 1, Math.ceil((scrollTop + containerHeight) / rowHeight) + 5);

  const visibleRows = [];
  for (let i = startIndex; i <= endIndex; i++) {
    visibleRows.push({ index: i, data: rows[i] });
  }

  const columnsCount = showRowNumbers ? headers.length + 1 : headers.length;

  return (
    <div 
      ref={containerRef}
      onScroll={handleScroll}
      style={{ 
        height: `${containerHeight}px`, 
        overflowY: 'auto', 
        overflowX: 'auto',
        position: 'relative',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--border-radius-md)',
        backgroundColor: 'var(--bg-card)'
      }}
    >
      <div style={{ height: `${totalHeight + 48}px`, width: '100%', position: 'relative' }}>
        <table className="custom-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              {showRowNumbers && <th style={{ width: '60px' }}>#</th>}
              {headers.map((h, i) => (
                <th key={i}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Top padding spacer to translate rows to visible position */}
            {startIndex > 0 && (
              <tr style={{ height: `${startIndex * rowHeight}px` }}>
                <td colSpan={columnsCount} style={{ padding: 0, border: 'none', height: `${startIndex * rowHeight}px` }}></td>
              </tr>
            )}

            {/* Rendered visible rows */}
            {visibleRows.map(({ index, data }) => (
              <tr key={index} style={{ height: `${rowHeight}px` }}>
                {showRowNumbers && (
                  <td style={{ fontWeight: 600, color: 'var(--text-light)', width: '60px' }}>
                    {index + 1}
                  </td>
                )}
                {renderRow(data, index)}
              </tr>
            ))}

            {/* Bottom padding spacer to translate rows to visible position */}
            {totalRows - endIndex - 1 > 0 && (
              <tr style={{ height: `${(totalRows - endIndex - 1) * rowHeight}px` }}>
                <td colSpan={columnsCount} style={{ padding: 0, border: 'none', height: `${(totalRows - endIndex - 1) * rowHeight}px` }}></td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
