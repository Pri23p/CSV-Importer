import dotenv from 'dotenv';
import { mapRecordsWithAI } from './services/ai.service.js';

// Load environment variables
dotenv.config();

const headers = [
  "created_at",
  "name",
  "email",
  "country_code",
  "mobile_without_country_code",
  "company",
  "city",
  "state",
  "country",
  "lead_owner",
  "crm_status",
  "crm_note",
  "data_source",
  "possession_time",
  "description"
];

const rows = [
  {
    "created_at": "2026-05-13 14:20:48",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "country_code": "+91",
    "mobile_without_country_code": "9876543210",
    "company": "GrowEasy",
    "city": "Mumbai",
    "state": "Maharashtra",
    "country": "India",
    "lead_owner": "test@gmail.com",
    "crm_status": "GOOD_LEAD_FOLLOW_UP",
    "crm_note": "Client is asking to reschedule demo",
    "data_source": "",
    "possession_time": "",
    "description": ""
  },
  {
    "created_at": "2026-05-13 14:25:30",
    "name": "Sarah Johnson",
    "email": "sarah.johnson@example.com",
    "country_code": "+91",
    "mobile_without_country_code": "9876543211",
    "company": "Tech Solutions",
    "city": "Bangalore",
    "state": "Karnataka",
    "country": "India",
    "lead_owner": "test@gmail.com",
    "crm_status": "DID_NOT_CONNECT",
    "crm_note": "Person was busy, will try again next week",
    "data_source": "",
    "possession_time": "",
    "description": ""
  },
  {
    "created_at": "2026-05-13 14:30:15",
    "name": "Rajesh Patel",
    "email": "rajesh.patel@example.com",
    "country_code": "+91",
    "mobile_without_country_code": "9876543212",
    "company": "Startup Inc",
    "city": "Delhi",
    "state": "Delhi",
    "country": "India",
    "lead_owner": "test@gmail.com",
    "crm_status": "BAD_LEAD",
    "crm_note": "Not interested in our services",
    "data_source": "",
    "possession_time": "",
    "description": ""
  },
  {
    "created_at": "2026-05-13 14:35:22",
    "name": "Priya Singh",
    "email": "priya.singh@example.com",
    "country_code": "+91",
    "mobile_without_country_code": "9876543213",
    "company": "Enterprise Corp",
    "city": "Pune",
    "state": "Maharashtra",
    "country": "India",
    "lead_owner": "test@gmail.com",
    "crm_status": "SALE_DONE",
    "crm_note": "Deal closed, onboarding in progress",
    "data_source": "",
    "possession_time": "",
    "description": ""
  }
];

async function main() {
  console.log("Starting mapping with AI...");
  try {
    const result = await mapRecordsWithAI(headers, rows, (progress) => {
      console.log(`Progress: ${progress.processed}/${progress.total} records processed...`);
    });
    console.log("MAPPING COMPLETED SUCCESSFULLY!");
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("Mapping failed:", error);
  }
}

main();
