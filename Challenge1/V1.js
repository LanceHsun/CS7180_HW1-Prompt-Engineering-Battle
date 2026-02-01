/**
 * Validates email addresses using a comprehensive regular expression.
 * Handles edge cases including:
 * - Plus addressing (e.g., user+tag@example.com)
 * - Subdomains (e.g., user@mail.example.com)
 * - Multiple subdomains (e.g., user@mail.server.example.com)
 * - Various TLDs including new gTLDs
 * - Dots in local part (e.g., first.last@example.com)
 * - Hyphens in domain names
 * 
 * @param {string} email - The email address to validate
 * @returns {boolean} - True if valid, false otherwise
 */
function validateEmail(email) {
    // Regular expression breakdown:
    // ^                     - Start of string
    // [a-zA-Z0-9._+-]+      - Local part: alphanumeric, dots, underscores, plus, hyphens
    // @                     - Required @ symbol
    // [a-zA-Z0-9.-]+        - Domain: alphanumeric, dots (for subdomains), hyphens
    // \.                    - Required dot before TLD
    // [a-zA-Z]{2,}          - TLD: at least 2 letters
    // $                     - End of string

    const emailRegex = /^[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    // Additional validation checks
    if (!email || typeof email !== 'string') {
        return false;
    }

    // Check basic regex match
    if (!emailRegex.test(email)) {
        return false;
    }

    // Additional edge case validations
    const parts = email.split('@');
    if (parts.length !== 2) {
        return false;
    }

    const [localPart, domainPart] = parts;

    // Local part shouldn't start or end with a dot
    if (localPart.startsWith('.') || localPart.endsWith('.')) {
        return false;
    }

    // Local part shouldn't have consecutive dots
    if (localPart.includes('..')) {
        return false;
    }

    // Domain part shouldn't start or end with a dot or hyphen
    if (domainPart.startsWith('.') || domainPart.endsWith('.') ||
        domainPart.startsWith('-') || domainPart.endsWith('-')) {
        return false;
    }

    // Domain part shouldn't have consecutive dots
    if (domainPart.includes('..')) {
        return false;
    }

    // Each domain label (part between dots) shouldn't start or end with hyphen
    const domainLabels = domainPart.split('.');
    for (const label of domainLabels) {
        if (label.startsWith('-') || label.endsWith('-')) {
            return false;
        }
    }

    return true;
}

// Test cases
console.log('=== Email Validator Test Cases ===\n');

const testCases = [
    // Valid emails
    { email: 'user@example.com', expected: true, description: 'Basic valid email' },
    { email: 'user+tag@example.com', expected: true, description: 'Plus addressing' },
    { email: 'user.name@example.com', expected: true, description: 'Dot in local part' },
    { email: 'user_name@example.com', expected: true, description: 'Underscore in local part' },
    { email: 'user-name@example.com', expected: true, description: 'Hyphen in local part' },
    { email: 'user@mail.example.com', expected: true, description: 'Single subdomain' },
    { email: 'user@mail.server.example.com', expected: true, description: 'Multiple subdomains' },
    { email: 'user@example-domain.com', expected: true, description: 'Hyphen in domain' },
    { email: 'first.last+tag@mail.example.co.uk', expected: true, description: 'Complex valid email' },
    { email: 'user123@test123.com', expected: true, description: 'Numbers in email' },
    { email: 'a@b.co', expected: true, description: 'Short valid email' },

    // Invalid emails
    { email: '', expected: false, description: 'Empty string' },
    { email: 'notanemail', expected: false, description: 'No @ symbol' },
    { email: '@example.com', expected: false, description: 'Missing local part' },
    { email: 'user@', expected: false, description: 'Missing domain' },
    { email: 'user@example', expected: false, description: 'Missing TLD' },
    { email: 'user..name@example.com', expected: false, description: 'Consecutive dots in local part' },
    { email: '.user@example.com', expected: false, description: 'Starts with dot' },
    { email: 'user.@example.com', expected: false, description: 'Ends with dot in local part' },
    { email: 'user@.example.com', expected: false, description: 'Domain starts with dot' },
    { email: 'user@example..com', expected: false, description: 'Consecutive dots in domain' },
    { email: 'user@example.com.', expected: false, description: 'Ends with dot' },
    { email: 'user@-example.com', expected: false, description: 'Domain starts with hyphen' },
    { email: 'user@example-.com', expected: false, description: 'Domain ends with hyphen' },
    { email: 'user name@example.com', expected: false, description: 'Space in local part' },
    { email: 'user@example .com', expected: false, description: 'Space in domain' },
    { email: 'user@@example.com', expected: false, description: 'Double @ symbol' },
    { email: 'user@example.c', expected: false, description: 'TLD too short' },
];

let passed = 0;
let failed = 0;

testCases.forEach((test, index) => {
    const result = validateEmail(test.email);
    const status = result === test.expected ? '✓ PASS' : '✗ FAIL';
    const statusColor = result === test.expected ? passed++ : failed++;

    console.log(`${index + 1}. ${status} - ${test.description}`);
    console.log(`   Email: "${test.email}"`);
    console.log(`   Expected: ${test.expected}, Got: ${result}`);

    if (result !== test.expected) {
        console.log(`   ⚠️  Test failed!`);
    }
    console.log('');
});

console.log('=== Test Summary ===');
console.log(`Total: ${testCases.length}`);
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
console.log(`Success Rate: ${((passed / testCases.length) * 100).toFixed(2)}%`);

// Export for use in other modules (if using Node.js modules)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = validateEmail;
}
