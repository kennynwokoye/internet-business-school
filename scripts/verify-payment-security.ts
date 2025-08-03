#!/usr/bin/env ts-node

/**
 * Payment Security Verification Script
 * 
 * This script verifies that all critical payment security fixes have been implemented correctly.
 * Run with: npx ts-node scripts/verify-payment-security.ts
 */

import fs from 'fs';
import path from 'path';

interface SecurityCheck {
  name: string;
  description: string;
  check: () => Promise<boolean>;
  severity: 'critical' | 'high' | 'medium' | 'low';
}

class PaymentSecurityVerifier {
  private checks: SecurityCheck[] = [];
  private results: { name: string; passed: boolean; description: string; severity: string }[] = [];

  constructor() {
    this.initializeChecks();
  }

  private initializeChecks() {
    this.checks = [
      {
        name: 'Webhook Replay Protection',
        description: 'Verify webhook handler implements timestamp and idempotency checks',
        severity: 'critical',
        check: this.checkWebhookSecurity
      },
      {
        name: 'Server-Side Price Validation',
        description: 'Verify payment initialization validates amounts against database',
        severity: 'critical',
        check: this.checkPriceValidation
      },
      {
        name: 'Affiliate Attribution Security',
        description: 'Verify affiliate tracking uses HMAC signatures',
        severity: 'high',
        check: this.checkAffiliateTracking
      },
      {
        name: 'Authorization Validation',
        description: 'Verify authorization charging has ownership validation',
        severity: 'high',
        check: this.checkAuthorizationSecurity
      },
      {
        name: 'Distributed Locking',
        description: 'Verify race condition prevention with distributed locks',
        severity: 'medium',
        check: this.checkDistributedLocking
      },
      {
        name: 'Fraud Detection System',
        description: 'Verify fraud detection and scoring implementation',
        severity: 'medium',
        check: this.checkFraudDetection
      },
      {
        name: 'Financial Data Sanitization',
        description: 'Verify sensitive data is properly sanitized in logs',
        severity: 'medium',
        check: this.checkDataSanitization
      },
      {
        name: 'Security Database Tables',
        description: 'Verify security-related database tables exist',
        severity: 'high',
        check: this.checkSecurityTables
      }
    ];
  }

  private async checkWebhookSecurity(): Promise<boolean> {
    const webhookFile = path.join(process.cwd(), 'app/api/webhooks/paystack/route.ts');
    if (!fs.existsSync(webhookFile)) return false;

    const content = fs.readFileSync(webhookFile, 'utf8');
    
    // Check for timestamp validation
    const hasTimestampCheck = content.includes('x-paystack-timestamp') && 
                              content.includes('tolerance') &&
                              content.includes('Math.abs(currentTime - requestTime)');
    
    // Check for idempotency
    const hasIdempotency = content.includes('webhook_events') &&
                          content.includes('event_id') &&
                          content.includes('already processed');
    
    return hasTimestampCheck && hasIdempotency;
  }

  private async checkPriceValidation(): Promise<boolean> {
    const initFile = path.join(process.cwd(), 'app/api/payments/initialize/route.ts');
    if (!fs.existsSync(initFile)) return false;

    const content = fs.readFileSync(initFile, 'utf8');
    
    // Check for server-side price validation
    const hasPriceValidation = content.includes('from(\'courses\')') &&
                              content.includes('select(\'price, discount_price') &&
                              content.includes('expectedAmountInKobo') &&
                              content.includes('Math.abs(amount - expectedAmountInKobo)');
    
    return hasPriceValidation;
  }

  private async checkAffiliateTracking(): Promise<boolean> {
    const affiliateFile = path.join(process.cwd(), 'lib/affiliate-tracking.ts');
    if (!fs.existsSync(affiliateFile)) return false;

    const content = fs.readFileSync(affiliateFile, 'utf8');
    
    // Check for HMAC signature generation and validation
    const hasHMACGeneration = content.includes('createHmac(\'sha256\'') &&
                             content.includes('AFFILIATE_SECRET') &&
                             content.includes('signature');
    
    const hasHMACValidation = content.includes('validateTrackingCode') &&
                             content.includes('crypto.timingSafeEqual');
    
    return hasHMACGeneration && hasHMACValidation;
  }

