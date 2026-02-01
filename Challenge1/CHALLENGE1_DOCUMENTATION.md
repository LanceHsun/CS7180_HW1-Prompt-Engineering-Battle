# Challenge 1: Email Validation Function - Documentation


## Prompt Versions & Results

### Version 1 (V1)

#### Prompt
```
Write a JavaScript function that uses a regular expression to validate email addresses. It should handle edge cases like plus addressing and subdomains. Please include some test cases to verify it works.
```

#### Results
- **File**: `V1` (JavaScript)
- **Total Tests**: 28
- **Passed**: 28
- **Success Rate**: 100.00%

#### What V1 got right:
- Basic regex works fine for common cases
- Handles plus addressing (user+tag@example.com)
- Validates subdomains (user@mail.example.com)
- Catches obvious invalid cases (no @, missing domain, etc)
- Good test coverage (28 cases)

#### What V1 missed:
- No security considerations (ReDoS vulnerable)
- No RFC compliance checks
- Basic comments only, no JSDoc
- No length limits on input
- Missing domain label validation (63 char limit)

---

### Version 2 (V2)

#### Prompt
```
[Context] I am building a secure web application and need a bulletproof utility function for server-side email validation.

[Task] Develop a JavaScript function named validateEmail that returns a boolean. It must use a robust Regular Expression to determine email validity. Modify code based on the current file.

[Constraints]

Functional Coverage: The regex must accurately handle plus signs (+), multiple subdomains, and international TLDs (at least 2 characters long).

Code Quality: Write clean, readable code with JSDoc comments explaining the parameters and return type.

Security: Ensure the regular expression is optimized to avoid ReDoS (Regular Expression Denial of Service) risks.

No Dependencies: Use vanilla JavaScript only.

[Format]

The code for the validateEmail function.

A test suite using console.assert or a simple loop to verify at least 10 different edge cases.

A brief 2-sentence explanation of how the regex pattern works.

[Examples]

Valid: dev.test+filter@sub.domain.io

Invalid: test@domain..com, missing-at-sign.com, @no-user.com
```

#### Results
- **File**: `V2` (JavaScript)
- **Total Tests**: 29
- **Passed**: 29
- **Success Rate**: 100.00%

#### What's better in V2:
- Added max lengths (254 total, 64 local, 253 domain) + bounded quantifiers `{1,64}` instead of `+`
- Full JSDoc with @param/@returns, security notes, functional coverage list
- Follows RFC 5321 (email lengths) and RFC 1035 (domain label 63 char max)
- Separated validation logic, test suite with helper function, regex explanation section
- Added 4 tests specifically for ReDoS prevention (long inputs)

#### What changed in the prompt:
- **Added context** ("secure web app") → AI understood this needs production-grade security
- **Structured format** [Context][Task][Constraints] → AI organized output better
- **Specific security ask** ("ReDoS prevention") → got bounded regex + length checks
- **Concrete examples** (dev.test+filter@sub.domain.io) → tests matched exactly
- **Output format request** (console.assert + explanation) → got helper function + detailed comments

---

### Code differences:

**V1 regex (unbounded):**
```javascript
const emailRegex = /^[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
// Problem: + and * can cause catastrophic backtracking
```

**V2 regex (bounded):**
```javascript
const emailRegex = /^[a-zA-Z0-9._+-]{1,64}@[a-zA-Z0-9.-]{1,253}\.[a-zA-Z]{2,63}$/;
// Safe: explicit limits prevent ReDoS attacks
```

**V1 validation (basic):**
```javascript
if (!email || typeof email !== 'string') return false;
// No length checks = vulnerable
```

**V2 validation (secure):**
```javascript
const MAX_EMAIL_LENGTH = 254;
if (!email || typeof email !== 'string' || email.length > MAX_EMAIL_LENGTH) return false;
// RFC 5321 compliant + ReDoS protected
```
