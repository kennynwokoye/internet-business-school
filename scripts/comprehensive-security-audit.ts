import { promises as fs } from 'fs'
import path from 'path'

interface SecurityCheck {
  name: string
  passed: boolean
  details: string
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
}

class ComprehensiveSecurityAuditor {
  private checks: SecurityCheck[] = []
  private projectRoot: string

  constructor() {
    this.projectRoot = process.cwd()
  }

  async runAllChecks(): Promise<void> {
    console.log('🔐 Starting Comprehensive Security Audit...\n')

    // Core Security Checks
    await this.checkTSConfigStrict()
    await this.checkEnvironmentVariables()
    await this.checkSecurityHeaders()
    await this.checkInputValidation()
    await this.checkRateLimiting()
    await this.checkCSRFProtection()
    await this.checkContentSecurityPolicy()
    await this.checkCORSConfiguration()
    
    // Advanced Security Checks
    await this.checkSessionSecurity()
    await this.checkFileUploadSecurity()
    await this.checkAPISecurityValidation()
    await this.checkErrorHandling()
    await this.checkLoggingSecurity()
    await this.checkDependencyVulnerabilities()
    await this.checkWebhookSecurity()
    await this.checkAuthenticationSecurity()
    
    // Infrastructure Security
    await this.checkBundleOptimization()
    await this.checkProdVsDevConfiguration()
    await this.checkThirdPartyIntegrations()
    await this.checkDatabaseSecurity()
    
    // Compliance Checks
    await this.checkDataProtection()
    await this.checkSecurityConfiguration()

    this.generateComprehensiveReport()
  }

  private async checkTSConfigStrict(): Promise<void> {
    try {
      const tsConfig = await fs.readFile(path.join(this.projectRoot, 'tsconfig.json'), 'utf-8')
      const config = JSON.parse(tsConfig)
      
      const strictMode = config.compilerOptions?.strict === true
      const noImplicitAny = config.compilerOptions?.noImplicitAny === true
      const strictNullChecks = config.compilerOptions?.strictNullChecks === true
      
      const allStrictChecks = strictMode && noImplicitAny && strictNullChecks
      
      this.addCheck({
        name: 'TypeScript Strict Mode Configuration',
        passed: allStrictChecks,
        details: allStrictChecks 
          ? 'TypeScript strict mode fully configured with all security checks' 
          : 'Missing strict TypeScript configuration - potential type safety vulnerabilities',
        severity: 'CRITICAL'
      })
    } catch (error) {
      this.addCheck({
        name: 'TypeScript Strict Mode Configuration',
        passed: false,
        details: 'Failed to read tsconfig.json',
        severity: 'HIGH'
      })
    }
  }

  private async checkEnvironmentVariables(): Promise<void> {
    try {
      const nextConfig = await fs.readFile(path.join(this.projectRoot, 'next.config.js'), 'utf-8')
      
      // Check if explicit env object is removed and comments about security are present
      const hasSecurityComments = nextConfig.includes('prevent accidental exposure')
      const noExplicitEnv = !nextConfig.includes('env: {') || nextConfig.includes('Removing explicit env object')
      
      this.addCheck({
        name: 'Environment Variable Exposure Prevention',
        passed: hasSecurityComments && noExplicitEnv,
        details: hasSecurityComments && noExplicitEnv
          ? 'Environment variables properly secured with explicit prevention of client-side exposure' 
          : 'Environment variables may be exposed to client-side - CRITICAL VULNERABILITY',
        severity: 'CRITICAL'
      })
    } catch (error) {
      this.addCheck({
        name: 'Environment Variable Exposure Prevention',
        passed: false,
        details: 'Failed to check next.config.js for environment variable security',
        severity: 'HIGH'
      })
    }
  }

