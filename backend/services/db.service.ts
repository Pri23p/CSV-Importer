import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Store the SQLite database in the backend directory
const dbPath = path.resolve(__dirname, '../crm_leads.db');
let db: DatabaseSync | null = null;

export interface CRMLead {
  created_at: string;
  name: string | null;
  email: string | null;
  country_code: string | null;
  mobile_without_country_code: string | null;
  company: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  lead_owner: string | null;
  crm_status: string | null;
  crm_note: string | null;
  data_source: string | null;
  possession_time: string | null;
  description: string | null;
}

export function initDatabase() {
  if (db) return;
  
  try {
    db = new DatabaseSync(dbPath);
    
    // Enable WAL mode for concurrency safety
    db.exec('PRAGMA journal_mode=WAL;');
    
    // Create table if not exists
    db.exec(`
      CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TEXT NOT NULL,
        name TEXT,
        email TEXT,
        country_code TEXT,
        mobile_without_country_code TEXT,
        company TEXT,
        city TEXT,
        state TEXT,
        country TEXT,
        lead_owner TEXT,
        crm_status TEXT,
        crm_note TEXT,
        data_source TEXT,
        possession_time TEXT,
        description TEXT
      );
    `);
    
    console.log(`Database initialized successfully at: ${dbPath}`);
  } catch (error) {
    console.error('Failed to initialize SQLite database:', error);
    throw error;
  }
}

export function insertLead(lead: CRMLead) {
  if (!db) initDatabase();
  if (!db) throw new Error('Database not initialized');

  const stmt = db.prepare(`
    INSERT INTO leads (
      created_at, name, email, country_code, mobile_without_country_code,
      company, city, state, country, lead_owner, crm_status, crm_note,
      data_source, possession_time, description
    ) VALUES (
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?
    )
  `);

  stmt.run(
    lead.created_at,
    lead.name || null,
    lead.email || null,
    lead.country_code || null,
    lead.mobile_without_country_code || null,
    lead.company || null,
    lead.city || null,
    lead.state || null,
    lead.country || null,
    lead.lead_owner || null,
    lead.crm_status || null,
    lead.crm_note || null,
    lead.data_source || null,
    lead.possession_time || null,
    lead.description || null
  );
}

export function getLeads(): CRMLead[] {
  if (!db) initDatabase();
  if (!db) throw new Error('Database not initialized');

  const stmt = db.prepare('SELECT * FROM leads ORDER BY id DESC');
  return stmt.all() as any[];
}

export function clearLeads() {
  if (!db) initDatabase();
  if (!db) throw new Error('Database not initialized');

  db.exec('DELETE FROM leads');
}