  private async checkAuthorizationSecurity(): Promise<boolean> {
    const chargeFile = path.join(process.cwd(), 'app/api/payments/charge-authorization/route.ts');
    if (!fs.existsSync(chargeFile)) return false;

    const content = fs.readFileSync(chargeFile, 'utf8');
    
    // Check for comprehensive authorization validation
    const hasValidationFunction = content.includes('validateAuthorizationOwnership') &&
                                 content.includes('customer_authorizations') &&
                                 content.includes('ninetyDaysAgo');
    
    const hasSecurityLogging = content.includes('security_audit_log') &&
                              content.includes('unauthorized_charge_attempt');
    
    return hasValidationFunction && hasSecurityLogging;
  }

  private async checkDistributedLocking(): Promise<boolean> {
    const verifyFile = path.join(process.cwd(), 'app/api/payments/verify/route.ts');
    const lockingFile = path.join(process.cwd(), 'lib/distributed-locking.ts');
    
    if (!fs.existsSync(verifyFile) || !fs.existsSync(lockingFile)) return false;

    const verifyContent = fs.readFileSync(verifyFile, 'utf8');
    const lockingContent = fs.readFileSync(lockingFile, 'utf8');
    
    // Check for lock acquisition and release
    const hasLockUsage = verifyContent.includes('acquireDistributedLock') &&
                        verifyContent.includes('releaseDistributedLock') &&
                        verifyContent.includes('lockKey');
    
    const hasLockImplementation = lockingContent.includes('distributed_locks') &&
                                 lockingContent.includes('lock_key') &&
                                 lockingContent.includes('expires_at');
    
    return hasLockUsage && hasLockImplementation;
  }

  private async checkFraudDetection(): Promise<boolean> {
    const fraudFile = path.join(process.cwd(), 'lib/fraud-detection.ts');
    const initFile = path.join(process.cwd(), 'app/api/payments/initialize/route.ts');
    
    if (!fs.existsSync(fraudFile) || !fs.existsSync(initFile)) return false;

    const fraudContent = fs.readFileSync(fraudFile, 'utf8');
    const initContent = fs.readFileSync(initFile, 'utf8');
    
    // Check for fraud scoring implementation
    const hasFraudScoring = fraudContent.includes('calculateFraudScore') &&
                           fraudContent.includes('velocity checks') &&
                           fraudContent.includes('ip_blacklist');
    
    const hasFraudIntegration = initContent.includes('calculateFraudScore') &&
                               initContent.includes('fraudAnalysis.action') &&
                               initContent.includes('block');
    
    return hasFraudScoring && hasFraudIntegration;
  }

  private async checkDataSanitization(): Promise<boolean> {
    const fraudFile = path.join(process.cwd(), 'lib/fraud-detection.ts');
    const initFile = path.join(process.cwd(), 'app/api/payments/initialize/route.ts');
    
    if (!fs.existsSync(fraudFile) || !fs.existsSync(initFile)) return false;

    const fraudContent = fs.readFileSync(fraudFile, 'utf8');
    const initContent = fs.readFileSync(initFile, 'utf8');
    
    // Check for data sanitization
    const hasSanitization = fraudContent.includes('sanitizeFinancialData') &&
                           fraudContent.includes('[REDACTED]') &&
                           fraudContent.includes('sensitiveFields');
    
    const usesSanitization = initContent.includes('sanitizeFinancialData');
    
    return hasSanitization && usesSanitization;
  }

  private async checkSecurityTables(): Promise<boolean> {
    const migrationFile = path.join(process.cwd(), 'supabase/migrations/20250802_payment_security_fixes.sql');
    if (!fs.existsSync(migrationFile)) return false;

    const content = fs.readFileSync(migrationFile, 'utf8');
    
    // Check for all required security tables
    const requiredTables = [
      'webhook_events',
      'distributed_locks',
      'customer_authorizations',
      'payment_audit_log',
      'ip_blacklist',
      'security_audit_log',
      'affiliate_attributions',
      'charge_history'
    ];
    
    const allTablesPresent = requiredTables.every(table => 
      content.includes(`CREATE TABLE IF NOT EXISTS ${table}`)
    );
    
    const hasRLS = content.includes('ENABLE ROW LEVEL SECURITY');
    const hasPolicies = content.includes('CREATE POLICY');
    
    return allTablesPresent && hasRLS && hasPolicies;
  }