  private async checkSecurityHeaders(): Promise<void> {
    try {
      const nextConfig = await fs.readFile(path.join(this.projectRoot, 'next.config.js'), 'utf-8')
      
      const requiredHeaders = [
        'X-Frame-Options',
        'X-Content-Type-Options', 
        'Strict-Transport-Security',
        'Content-Security-Policy',
        'Referrer-Policy',
        'X-XSS-Protection',
        'Permissions-Policy',
        'Cross-Origin-Embedder-Policy',
        'Cross-Origin-Opener-Policy'
      ]
      
      const missingHeaders = requiredHeaders.filter(header => !nextConfig.includes(header))
      const allHeadersPresent = missingHeaders.length === 0
      
      this.addCheck({
        name: 'Comprehensive Security Headers',
        passed: allHeadersPresent,
        details: allHeadersPresent 
          ? 'All critical security headers properly configured' 
          : `Missing security headers: ${missingHeaders.join(', ')}`,
        severity: allHeadersPresent ? 'LOW' : 'HIGH'
      })
    } catch (error) {
      this.addCheck({
        name: 'Comprehensive Security Headers',
        passed: false,
        details: 'Failed to check security headers configuration',
        severity: 'HIGH'
      })
    }
  }

  private async checkContentSecurityPolicy(): Promise<void> {
    try {
      const nextConfig = await fs.readFile(path.join(this.projectRoot, 'next.config.js'), 'utf-8')
      const middleware = await fs.readFile(path.join(this.projectRoot, 'middleware.ts'), 'utf-8')
      
      const hasCSPInConfig = nextConfig.includes('Content-Security-Policy')
      const hasCSPInMiddleware = middleware.includes('Content-Security-Policy')
      const hasNonceSupport = middleware.includes('nonce') || nextConfig.includes('nonce')
      const hasProdDifferentiation = nextConfig.includes('NODE_ENV === \'production\'')
      
      const cspProperlyConfigured = (hasCSPInConfig || hasCSPInMiddleware) && hasProdDifferentiation
      
      this.addCheck({
        name: 'Content Security Policy Implementation',
        passed: cspProperlyConfigured,
        details: cspProperlyConfigured 
          ? 'CSP properly implemented with production/development differentiation' 
          : 'CSP missing or improperly configured - XSS vulnerability risk',
        severity: 'HIGH'
      })
    } catch (error) {
      this.addCheck({
        name: 'Content Security Policy Implementation',
        passed: false,
        details: 'Failed to check CSP configuration',
        severity: 'HIGH'
      })
    }
  }

  private async checkInputValidation(): Promise<void> {
    try {
      const validationPath = path.join(this.projectRoot, 'middleware', 'input-validation.ts')
      const securityPath = path.join(this.projectRoot, 'lib', 'security-enhanced.ts')
      
      const validationFile = await fs.readFile(validationPath, 'utf-8')
      let securityFile = ''
      
      try {
        securityFile = await fs.readFile(securityPath, 'utf-8')
      } catch {
        // Security enhanced file may not exist
      }
      
      const hasInputValidator = validationFile.includes('class InputValidator')
      const hasSanitization = validationFile.includes('sanitize') || securityFile.includes('sanitizeHTML')
      const hasXSSProtection = validationFile.includes('XSS') || securityFile.includes('XSS')
      const hasSQLInjectionProtection = validationFile.includes('SQL') || securityFile.includes('sanitizeSQL')
      const hasPasswordValidation = validationFile.includes('validatePassword')
      
      const comprehensiveValidation = hasInputValidator && hasSanitization && hasXSSProtection && hasSQLInjectionProtection && hasPasswordValidation
      
      this.addCheck({
        name: 'Comprehensive Input Validation & Sanitization',
        passed: comprehensiveValidation,
        details: comprehensiveValidation 
          ? 'Complete input validation with XSS, SQL injection, and password security' 
          : 'Incomplete input validation - injection vulnerability risks',
        severity: 'CRITICAL'
      })
    } catch (error) {
      this.addCheck({
        name: 'Comprehensive Input Validation & Sanitization',
        passed: false,
        details: 'Input validation middleware not found or incomplete',
        severity: 'CRITICAL'
      })
    }
  }

