# EOS DIAGRAM DESIGN ADOPTION — P4 DOCS INTEGRATION SPECIFICATION

## OBJECTIVE

Integrate `eos-diagram-design` output into `workspace/apps/docs` to replace static ASCII diagrams with editorial visual documentation while preserving Mermaid for maintainability.

---

## CURRENT REALITY

### Existing Diagram Implementation
- **File:** `workspace/apps/docs/app/architecture/page.tsx`
- **Current format:** ASCII diagram stored in `EOS_KNOWLEDGE_MODEL.architecture.diagram`
- **Rendering:** Monospace font in `<pre>` tag
- **Status:** ✅ PROVEN — static, maintainable, text-diff friendly
- **Limitations:** No visual hierarchy, no accessibility, no responsive layout

### Target Integration Points
| Page | Current Diagram Type | Proposed Output | Priority |
|------|----------------------|-----------------|----------|
| `/architecture` | ASCII Topology | SVG Architecture Diagram | P1 |
| `/capabilities` | List table | Capability Dependency Graph | P2 |
| `/execution` | State table | State Machine Diagram | P2 |
| `/gates` | Gate list | Swimlane Process Diagram | P3 |

---

## ANALYSIS

### Output Policy Compliance
| Output Format | Use Case | Docs Compatibility |
|---------------|----------|---------------------|
| Mermaid | Source diagrams that change frequently | ✅ Supported by most docs renderers |
| SVG | Editorial architecture diagrams | ✅ Native browser support |
| HTML + inline SVG | Standalone diagram pages | ⚠️ Requires CSP validation |
| PNG | Previews and presentations | ✅ Universal compatibility |

### Technical Requirements
1. **SVG Sanitization:** Remove any inline scripts, validate geometry
2. **CSP Compatibility:** Ensure no external resource loading (fonts, scripts)
3. **Accessibility:** Include `aria-label`, title, description elements
4. **Responsive:** SVG must scale properly with viewport
5. **Fallback:** Preserve Mermaid/ASCII source for diff and review

### Security Constraints
- No external Google Fonts — use system font stack
- No animation — static output only
- No inline JavaScript in SVG
- All diagrams reviewed before promotion

---

## EXECUTION PLAN

### Phase 1: Architecture Diagram Migration
1. Extract current ASCII topology from `EOS_KNOWLEDGE_MODEL`
2. Generate SVG version using `eos-diagram-design`
3. Validate geometry, accessibility, and rendering
4. Create responsive React component for SVG embedding
5. Add fallback to Mermaid for source review

### Phase 2: Capability Dependency Graph
1. Map 11 EOS skills and their dependencies
2. Generate dependency graph diagram
3. Integrate into `/capabilities` page
4. Add interactive hover states (non-JS fallback)

### Phase 3: Execution State Machine
1. Document execution state transitions
2. Generate state machine diagram
3. Integrate into `/execution` page

### Phase 4: Process Swimlane Diagram
1. Map gate workflow process
2. Generate swimlane diagram
3. Integrate into `/gates` page

---

## INTEGRATION BOUNDARY

```
eos-diagram-design Skill
        |
        v
SVG Output (validated, sanitized)
        |
        v
React SVG Component (responsive, accessible)
        |
        v
workspace/apps/docs Page
        |
        v
Fallback Mermaid Source (in Git, diffable)
```

**Important:** The skill generates the visual output, but EOS retains:
- Source truth in `EOS_KNOWLEDGE_MODEL`
- Version control through Git
- Review and promotion workflow
- Final authority over documentation content

---

## QUALITY GATES

| Gate | Check | Pass Criteria |
|------|-------|----------------|
| Geometry | No overlapping elements, proper spacing | ✅ All elements within viewbox |
| Accessibility | Title, description, aria labels present | ✅ Screen reader compatible |
| Security | No scripts, no external resources | ✅ SVG passes sanitization |
| Rendering | Consistent across browsers | ✅ Chrome, Firefox, Safari render identical |
| Responsive | Scales properly on mobile | ✅ No horizontal overflow |
| Fallback | Mermaid source available | ✅ Git diff shows meaningful changes |

---

## DELIVERABLES

1. **SVG Architecture Diagram** — Replaces ASCII topology on `/architecture` page
2. **React SVG Component** — Reusable responsive diagram wrapper
3. **Fallback Mermaid Source** — Stored alongside SVG for maintainability
4. **Integration Test** — Verifies rendering, accessibility, and security
5. **Documentation Update** — Output policy guidelines for future diagrams

---

## NEXT ACTION

**Immediate next step:** Generate first SVG architecture diagram using `eos-diagram-design` from existing ASCII topology, validate against quality gates, and integrate into `/architecture` page.

---

**Everything Can Change. Work Remains.**

EOS Diagram Design Adoption — P4 Docs Integration Specification v1.0
Generated: 2026-11-27