import { describe, it } from 'node:test';
import assert from 'node:assert';
import { sanitizeRecord, buildPrompt, CRMRecord } from '../services/ai.service.js';

describe('AI Service - Unit Tests', () => {
  
  describe('sanitizeRecord()', () => {
    
    it('should pass valid records without modifications, converting dates to ISO format', () => {
      const record = {
        created_at: '2026-05-13 14:20:48',
        name: 'John Doe',
        email: 'john.doe@example.com',
        country_code: '+91',
        mobile_without_country_code: '9876543210',
        company: 'GrowEasy',
        city: 'Mumbai',
        state: 'Maharashtra',
        country: 'India',
        lead_owner: 'test@gmail.com',
        crm_status: 'GOOD_LEAD_FOLLOW_UP',
        crm_note: 'Notes here',
        data_source: 'leads_on_demand'
      };

      const result = sanitizeRecord(record);
      assert.strictEqual(result.status, 'success');
      assert.strictEqual(result.skip_reason, null);
      assert.ok(result.record);
      assert.strictEqual(result.record!.crm_status, 'GOOD_LEAD_FOLLOW_UP');
      assert.strictEqual(result.record!.data_source, 'leads_on_demand');
      assert.strictEqual(new Date(result.record!.created_at).toISOString(), new Date('2026-05-13 14:20:48').toISOString());
    });

    it('should format CRM status and data sources correctly if they are lowercase or have spaces', () => {
      const record = {
        email: 'john.doe@example.com',
        crm_status: 'good lead follow up',
        data_source: 'MERIDIAN TOWER'
      };

      const result = sanitizeRecord(record);
      assert.strictEqual(result.status, 'success');
      assert.ok(result.record);
      assert.strictEqual(result.record!.crm_status, 'GOOD_LEAD_FOLLOW_UP');
      assert.strictEqual(result.record!.data_source, 'meridian_tower');
    });

    it('should set invalid status and data source to null', () => {
      const record = {
        email: 'john@example.com',
        crm_status: 'NOT_A_STATUS',
        data_source: 'NOT_A_SOURCE'
      };

      const result = sanitizeRecord(record);
      assert.strictEqual(result.status, 'success');
      assert.ok(result.record);
      assert.strictEqual(result.record!.crm_status, null);
      assert.strictEqual(result.record!.data_source, null);
    });

    it('should skip the record if both email and mobile numbers are missing', () => {
      const record = {
        name: 'John Doe',
        company: 'GrowEasy'
      };

      const result = sanitizeRecord(record);
      assert.strictEqual(result.status, 'skipped');
      assert.match(result.skip_reason || '', /contains neither a valid email nor a mobile/);
      assert.strictEqual(result.record, null);
    });

    it('should succeed if only email is present and mobile is missing', () => {
      const record = {
        email: 'john@example.com'
      };

      const result = sanitizeRecord(record);
      assert.strictEqual(result.status, 'success');
      assert.ok(result.record);
      assert.strictEqual(result.record!.email, 'john@example.com');
    });

    it('should succeed if only mobile is present and email is missing', () => {
      const record = {
        mobile_without_country_code: '9876543210'
      };

      const result = sanitizeRecord(record);
      assert.strictEqual(result.status, 'success');
      assert.ok(result.record);
      assert.strictEqual(result.record!.mobile_without_country_code, '9876543210');
    });

    it('should fallback to current date if created_at is invalid or missing', () => {
      const record = {
        email: 'john@example.com',
        created_at: 'invalid-date'
      };

      const result = sanitizeRecord(record);
      assert.strictEqual(result.status, 'success');
      assert.ok(result.record);
      assert.ok(!isNaN(new Date(result.record!.created_at).getTime()));
    });
  });

  describe('buildPrompt()', () => {
    it('should include target headers and raw rows in the prompt', () => {
      const headers = ['Name', 'Phone', 'Mail'];
      const rows = [{ Name: 'Alice', Phone: '123', Mail: 'alice@test.com' }];

      const prompt = buildPrompt(headers, rows);
      assert.ok(prompt.includes(JSON.stringify(headers)));
      assert.ok(prompt.includes('Alice'));
      assert.ok(prompt.includes('TARGET CRM LEAD SCHEMA'));
    });
  });
});