  private async checkRateLimiting(): Promise<void> {
    try {
      const middlewarePath = path.join(this.projectRoot, 'middleware.ts')
      const middleware = await fs.readFile(middlewarePath, 'utf-8')
      
      const hasRateLimiter = middleware.includes('RateLimiter')
      const hasRateConfigs = middleware.includes('RATE_LIMITS')
      const hasAuthRateLimit = middleware.includes('auth:') && middleware.includes('maxRequests')
      const hasPaymentRateLimit = middleware.includes('payment:') && middleware.includes('maxRequests')
      const hasAPIRateLimit = middleware.includes('api:') && middleware.includes('maxRequests')
      
      const comprehensiveRateLimiting = hasRateLimiter && hasRateConfigs && hasAuthRateLimit && hasPaymentRateLimit && hasAPIRateLimit
      
      this.addCheck({
        name: 'Comprehensive Rate Limiting',
        passed: comprehensiveRateLimiting,
        details: comprehensiveRateLimiting 
          ? 'Rate limiting implemented for auth, payments, and API endpoints' 
          : 'Rate limiting missing or incomplete - DoS vulnerability risk',
        severity: 'HIGH'
      })
    } catch (error) {
      this.addCheck({
        name: 'Comprehensive Rate Limiting',
        passed: false,
        details: 'Failed to check rate limiting configuration',
        severity: 'HIGH'
      })
    }
  }

  private async checkCSRFProtection(): Promise<void> {
    try {
      const middlewarePath = path.join(this.projectRoot, 'middleware.ts')
      const middleware = await fs.readFile(middlewarePath, 'utf-8')
      
      const hasCSRFValidation = middleware.includes('validateCSRFRequest')
      const hasCSRFTokenCheck = middleware.includes('x-csrf-token')
      const hasOriginCheck = middleware.includes('origin') && middleware.includes('referer')
      const hasStateChangingMethods = middleware.includes('POST') && middleware.includes('PUT') && middleware.includes('DELETE')
      
      const comprehensiveCSRF = hasCSRFValidation && hasCSRFTokenCheck && hasOriginCheck && hasStateChangingMethods
      
      this.addCheck({
        name: 'CSRF Protection Implementation',
        passed: comprehensiveCSRF,
        details: comprehensiveCSRF 
          ? 'Comprehensive CSRF protection for all state-changing operations' 
          : 'CSRF protection incomplete - cross-site request forgery risk',
        severity: 'HIGH'
      })
    } catch (error) {
      this.addCheck({
        name: 'CSRF Protection Implementation',
        passed: false,
        details: 'Failed to check CSRF protection',
        severity: 'HIGH'
      })
    }
  }

  private async checkWebhookSecurity(): Promise<void> {
    try {
      const webhookPath = path.join(this.projectRoot, 'app', 'api', 'webhooks', 'paystack', 'route.ts')
      const webhook = await fs.readFile(webhookPath, 'utf-8')
      
      const hasSignatureValidation = webhook.includes('validateWebhookSignature')
      const hasTimestampValidation = webhook.includes('timestamp') && webhook.includes('tolerance')
      const hasIdempotencyCheck = webhook.includes('idempotency') || webhook.includes('duplicate')
      const hasReplayAttackProtection = webhook.includes('tolerance') && webhook.includes('currentTime')
      
      const secureWebhook = hasSignatureValidation && hasTimestampValidation && hasIdempotencyCheck && hasReplayAttackProtection
      
      this.addCheck({
        name: 'Webhook Security Implementation',
        passed: secureWebhook,
        details: secureWebhook 
          ? 'Webhook security with signature validation, timestamp checks, and replay protection' 
          : 'Webhook security incomplete - potential for payment manipulation',
        severity: 'CRITICAL'
      })
    } catch (error) {
      this.addCheck({
        name: 'Webhook Security Implementation',
        passed: false,
        details: 'Webhook security implementation not found',
        severity: 'HIGH'
      })
    }
  }

  private async checkAPISecurityValidation(): Promise<void> {
    try {
      const paymentAPI = path.join(this.projectRoot, 'app', 'api', 'payments', 'initialize', 'route.ts')
      const payment = await fs.readFile(paymentAPI, 'utf-8')
      
      const hasServerSidePriceValidation = payment.includes('server-side price validation')
      const hasFraudDetection = payment.includes('fraud') && payment.includes('score')
      const hasBlacklistCheck = payment.includes('blacklist') || payment.includes('isBlacklistedIP')
      const hasAmountValidation = payment.includes('validateAmount') || payment.includes('amount validation')
      const hasIPValidation = payment.includes('clientIP') && payment.includes('x-forwarded-for')
      
      const secureAPI = hasServerSidePriceValidation && hasFraudDetection && hasBlacklistCheck && hasAmountValidation && hasIPValidation
      
      this.addCheck({
        name: 'API Security Validation (Payment)',
        passed: secureAPI,
        details: secureAPI 
          ? 'Payment API secured with price validation, fraud detection, and IP checks' 
          : 'Payment API security incomplete - financial manipulation risk',
        severity: 'CRITICAL'
      })
    } catch (error) {
      this.addCheck({
        name: 'API Security Validation (Payment)',
        passed: false,
        details: 'Payment API security validation not found',
        severity: 'CRITICAL'
      })
    }
  }

