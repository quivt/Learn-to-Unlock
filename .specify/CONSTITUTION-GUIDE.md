# Constitution Quick Reference Guide

## Overview

The project constitution (v1.0.0) establishes four core principles that govern all development work:

1. **Code Quality Excellence** - Clarity, maintainability, documentation
2. **Testing Discipline** - Automated testing with high coverage
3. **User Experience Consistency** - Accessible, intuitive, polished UI
4. **Performance Standards** - Fast, lightweight, resource-efficient

## Daily Usage

### Before Starting Any Feature

Review the constitution compliance checklist:

```markdown
- [ ] Code Quality: Will this maintain high standards?
- [ ] Testing: Can I achieve 80%+ coverage?
- [ ] UX: Does this follow design system and accessibility?
- [ ] Performance: What's the performance impact?
```

### During Development

**Code Quality Checks:**
- Functions are single-purpose with clear names
- Complex logic has explanatory comments
- No magic numbers (use named constants)
- No code duplication >5 lines
- Public APIs have types and documentation

**Testing Checks:**
- Unit tests written before or with code
- Critical paths have 95%+ coverage
- Edge cases explicitly tested
- Tests are fast (<100ms) and deterministic

**UX Checks:**
- UI uses design system components
- Keyboard navigation works
- Screen reader compatible
- Error messages are user-friendly
- Loading states provide feedback

**Performance Checks:**
- Impact on init time measured
- Memory usage profiled
- Bundle size increase tracked
- Event-driven patterns used (no polling)

### Before Submitting PR

Complete the constitution compliance verification:

```bash
# Code Quality
npm run lint        # Should pass with no errors
npm run format      # Code style consistent

# Testing
npm test            # All tests pass
npm run coverage    # Coverage ≥ 80%

# Performance
npm run build       # Check bundle size
npm run benchmark   # Measure performance impact
```

## Constitution by Role

### For Developers

**Must Do:**
- Write tests for all new code (80%+ coverage)
- Follow established patterns and style guides
- Document complex logic
- Measure performance impact

**Must Not:**
- Commit code with linting errors
- Skip tests to "move faster"
- Duplicate code instead of refactoring
- Introduce performance regressions >10%

### For Designers

**Must Do:**
- Maintain design system consistency
- Ensure WCAG 2.1 AA accessibility
- Design dark mode variants
- Consider keyboard navigation

**Must Not:**
- Introduce custom colors/spacing outside design system
- Create designs that can't be made accessible
- Ignore loading/error states
- Design resource-intensive animations

### For Reviewers

**Must Verify:**
- [ ] Code quality standards met
- [ ] Test coverage adequate (80%+)
- [ ] UX consistent with design system
- [ ] Performance benchmarks passed
- [ ] Constitution version referenced in PR

**Red Flags:**
- ⚠️ Unexplained linting rule disables
- ⚠️ Tests marked as "skip" or "todo"
- ⚠️ Hardcoded values instead of constants
- ⚠️ Performance regression without justification

## Common Questions

### Q: My feature needs 85% test coverage, but I can only get 75%. Can I still merge?

**A:** No. The constitution requires 80% minimum. Either:
1. Add more tests to reach 80%
2. Propose a constitution amendment with strong rationale
3. Mark non-critical code as excluded with documentation

### Q: Can I use a library that doesn't follow our accessibility standards?

**A:** Only if you wrap it with accessible interfaces. The end result must meet WCAG 2.1 AA regardless of underlying libraries.

### Q: My feature adds 8% to bundle size. Is that acceptable?

**A:** No, unless explicitly justified. The constitution allows max 5% increase. Options:
1. Optimize to reduce size
2. Code split to lazy-load
3. Document justification and get approval from 2+ maintainers

### Q: I need to rush this feature. Can I skip the constitution checks?

**A:** No. Constitutional requirements are non-negotiable. They exist to prevent technical debt and maintain quality. If timeline is tight, reduce scope instead.

### Q: How do I propose changes to the constitution?

**A:** Follow the amendment process:
1. Create PR to `.specify/memory/constitution.md`
2. Include clear rationale and impact analysis
3. Update version number (SemVer)
4. Get approval from 2+ maintainers
5. Wait minimum 7-day review period

## Integration with Templates

### Using spec-template.md

The spec template includes built-in constitution compliance sections:

- **Non-Functional Requirements** - Maps to all 4 principles
- **Testing Strategy** - Principle 2 (Testing Discipline)
- **UX Section** - Principle 3 (User Experience)
- **Performance Analysis** - Principle 4 (Performance Standards)

### Using plan-template.md

Implementation plans must include:

- **Constitution Compliance Checklist** - Pre-flight verification
- **Testing Strategy** - Coverage targets and approach
- **Performance Impact Analysis** - Estimated metrics
- **UX Considerations** - Design system compliance

### Using tasks-template.md

Tasks are organized by principle:

- 🏗️ Implementation Tasks
- 🎨 UX/Design Tasks (Principle 3)
- 🧪 Testing Tasks (Principle 2)
- ⚡ Performance Tasks (Principle 4)
- 🔍 Code Quality Tasks (Principle 1)

## Enforcement

### Automated Enforcement

```yaml
# CI Pipeline enforces:
- Linting rules (Principle 1)
- Test coverage thresholds (Principle 2)
- Bundle size limits (Principle 4)
- Accessibility audits (Principle 3)
```

### Manual Enforcement

- Code reviews verify compliance
- Quarterly audits assess adherence
- Violations trigger post-mortems

## Examples

### ✅ Good: Following the Constitution

```typescript
// Code Quality: Clear naming, typed, documented
/**
 * Validates user email format and domain.
 * @param email - User email to validate
 * @returns true if valid, false otherwise
 */
export function validateEmail(email: string): boolean {
  const EMAIL_REGEX = /^[^@]+@[^@]+\.[^@]+$/;
  return EMAIL_REGEX.test(email);
}

// Testing: Comprehensive test coverage
describe('validateEmail', () => {
  it('accepts valid emails', () => {
    expect(validateEmail('user@example.com')).toBe(true);
  });
  
  it('rejects invalid formats', () => {
    expect(validateEmail('invalid')).toBe(false);
    expect(validateEmail('@example.com')).toBe(false);
  });
  
  it('handles edge cases', () => {
    expect(validateEmail('')).toBe(false);
    expect(validateEmail('user@')).toBe(false);
  });
});
```

### ❌ Bad: Violating the Constitution

```typescript
// Code Quality: Magic number, no types, unclear name
function v(e) {
  return /^[^@]+@[^@]+\.[^@]+$/.test(e);
}

// Testing: No tests written
// UX: Error message not user-friendly
throw new Error('Invalid input');

// Performance: Polling instead of events
setInterval(() => checkStatus(), 100);
```

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-01-22 | Initial constitution ratified |

---

**Remember:** The constitution exists to ensure we build high-quality, maintainable software. When in doubt, follow the principles. If you believe a principle should change, propose an amendment through the proper process.

---

_For full constitutional text, see [constitution.md](memory/constitution.md)_
