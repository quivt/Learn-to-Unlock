# Speckit Framework

This directory contains the **speckit** framework for systematic feature development governed by constitutional principles.

## Directory Structure

```
.specify/
├── README.md                    # This file
├── memory/
│   └── constitution.md          # Project constitution (source of truth)
└── templates/
    ├── plan-template.md         # Implementation planning
    ├── spec-template.md         # Feature specifications
    ├── tasks-template.md        # Task breakdown
    └── commands/
        └── constitution.md      # Constitution update workflow
```

## Framework Components

### 1. Constitution (`memory/constitution.md`)

The **source of truth** for project governance. Establishes:
- Core principles (code quality, testing, UX, performance)
- Non-negotiable requirements
- Amendment procedures
- Version history

**Current Version:** 1.0.0

All specifications and plans must reference the constitution version they adhere to.

### 2. Templates

#### Spec Template (`templates/spec-template.md`)

Use for documenting new features. Includes:
- Constitution compliance checklist (all 4 principles)
- Functional and non-functional requirements
- User stories and acceptance criteria
- Technical design
- Testing strategy
- Performance impact analysis
- Security and privacy considerations

#### Plan Template (`templates/plan-template.md`)

Use for implementation roadmaps. Includes:
- Constitution compliance verification
- Technical design and architecture
- Phased implementation breakdown
- Testing strategy
- Performance impact analysis
- UX considerations
- Risk mitigation

#### Tasks Template (`templates/tasks-template.md`)

Use for sprint/milestone planning. Includes:
- Tasks categorized by constitutional principle
- Priority and effort estimates
- Constitution requirement checklists per category
- Status tracking
- Dependency graphs

### 3. Commands

#### Constitution Command (`templates/commands/constitution.md`)

Workflow for updating the constitution:
1. Load existing constitution
2. Apply changes (add/modify/clarify principles)
3. Version according to SemVer
4. Validate consistency
5. Update all dependent templates
6. Generate sync impact report

## Usage Workflows

### Workflow 1: Starting a New Feature

```bash
# 1. Create specification from template
cp .specify/templates/spec-template.md docs/specs/my-feature.md

# 2. Fill in all sections, especially constitution compliance

# 3. Get spec reviewed and approved

# 4. Create implementation plan
cp .specify/templates/plan-template.md docs/plans/my-feature.md

# 5. Break into tasks
cp .specify/templates/tasks-template.md docs/tasks/sprint-1-my-feature.md

# 6. Implement with constitution principles in mind
```

### Workflow 2: Amending the Constitution

```bash
# 1. Edit .specify/memory/constitution.md

# 2. Update version number (SemVer):
#    - MAJOR: Breaking changes to principles
#    - MINOR: New principles added
#    - PATCH: Clarifications only

# 3. Update LAST_AMENDED_DATE to today

# 4. Add sync impact report at top (HTML comment)

# 5. Review all templates for consistency:
#    - plan-template.md
#    - spec-template.md
#    - tasks-template.md

# 6. Update any references in README.md

# 7. Submit PR with 7-day review period
```

### Workflow 3: Constitution Compliance Review

Before merging any feature:

```markdown
- [ ] Code Quality (Principle 1)
  - [ ] Style guide compliance
  - [ ] Function clarity
  - [ ] Documentation
  - [ ] No duplication
  
- [ ] Testing (Principle 2)
  - [ ] ≥80% coverage
  - [ ] Critical paths ≥95%
  - [ ] Integration tests
  - [ ] Edge cases
  
- [ ] UX (Principle 3)
  - [ ] Design system compliance
  - [ ] Keyboard accessible
  - [ ] Screen reader compatible
  - [ ] Dark mode support
  
- [ ] Performance (Principle 4)
  - [ ] Init time measured
  - [ ] Memory profiled
  - [ ] Bundle size checked
  - [ ] Event-driven patterns
```

## Version Management

### Constitution Versions

The constitution uses **Semantic Versioning 2.0.0**:

- **MAJOR (X.0.0)**: Breaking changes
  - Principle removal
  - Fundamental governance shift
  - Incompatible requirement changes
  
- **MINOR (x.Y.0)**: Additions
  - New principle added
  - Material expansions to guidance
  - New mandatory sections
  
- **PATCH (x.y.Z)**: Refinements
  - Clarifications
  - Typo fixes
  - Wording improvements

### Template Versions

Templates reference `[CONSTITUTION_VERSION]` placeholder. When constitution changes:

1. Review each template
2. Update if structural changes needed
3. Mark in sync impact report (✅ updated / ⚠ pending)

## Governance

### Amendment Process

1. **Proposal**: PR to constitution with rationale
2. **Review**: Minimum 2 maintainers, 7-day period
3. **Adoption**: Merge updates version and date

### Compliance Reviews

- Quarterly reviews assess adherence
- Violations trigger post-mortems
- Process improvements documented

## Integration with Development

### Git Workflow

```bash
# Reference constitution in commits
git commit -m "feat: add dark mode (constitution v1.0.0, principle 3)"

# Tag constitution changes
git tag -a constitution-v1.1.0 -m "Add observability principle"
```

### CI/CD Integration

Constitution compliance can be automated:
- Lint rules enforce code quality (Principle 1)
- Test coverage gates enforce testing (Principle 2)
- Accessibility audits enforce UX (Principle 3)
- Performance budgets enforce performance (Principle 4)

### Documentation

- All specs reference constitution version
- All plans verify constitution compliance
- All tasks categorized by principle

## Philosophy

The speckit framework embodies:

1. **Systematic Thinking**: Structured templates ensure thorough planning
2. **Constitutional Governance**: Principles guide decisions
3. **Traceability**: Every feature traces back to constitution
4. **Quality by Design**: Non-negotiable standards prevent technical debt

## Support

For questions about the speckit framework:
- Review constitution rationale sections
- Check template examples
- Consult command workflows

---

**Framework Version:** 1.0.0  
**Constitution Version:** 1.0.0  
**Last Updated:** 2026-01-22