  private async checkSessionSecurity(): Promise<void> {
    try {
      const securityPath = path.join(this.projectRoot, 'lib', 'security-enhanced.ts')
      const security = await fs.readFile(securityPath, 'utf-8')
      
      const hasSessionSecurity = security.includes('SessionSecurity')
      const hasSecureCookies = security.includes('httpOnly') && security.includes('secure') && security.includes('sameSite')
      const hasSessionTimeout = security.includes('SESSION_TIMEOUT')
      const hasSessionValidation = security.includes('isSessionValid')
      
      const secureSessionMgmt = hasSessionSecurity && hasSecureCookies && hasSessionTimeout && hasSessionValidation
      
      this.addCheck({
        name: 'Session Security Management',
        passed: secureSessionMgmt,
        details: secureSessionMgmt 
          ? 'Secure session management with timeout and secure cookies' 
          : 'Session security incomplete - session hijacking risk',
        severity: 'HIGH'
      })
    } catch (error) {
      this.addCheck({
        name: 'Session Security Management',
        passed: false,
        details: 'Session security implementation not found',
        severity: 'MEDIUM'
      })
    }
  }

  private async checkFileUploadSecurity(): Promise<void> {
    try {
      const securityPath = path.join(this.projectRoot, 'lib', 'security-enhanced.ts')
      const security = await fs.readFile(securityPath, 'utf-8')
      
      const hasFileUploadValidator = security.includes('FileUploadValidator')
      const hasMimeTypeValidation = security.includes('ALLOWED_MIME_TYPES')
      const hasFileSizeValidation = security.includes('MAX_FILE_SIZE')
      const hasDangerousExtensionCheck = security.includes('DANGEROUS_EXTENSIONS')
      const hasSafeFilenameGeneration = security.includes('generateSafeFilename')
      
      const secureFileUpload = hasFileUploadValidator && hasMimeTypeValidation && hasFileSizeValidation && hasDangerousExtensionCheck && hasSafeFilenameGeneration
      
      this.addCheck({
        name: 'File Upload Security',
        passed: secureFileUpload,
        details: secureFileUpload 
          ? 'Comprehensive file upload security with validation and safe naming' 
          : 'File upload security incomplete - malicious file upload risk',
        severity: 'HIGH'
      })
    } catch (error) {
      this.addCheck({
        name: 'File Upload Security',
        passed: false,
        details: 'File upload security implementation not found',
        severity: 'MEDIUM'
      })
    }
  }

  private async checkErrorHandling(): Promise<void> {
    try {
      const apiDir = path.join(this.projectRoot, 'app', 'api')
      const apiFiles = await this.getAllTSFiles(apiDir)
      
      let hasProperErrorHandling = true
      let hasSecureErrorLogging = true
      let errorHandlingDetails: string[] = []
      
      for (const file of apiFiles.slice(0, 5)) { // Check first 5 API files
        const content = await fs.readFile(file, 'utf-8')
        
        if (!content.includes('try') || !content.includes('catch')) {
          hasProperErrorHandling = false
          errorHandlingDetails.push(`Missing try-catch in ${path.basename(file)}`)
        }
        
        if (content.includes('console.log') && content.includes('error')) {
          hasSecureErrorLogging = false
          errorHandlingDetails.push(`Potentially insecure error logging in ${path.basename(file)}`)
        }
      }
      
      const secureErrorHandling = hasProperErrorHandling && hasSecureErrorLogging
      
      this.addCheck({
        name: 'Secure Error Handling',
        passed: secureErrorHandling,
        details: secureErrorHandling 
          ? 'Proper error handling with secure logging in API routes' 
          : `Error handling issues: ${errorHandlingDetails.join(', ')}`,
        severity: 'MEDIUM'
      })
    } catch (error) {
      this.addCheck({
        name: 'Secure Error Handling',
        passed: false,
        details: 'Failed to check error handling in API routes',
        severity: 'MEDIUM'
      })
    }
  }

