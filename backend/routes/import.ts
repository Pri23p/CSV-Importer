import express, { Request, Response } from 'express';
import multer from 'multer';
import papa from 'papaparse';
import { Readable } from 'node:stream';
import { mapRecordsWithAI } from '../services/ai.service.js';
import { initDatabase, insertLead, getLeads, clearLeads, CRMLead } from '../services/db.service.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Multer in-memory storage configuration
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

/**
 * Endpoint: GET /api/leads
 * Returns the list of leads persisted in the database.
 */
router.get('/leads', authMiddleware, (req: Request, res: Response) => {
  try {
    const leads = getLeads();
    return res.json({ success: true, leads });
  } catch (error: any) {
    console.error('Error fetching leads:', error);
    return res.status(500).json({ error: error.message || 'Failed to fetch leads' });
  }
});

/**
 * Endpoint: POST /api/leads/clear
 * Clears the persistent database.
 */
router.post('/leads/clear', authMiddleware, (req: Request, res: Response) => {
  try {
    clearLeads();
    return res.json({ success: true, message: 'Database successfully cleared.' });
  } catch (error: any) {
    console.error('Error clearing database:', error);
    return res.status(500).json({ error: error.message || 'Failed to clear database' });
  }
});

/**
 * Endpoint: POST /api/upload (Streaming Progress CSV Parser)
 * Accepts CSV, parses it in a memory-efficient stream, and returns headers and records.
 */
router.post('/upload', authMiddleware, upload.single('file'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Convert multer file buffer into a Node Readable Stream
    const csvStream = Readable.from(req.file.buffer);
    const parsedRows: any[] = [];
    let headers: string[] = [];

    // Parse the stream incrementally (streaming parsing)
    papa.parse(csvStream, {
      header: true,
      skipEmptyLines: true,
      step: (results) => {
        if (results.data) {
          parsedRows.push(results.data);
        }
        if (results.meta && results.meta.fields && headers.length === 0) {
          headers = results.meta.fields;
        }
      },
      complete: () => {
        // Fallback for headers if not parsed in meta
        const resolvedHeaders = headers.length > 0 
          ? headers 
          : (parsedRows.length > 0 ? Object.keys(parsedRows[0]) : []);

        return res.json({
          fileName: req.file!.originalname,
          sizeBytes: req.file!.size,
          headers: resolvedHeaders,
          rows: parsedRows
        });
      },
      error: (error) => {
        return res.status(500).json({ error: `Failed to stream parse CSV: ${error.message}` });
      }
    });
  } catch (error: any) {
    console.error('Upload route error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Endpoint: POST /api/confirm (Streaming progress via SSE)
 * Performs the AI-powered mapping, stores results in SQLite, and streams status updates.
 */
router.post('/confirm', authMiddleware, async (req: Request, res: Response) => {
  const { headers, rows, columnMappings } = req.body;

  if (!headers || !rows || !Array.isArray(rows)) {
    return res.status(400).json({ error: 'Invalid payload. Provide headers and rows.' });
  }

  // Setup Server-Sent Events headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders(); // Establish connection

  try {
    // Perform mapping with progress callback, passing through any manual overrides
    const result = await mapRecordsWithAI(headers, rows, (progress) => {
      // Send progress chunk
      res.write(`data: ${JSON.stringify({ type: 'progress', progress })}\n\n`);
    }, columnMappings);

    // Write successfully mapped records to SQLite Database
    if (result && result.records) {
      result.records.forEach((record) => {
        if (record.status === 'success' && record.record) {
          try {
            insertLead(record.record as CRMLead);
          } catch (dbErr) {
            console.error('Database insertion warning:', dbErr);
          }
        }
      });
    }

    // Send final completed event
    res.write(`data: ${JSON.stringify({ type: 'complete', result })}\n\n`);
    res.end();
  } catch (error: any) {
    console.error('Confirm route error:', error);
    res.write(`data: ${JSON.stringify({ type: 'error', error: error.message })}\n\n`);
    res.end();
  }
});

export default router;