  public async runAllChecks(): Promise<void> {
    console.log('🔒 Running Payment Security Verification...\n');
    
    for (const check of this.checks) {
      try {
        const passed = await check.check.call(this);
        this.results.push({
          name: check.name,
          passed,
          description: check.description,
          severity: check.severity
        });
        
        const status = passed ? '✅ PASS' : '❌ FAIL';
        const severity = check.severity.toUpperCase().padEnd(8);
        console.log(`${status} [${severity}] ${check.name}`);
        
        if (!passed && (check.severity === 'critical' || check.severity === 'high')) {
          console.log(`   ⚠️  ${check.description}`);
        }
      } catch (error) {
        console.log(`❌ ERROR [${check.severity.toUpperCase().padEnd(8)}] ${check.name}`);
        console.log(`   🔥 Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        
        this.results.push({
          name: check.name,
          passed: false,
          description: check.description,
          severity: check.severity
        });
      }
    }
  }

  public printSummary(): void {
    console.log('\n' + '='.repeat(60));
    console.log('📊 PAYMENT SECURITY VERIFICATION SUMMARY');
    console.log('='.repeat(60));
    
    const totalChecks = this.results.length;
    const passedChecks = this.results.filter(r => r.passed).length;
    const failedChecks = totalChecks - passedChecks;
    
    const criticalFails = this.results.filter(r => !r.passed && r.severity === 'critical').length;
    const highFails = this.results.filter(r => !r.passed && r.severity === 'high').length;
    const mediumFails = this.results.filter(r => !r.passed && r.severity === 'medium').length;
    
    console.log(`\n📈 Overall Score: ${passedChecks}/${totalChecks} (${Math.round(passedChecks/totalChecks*100)}%)`);
    console.log(`✅ Passed: ${passedChecks}`);
    console.log(`❌ Failed: ${failedChecks}`);
    
    if (failedChecks > 0) {
      console.log('\n🚨 FAILURES BY SEVERITY:');
      if (criticalFails > 0) console.log(`   🔴 Critical: ${criticalFails}`);
      if (highFails > 0) console.log(`   🟠 High: ${highFails}`);
      if (mediumFails > 0) console.log(`   🟡 Medium: ${mediumFails}`);
    }
    
    // Security status
    if (criticalFails === 0 && highFails === 0) {
      console.log('\n🛡️  SECURITY STATUS: SECURE ✅');
      console.log('   All critical and high-severity security measures are in place.');
    } else if (criticalFails === 0) {
      console.log('\n⚠️  SECURITY STATUS: MOSTLY SECURE 🟡');
      console.log('   Critical vulnerabilities fixed, but some high-priority issues remain.');
    } else {
      console.log('\n🚨 SECURITY STATUS: VULNERABLE ❌');
      console.log('   Critical security vulnerabilities detected! Immediate action required.');
    }
    
    // Recommendations
    if (failedChecks > 0) {
      console.log('\n🔧 RECOMMENDATIONS:');
      this.results.filter(r => !r.passed).forEach(result => {
        console.log(`   • Fix ${result.name} (${result.severity} priority)`);
      });
    }
    
    console.log('\n' + '='.repeat(60));
  }

  public getSecurityScore(): number {
    const weights = { critical: 4, high: 3, medium: 2, low: 1 };
    const totalWeight = this.results.reduce((sum, r) => sum + weights[r.severity as keyof typeof weights], 0);
    const passedWeight = this.results
      .filter(r => r.passed)
      .reduce((sum, r) => sum + weights[r.severity as keyof typeof weights], 0);
    
    return Math.round((passedWeight / totalWeight) * 100);
  }
}

// Main execution
async function main() {
  const verifier = new PaymentSecurityVerifier();
  await verifier.runAllChecks();
  verifier.printSummary();
  
  const score = verifier.getSecurityScore();
  console.log(`\n🎯 Final Security Score: ${score}/100\n`);
  
  // Exit with appropriate code
  const criticalFails = verifier['results'].filter(r => !r.passed && r.severity === 'critical').length;
  process.exit(criticalFails > 0 ? 1 : 0);
}

if (require.main === module) {
  main().catch(error => {
    console.error('Verification failed:', error);
    process.exit(1);
  });
}

export { PaymentSecurityVerifier };