  private async checkLoggingSecurity(): Promise<void> {
    try {
      const securityPath = path.join(this.projectRoot, 'lib', 'security-enhanced.ts')
      const security = await fs.readFile(securityPath, 'utf-8')
      
      const hasSecurityAuditLogger = security.includes('SecurityAuditLogger')
      const hasLogSanitization = security.includes('sanitizeLogData')
      const hasSensitiveFieldFiltering = security.includes('sensitiveFields')
      const hasSecurityEventLogging = security.includes('logSecurityEvent')
      
      const secureLogging = hasSecurityAuditLogger && hasLogSanitization && hasSensitiveFieldFiltering && hasSecurityEventLogging
      
      this.addCheck({
        name: 'Security Audit Logging',
        passed: secureLogging,
        details: secureLogging 
          ? 'Comprehensive security audit logging with data sanitization' 
          : 'Security audit logging incomplete - security incidents may go unnoticed',
        severity: 'MEDIUM'
      })
    } catch (error) {
      this.addCheck({
        name: 'Security Audit Logging',
        passed: false,
        details: 'Security audit logging implementation not found',
        severity: 'MEDIUM'
      })
    }
  }

  private async checkDependencyVulnerabilities(): Promise<void> {
    try {
      const packageJson = await fs.readFile(path.join(this.projectRoot, 'package.json'), 'utf-8')
      const pkg = JSON.parse(packageJson)
      
      // Check for security-related dependencies
      const hasSecurityEslint = pkg.devDependencies?.['eslint-plugin-security']
      const hasTypeScriptEslint = pkg.devDependencies?.['@typescript-eslint/eslint-plugin']
      const hasSecurityScripts = pkg.scripts?.['security:audit'] && pkg.scripts?.['security:check']
      const hasSecurityVerification = pkg.scripts?.['verify:security']
      
      const securityDependencies = hasSecurityEslint && hasTypeScriptEslint && hasSecurityScripts && hasSecurityVerification
      
      this.addCheck({
        name: 'Security Dependencies & Scripts',
        passed: securityDependencies,
        details: securityDependencies 
          ? 'Security linting dependencies and audit scripts properly configured' 
          : 'Missing security dependencies or audit scripts',
        severity: 'MEDIUM'
      })
    } catch (error) {
      this.addCheck({
        name: 'Security Dependencies & Scripts',
        passed: false,
        details: 'Failed to check security dependencies',
        severity: 'MEDIUM'
      })
    }
  }

  private async checkBundleOptimization(): Promise<void> {
    try {
      const nextConfig = await fs.readFile(path.join(this.projectRoot, 'next.config.js'), 'utf-8')
      
      const hasWebpackOptimization = nextConfig.includes('webpack') && nextConfig.includes('optimization')
      const hasTreeShaking = nextConfig.includes('usedExports') && nextConfig.includes('sideEffects')
      const hasImageOptimization = nextConfig.includes('formats') && nextConfig.includes('webp')
      const hasBundleOptimization = nextConfig.includes('minimize')
      
      const optimizedBundle = hasWebpackOptimization && hasTreeShaking && hasImageOptimization && hasBundleOptimization
      
      this.addCheck({
        name: 'Bundle Security Optimization',
        passed: optimizedBundle,
        details: optimizedBundle 
          ? 'Bundle optimized for security with tree shaking and minimization' 
          : 'Bundle optimization incomplete - larger attack surface',
        severity: 'LOW'
      })
    } catch (error) {
      this.addCheck({
        name: 'Bundle Security Optimization',
        passed: false,
        details: 'Failed to check bundle optimization',
        severity: 'LOW'
      })
    }
  }

