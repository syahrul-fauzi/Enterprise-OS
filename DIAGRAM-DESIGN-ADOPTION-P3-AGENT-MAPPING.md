# EOS DIAGRAM DESIGN ADOPTION — P3 AGENT COMPOSITION MAPPING
**Status: IN PROGRESS | Agent Compatibility Assessment**

## EXECUTIVE SUMMARY
Pemetaan penggunaan skill `eos-diagram-design` ke agent EOS yang sudah ada, tanpa membuat agent baru, orchestrator baru, atau Core primitive baru.

## AGENT CAPABILITY MAPPING
| EOS Agent | Primary Diagram Usage | Priority |
|-----------|-----------------------|----------|
| CEO | Executive architecture & strategy | P2 |
| CTO | Technical architecture | P1 |
| Architect | Architecture reasoning | P1 |
| Engineering | Implementation & code flow | P1 |
| Product | Product experience | P2 |
| Data | Data architecture | P1 |
| Governance | Control & policy | P1 |
| CISO | Security architecture | P2 |
| COO | Operational workflow | P2 |
| Observability | Operational intelligence | P2 |

## CAPABILITY DOMAINS
| Domain | Diagrams | Target Agents |
|--------|----------|----------------|
| Architecture Intelligence | Architecture, Architecture Delta, Dependency Graph, Layer Stack, Deployment | CTO, Architect, Engineering |
| Execution Intelligence | Sequence, State Machine, Process, Swimlane, Event Modeling | Engineering, Operations, Agent Execution |
| Data Intelligence | ER/Data Model, Data Flow, Sankey, Database Schema, DP Integration | Data, Integration Engineers |
| Governance & Assurance Intelligence | Requirement Traceability, Security Matrix, Fishbone, Timeline | Governance, CISO, Assurance |
| Strategic Intelligence | Wardley Map, Quadrant, Radar, Story Map, User Journey | CEO, Product, Business |
| Knowledge & Communication Intelligence | Loop/Flywheel, Steps, Nested, Org Chart, Exploded Axonometric | Documentation, Onboarding, Knowledge Communication |

## OUTPUT POLICY
| Output Format | Usage |
|---------------|-------|
| Mermaid | Maintainable source diagrams that require frequent changes |
| SVG | Editorial documentation, embedding into docs |
| HTML + inline SVG | Standalone viewing, published documentation |
| PNG | Presentations, visual previews |

## QUALITY GATES
- Geometry validation
- Accessibility verification
- Rendering consistency
- Documentation alignment
- Security & privacy checks

## NEXT STEP
Melanjutkan ke P4 — Docs Integration dengan memeriksa kompatibilitas `workspace/apps/docs` dengan output skill.