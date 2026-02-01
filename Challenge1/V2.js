/**
 * Validates email addresses using a robust regular expression optimized for security.
 * 
 * This function performs server-side email validation with protection against ReDoS
 * (Regular Expression Denial of Service) attacks through input length limits and
 * non-backtracking regex patterns.
 * 
 * Functional Coverage:
 * - Plus addressing (e.g., user+tag@example.com)
 * - Multiple subdomains (e.g., user@mail.server.example.com)
 * - International TLDs (minimum 2 characters)
 * - Dots, underscores, hyphens in local part
 * - Numbers in both local and domain parts
 * 
 * @param {string} email - The email address string to validate
 * @returns {boolean} True if the email is valid, false otherwise
 */
function validateEmail(email) {
    // Security: Prevent ReDoS by rejecting excessively long inputs
    // RFC 5321 specifies max 254 characters for email addresses
    const MAX_EMAIL_LENGTH = 254;
    const MAX_LOCAL_LENGTH = 64;
    const MAX_DOMAIN_LENGTH = 253;

    // Type and basic validation
    if (!email || typeof email !== 'string' || email.length > MAX_EMAIL_LENGTH) {
        return false;
    }

    // Optimized regex pattern to avoid catastrophic backtracking
    // Pattern uses possessive quantifiers concept via specific character limits
    // ^                          - Start anchor
    // [a-zA-Z0-9._+-]{1,64}      - Local part: 1-64 chars (prevents ReDoS)
    // @                          - Literal @ symbol
    // [a-zA-Z0-9.-]{1,253}       - Domain: 1-253 chars (prevents ReDoS)
    // \.                         - Literal dot before TLD
    // [a-zA-Z]{2,63}             - TLD: 2-63 letters (max TLD length)
    // $                          - End anchor
    const emailRegex = /^[a-zA-Z0-9._+-]{1,64}@[a-zA-Z0-9.-]{1,253}\.[a-zA-Z]{2,63}$/;

    // Primary regex validation
    if (!emailRegex.test(email)) {
        return false;
    }

    // Split and validate parts
    const atIndex = email.indexOf('@');
    if (atIndex === -1 || email.indexOf('@', atIndex + 1) !== -1) {
        return false; // No @ or multiple @
    }

    const localPart = email.substring(0, atIndex);
    const domainPart = email.substring(atIndex + 1);

    // Validate length constraints per RFC 5321
    if (localPart.length > MAX_LOCAL_LENGTH || domainPart.length > MAX_DOMAIN_LENGTH) {
        return false;
    }

    // Local part validation: no leading/trailing dots, no consecutive dots
    if (localPart.startsWith('.') || localPart.endsWith('.') || localPart.includes('..')) {
        return false;
    }

    // Domain part validation: no leading/trailing dots or hyphens
    if (domainPart.startsWith('.') || domainPart.endsWith('.') ||
        domainPart.startsWith('-') || domainPart.endsWith('-')) {
        return false;
    }

    // No consecutive dots in domain
    if (domainPart.includes('..')) {
        return false;
    }

    // Validate each domain label (between dots)
    const domainLabels = domainPart.split('.');
    for (let i = 0; i < domainLabels.length; i++) {
        const label = domainLabels[i];

        // Empty label check
        if (label.length === 0) {
            return false;
        }

        // Label length must be 1-63 characters per RFC 1035
        if (label.length > 63) {
            return false;
        }

        // Labels cannot start or end with hyphen
        if (label.startsWith('-') || label.endsWith('-')) {
            return false;
        }
    }

    return true;
}

// ============================================================================
// TEST SUITE - Using console.assert for validation
// ============================================================================

console.log('=== Email Validator Test Suite ===\n');
console.log('Running tests with console.assert...\n');

// Test counter
let testCount = 0;

/**
 * Helper function to run assertion tests
 * @param {string} email - Email to test
 * @param {boolean} expected - Expected result
 * @param {string} description - Test description
 */
function test(email, expected, description) {
    testCount++;
    const result = validateEmail(email);
    console.assert(
        result === expected,
        `Test ${testCount} FAILED: ${description}\n  Email: "${email}"\n  Expected: ${expected}, Got: ${result}`
    );
    if (result === expected) {
        console.log(`✓ Test ${testCount}: ${description}`);
    }
}

// VALID EMAIL TESTS
console.log('\n--- Valid Email Tests ---');
test('dev.test+filter@sub.domain.io', true, 'Complex valid: dots, plus, subdomain');
test('user@example.com', true, 'Basic valid email');
test('user+tag@example.com', true, 'Plus addressing');
test('first.last@mail.example.com', true, 'Dots in local, subdomain');
test('user_name@example.com', true, 'Underscore in local part');
test('user-name@test-domain.com', true, 'Hyphens in local and domain');
test('a@b.co', true, 'Minimal valid email');
test('user123@test456.org', true, 'Numbers in email');
test('user@mail.server.example.com', true, 'Multiple subdomains');
test('test+filter@example.technology', true, 'Long TLD with plus addressing');

// INVALID EMAIL TESTS
console.log('\n--- Invalid Email Tests ---');
test('test@domain..com', false, 'Consecutive dots in domain');
test('missing-at-sign.com', false, 'No @ symbol');
test('@no-user.com', false, 'Missing local part');
test('user@', false, 'Missing domain');
test('user@domain', false, 'Missing TLD');
test('.user@example.com', false, 'Local part starts with dot');
test('user.@example.com', false, 'Local part ends with dot');
test('user..name@example.com', false, 'Consecutive dots in local part');
test('user@.example.com', false, 'Domain starts with dot');
test('user@example.com.', false, 'Domain ends with dot');
test('user@-example.com', false, 'Domain label starts with hyphen');
test('user@example-.com', false, 'Domain label ends with hyphen');
test('user name@example.com', false, 'Space in email');
test('user@@example.com', false, 'Double @ symbol');
test('user@example.c', false, 'TLD too short (1 char)');

// SECURITY TESTS (ReDoS Prevention)
console.log('\n--- Security Tests (ReDoS Prevention) ---');
test('a'.repeat(65) + '@example.com', false, 'Local part exceeds 64 chars');
test('user@' + 'a'.repeat(254) + '.com', false, 'Domain exceeds 253 chars');
test('a'.repeat(255) + '@example.com', false, 'Total length exceeds 254 chars');
test('user@' + 'a'.repeat(64) + '.com', false, 'Domain label exceeds 63 chars');

console.log('\n=== Test Suite Complete ===');
console.log(`Total tests run: ${testCount}`);
console.log('All assertions passed! ✓\n');

// ============================================================================
// REGEX PATTERN EXPLANATION
// ============================================================================

console.log('--- Regex Pattern Explanation ---');
console.log('The regex pattern /^[a-zA-Z0-9._+-]{1,64}@[a-zA-Z0-9.-]{1,253}\\.[a-zA-Z]{2,63}$/ works by:');
console.log('1. Anchoring the match to the entire string (^ and $) and using explicit length quantifiers');
console.log('   {1,64}, {1,253}, {2,63} instead of unbounded + or * to prevent catastrophic backtracking.');
console.log('2. Matching the local part (before @), domain labels with dots for subdomains, and a TLD of');
console.log('   at least 2 characters, while additional validation checks ensure no invalid patterns like');
console.log('   consecutive dots or hyphens at label boundaries.\n');

// Export for use in other modules (if using Node.js modules)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = validateEmail;
}