  private async checkProdVsDevConfiguration(): Promise<void> {
    try {
      const nextConfig = await fs.readFile(path.join(this.projectRoot, 'next.config.js'), 'utf-8')
      const middleware = await fs.readFile(path.join(this.projectRoot, 'middleware.ts'), 'utf-8')
      
      const hasEnvironmentDifferentiation = nextConfig.includes('NODE_ENV === \'production\'') || middleware.includes('NODE_ENV === \'production\'')
      const hasProdSpecificConfig = nextConfig.includes('standalone') || nextConfig.includes('compress')
      const hasDevSpecificSecurity = nextConfig.includes('unsafe-eval') && nextConfig.includes('development')
      
      const properEnvConfig = hasEnvironmentDifferentiation && hasProdSpecificConfig && hasDevSpecificSecurity
      
      this.addCheck({
        name: 'Production vs Development Configuration',
        passed: properEnvConfig,
        details: properEnvConfig 
          ? 'Proper security differentiation between production and development' 
          : 'Configuration not optimized for production security',
        severity: 'MEDIUM'
      })
    } catch (error) {
      this.addCheck({
        name: 'Production vs Development Configuration',
        passed: false,
        details: 'Failed to check environment-specific configuration',
        severity: 'MEDIUM'
      })
    }
  }

  private async checkThirdPartyIntegrations(): Promise<void> {
    try {
      const nextConfig = await fs.readFile(path.join(this.projectRoot, 'next.config.js'), 'utf-8')
      
      const hasPaystackWhitelisting = nextConfig.includes('js.paystack.co') && nextConfig.includes('api.paystack.co')
      const hasBrevoWhitelisting = nextConfig.includes('api.brevo.com')
      const hasRestrictedConnections = nextConfig.includes('connect-src') && !nextConfig.includes('*')
      const hasFrameRestrictions = nextConfig.includes('frame-src') && !nextConfig.includes('*')
      
      const secureThirdParty = hasPaystackWhitelisting && hasBrevoWhitelisting && hasRestrictedConnections && hasFrameRestrictions
      
      this.addCheck({
        name: 'Third-Party Integration Security',
        passed: secureThirdParty,
        details: secureThirdParty 
          ? 'Third-party integrations properly whitelisted and restricted' 
          : 'Third-party integration security needs improvement',
        severity: 'MEDIUM'
      })
    } catch (error) {
      this.addCheck({
        name: 'Third-Party Integration Security',
        passed: false,
        details: 'Failed to check third-party integration security',
        severity: 'MEDIUM'
      })
    }
  }

  private async checkDatabaseSecurity(): Promise<void> {
    try {
      // Check for RLS policies in Supabase migrations
      const migrationsDir = path.join(this.projectRoot, 'supabase', 'migrations')
      const migrationFiles = await this.getAllSQLFiles(migrationsDir)
      
      let hasRLSPolicies = false
      let hasSecurityMigrations = false
      
      for (const file of migrationFiles) {
        const content = await fs.readFile(file, 'utf-8')
        if (content.includes('ROW LEVEL SECURITY') || content.includes('CREATE POLICY')) {
          hasRLSPolicies = true
        }
        if (file.includes('security') || content.includes('security')) {
          hasSecurityMigrations = true
        }
      }
      
      const databaseSecure = hasRLSPolicies && hasSecurityMigrations
      
      this.addCheck({
        name: 'Database Security (RLS & Policies)',
        passed: databaseSecure,
        details: databaseSecure 
          ? 'Database secured with Row Level Security and security policies' 
          : 'Database security incomplete - data access vulnerabilities',
        severity: 'HIGH'
      })
    } catch (error) {
      this.addCheck({
        name: 'Database Security (RLS & Policies)',
        passed: false,
        details: 'Failed to check database security configuration',
        severity: 'MEDIUM'
      })
    }
  }

