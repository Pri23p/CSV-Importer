import dotenv from 'dotenv';
import { mapRecordsWithAI } from './services/ai.service.js';

// Load environment variables
dotenv.config();

// Scenario A: Simulating a Facebook Lead Export (contains facebook specific fields, split names, and phone codes)
const fbHeaders = [
  "created_time",
  "first_name",
  "last_name",
  "email_address",
  "phone_number",
  "company_name",
  "ad_name",
  "fb_page_id",
  "lead_quality"
];

const fbRows = [
  {
    "created_time": "2026-07-10T12:00:00+0000",
    "first_name": "Alexander",
    "last_name": "Hamilton",
    "email_address": "alex.hamilton@us.gov",
    "phone_number": "+1 (555) 123-4567",
    "company_name": "Treasury Corp",
    "ad_name": "RealEstate_Planners_2026",
    "fb_page_id": "981247192",
    "lead_quality": "High"
  },
  {
    "created_time": "2026-07-11T13:30:15+0000",
    "first_name": "George",
    "last_name": "Washington",
    "email_address": "george.w@mountvernon.org",
    "phone_number": "+1-555-987-6543",
    "company_name": "Independence Inc",
    "ad_name": "Eden_Park_Plot_Promo",
    "fb_page_id": "981247192",
    "lead_quality": "Contacted"
  }
];

// Scenario B: Simulating a Messy Manually Created Excel Sheet (missing headers, unstructured contact details, multiple numbers)
const messyHeaders = [
  "Creation Date",
  "Full Name",
  "Mail Address",
  "Contact Info",
  "Location Details",
  "Status Info",
  "Comments"
];

const messyRows = [
  {
    "Creation Date": "12 July 2026 10:45 AM",
    "Full Name": "Amit Kumar Sharma",
    "Mail Address": "amit.sharma@gmail.com; amit.work@startup.in",
    "Contact Info": "+91 99999 88888 / +91 99999 77777",
    "Location Details": "Sarjapur Road, Bangalore, Karnataka, India",
    "Status Info": "interested in booking",
    "Comments": "Client wants to visit the site tomorrow at 4 PM. Also asked about 3BHK flat size."
  },
  {
    "Creation Date": "invalid_date_format",
    "Full Name": "No Contact Info Lead",
    "Mail Address": "",
    "Contact Info": "",
    "Location Details": "Mumbai",
    "Status Info": "Not Dialed",
    "Comments": "This record has no email and no mobile number, it should be skipped under mandatory rules."
  }
];

async function runTestScenario(name: string, headers: string[], rows: any[]) {
  console.log(`\n==================================================`);
  console.log(`Running Mapping Test for: ${name}`);
  console.log(`==================================================`);
  
  try {
    const result = await mapRecordsWithAI(headers, rows, (progress) => {
      console.log(`Progress: Batch ${progress.currentBatch}/${progress.totalBatches} (${progress.processed}/${progress.total} rows)`);
    });
    
    console.log("Extraction Stats:", JSON.stringify(result.stats, null, 2));
    console.log("Mapped Records Results:");
    result.records.forEach((record, index) => {
      console.log(`\n--- Input Row #${index + 1} (Status: ${record.status}) ---`);
      if (record.status === 'skipped') {
        console.log(`Skip Reason: ${record.skipReason}`);
      } else {
        console.log(JSON.stringify(record.record, null, 2));
      }
    });
  } catch (error) {
    console.error(`Scenario failed:`, error);
  }
}

async function main() {
  await runTestScenario("Facebook Lead Export (Split Names, Dial Code Parsing)", fbHeaders, fbRows);
  await runTestScenario("Messy Manual Excel Sheet (Merged Emails/Mobiles, Missing Values, Skipped Row)", messyHeaders, messyRows);
}

main();