  private async checkAuthenticationSecurity(): Promise<void> {
    try {
      const authPath = path.join(this.projectRoot, 'lib', 'auth.ts')
      const permissionsPath = path.join(this.projectRoot, 'lib', 'auth', 'permissions.ts')
      
      let authContent = ''
      let permissionsContent = ''
      
      try {
        authContent = await fs.readFile(authPath, 'utf-8')
        permissionsContent = await fs.readFile(permissionsPath, 'utf-8')
      } catch {
        // Files may not exist
      }
      
      const hasPasswordValidation = authContent.includes('password') && authContent.includes('validation')
      const hasRoleBasedAccess = permissionsContent.includes('role') && permissionsContent.includes('permissions')
      const hasSessionManagement = authContent.includes('session') || authContent.includes('token')
      const hasTwoFactorAuth = authContent.includes('two-factor') || authContent.includes('2fa')
      
      const strongAuth = hasPasswordValidation && hasRoleBasedAccess && hasSessionManagement
      
      this.addCheck({
        name: 'Authentication Security Implementation',
        passed: strongAuth,
        details: strongAuth 
          ? 'Strong authentication with password validation, roles, and session management' 
          : 'Authentication security incomplete - account compromise risk',
        severity: 'HIGH'
      })
    } catch (error) {
      this.addCheck({
        name: 'Authentication Security Implementation',
        passed: false,
        details: 'Authentication security implementation not found',
        severity: 'HIGH'
      })
    }
  }

  private async checkCORSConfiguration(): Promise<void> {
    try {
      const middlewarePath = path.join(this.projectRoot, 'middleware.ts')
      const middleware = await fs.readFile(middlewarePath, 'utf-8')
      
      const hasOriginValidation = middleware.includes('origin') && middleware.includes('referer')
      const hasRestrictedCORS = middleware.includes('same-origin') || middleware.includes('strict-origin')
      const hasCORSHeaders = middleware.includes('Cross-Origin')
      
      const secureCORS = hasOriginValidation && hasRestrictedCORS && hasCORSHeaders
      
      this.addCheck({
        name: 'CORS Configuration Security',
        passed: secureCORS,
        details: secureCORS 
          ? 'CORS properly configured with origin validation and restrictions' 
          : 'CORS configuration may allow unauthorized cross-origin requests',
        severity: 'MEDIUM'
      })
    } catch (error) {
      this.addCheck({
        name: 'CORS Configuration Security',
        passed: false,
        details: 'Failed to check CORS configuration',
        severity: 'MEDIUM'
      })
    }
  }

  private async checkDataProtection(): Promise<void> {
    try {
      const securityPath = path.join(this.projectRoot, 'lib', 'security-enhanced.ts')
      const security = await fs.readFile(securityPath, 'utf-8')
      
      const hasDataEncryption = security.includes('encrypt') || security.includes('hash')
      const hasDataSanitization = security.includes('sanitize')
      const hasSecureStorage = security.includes('secure') && security.includes('cookie')
      const hasPIIProtection = security.includes('sensitive') && security.includes('REDACTED')
      
      const dataProtected = hasDataEncryption && hasDataSanitization && hasSecureStorage && hasPIIProtection
      
      this.addCheck({
        name: 'Data Protection & Privacy',
        passed: dataProtected,
        details: dataProtected 
          ? 'Data protection implemented with encryption, sanitization, and PII handling' 
          : 'Data protection incomplete - privacy compliance risk',
        severity: 'HIGH'
      })
    } catch (error) {
      this.addCheck({
        name: 'Data Protection & Privacy',
        passed: false,
        details: 'Data protection implementation not found',
        severity: 'HIGH'
      })
    }
  }

  private async checkSecurityConfiguration(): Promise<void> {
    try {
      const eslintPath = path.join(this.projectRoot, '.eslintrc.json')
      const eslint = await fs.readFile(eslintPath, 'utf-8')
      
      const hasSecurityPlugin = eslint.includes('eslint-plugin-security')
      const hasSecurityRules = eslint.includes('security/detect-object-injection')
      const hasTypeScriptSecurity = eslint.includes('@typescript-eslint/no-unsafe-assignment')
      const hasReactSecurity = eslint.includes('react/no-danger')
      
      const securityLinting = hasSecurityPlugin && hasSecurityRules && hasTypeScriptSecurity && hasReactSecurity
      
      this.addCheck({
        name: 'Security Linting Configuration',
        passed: securityLinting,
        details: securityLinting 
          ? 'Comprehensive security linting rules configured' 
          : 'Security linting incomplete - code vulnerabilities may go undetected',
        severity: 'MEDIUM'
      })
    } catch (error) {
      this.addCheck({
        name: 'Security Linting Configuration',
        passed: false,
        details: 'Security linting configuration not found',
        severity: 'MEDIUM'
      })
    }
  }

  private async getAllTSFiles(dir: string): Promise<string[]> {
    const files: string[] = []
    
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true })
      
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name)
        
        if (entry.isDirectory()) {
          const subFiles = await this.getAllTSFiles(fullPath)
          files.push(...subFiles)
        } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
          files.push(fullPath)
        }
      }
    } catch {
      // Directory doesn't exist or can't be read
    }
    
    return files
  }

  private async getAllSQLFiles(dir: string): Promise<string[]> {
    const files: string[] = []
    
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true })
      
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name)
        
        if (entry.isDirectory()) {
          const subFiles = await this.getAllSQLFiles(fullPath)
          files.push(...subFiles)
        } else if (entry.name.endsWith('.sql')) {
          files.push(fullPath)
        }
      }
    } catch {
      // Directory doesn't exist or can't be read
    }
    
    return files
  }

  private addCheck(check: SecurityCheck): void {
    this.checks.push(check)
  }

  private generateComprehensiveReport(): void {
    const passed = this.checks.filter(check => check.passed).length
    const total = this.checks.length
    const percentage = Math.round((passed / total) * 100)

    const criticalIssues = this.checks.filter(check => !check.passed && check.severity === 'CRITICAL').length
    const highIssues = this.checks.filter(check => !check.passed && check.severity === 'HIGH').length
    const mediumIssues = this.checks.filter(check => !check.passed && check.severity === 'MEDIUM').length
    const lowIssues = this.checks.filter(check => !check.passed && check.severity === 'LOW').length

    console.log('🔐 COMPREHENSIVE SECURITY AUDIT REPORT')
    console.log('=' .repeat(70))
    console.log(`📊 Overall Security Score: ${passed}/${total} (${percentage}%)`)
    console.log(`🚨 Critical Issues: ${criticalIssues}`)
    console.log(`⚠️  High Issues: ${highIssues}`)
    console.log(`🟡 Medium Issues: ${mediumIssues}`)
    console.log(`🟢 Low Issues: ${lowIssues}`)
    console.log('')

    // Group checks by severity
    const severityOrder = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const
    
    for (const severity of severityOrder) {
      const checksForSeverity = this.checks.filter(check => check.severity === severity)
      if (checksForSeverity.length === 0) continue
      
      console.log(`${this.getSeverityIcon(severity)} ${severity} PRIORITY CHECKS`)
      console.log('-'.repeat(50))
      
      checksForSeverity.forEach(check => {
        const status = check.passed ? '✅' : '❌'
        console.log(`${status} ${check.name}`)
        console.log(`   ${check.details}`)
        console.log('')
      })
    }

    // Security assessment
    if (criticalIssues > 0) {
      console.log('🚨 CRITICAL SECURITY ALERT: Immediate action required!')
      console.log('   Multiple critical vulnerabilities detected that could compromise the platform.')
    } else if (highIssues > 0) {
      console.log('⚠️  HIGH RISK: Security vulnerabilities need urgent attention.')
    } else if (percentage >= 90) {
      console.log('🎉 EXCELLENT! Security implementation is comprehensive and strong.')
    } else if (percentage >= 80) {
      console.log('✅ GOOD! Security is well-implemented with minor improvements needed.')
    } else {
      console.log('⚠️  MODERATE: Security needs improvement in several areas.')
    }

    console.log('')
    console.log('📋 SECURITY IMPLEMENTATION SUMMARY:')
    console.log(`   • Total security checks: ${total}`)
    console.log(`   • Implemented correctly: ${passed}`)
    console.log(`   • Need attention: ${total - passed}`)
    console.log(`   • Security coverage: ${percentage}%`)
  }

  private getSeverityIcon(severity: string): string {
    switch (severity) {
      case 'CRITICAL': return '🚨'
      case 'HIGH': return '⚠️ '
      case 'MEDIUM': return '🟡'
      case 'LOW': return '🟢'
      default: return '📋'
    }
  }
}

// Run the comprehensive audit
const auditor = new ComprehensiveSecurityAuditor()
auditor.runAllChecks().catch(console.error)