# Obsidian Signal Design System — Defect Shield

**Prepared by:** Agent 03 — UI/UX Design Director

---

## 1. Visual Identity & Philosophy

Obsidian Signal is built around precision, clarity, and calm authority—inspired by Emil Kowalski's attention to micro-interactions and modern developer tooling. No decorative gradients, no floating AI sparkles, no glassmorphism bloat. Every pixel serves comprehension.

## 2. Color Tokens

### Dark Theme (Default)
| Token | Hex | Usage |
|-------|-----|-------|
| `--bg-primary` | `#111827` | App canvas & page background |
| `--bg-secondary` | `#1F2937` | Sidebar, topbar, recessed panels |
| `--bg-surface` | `#273449` | Cards, modals, elevated surfaces |
| `--border-subtle` | `#334155` | Hairline 1px borders |
| `--accent-primary` | `#14B8A6` | Primary actions, active nav, focus rings |
| `--accent-secondary` | `#22D3EE` | Code highlights, secondary indicators |
| `--text-primary` | `#F8FAFC` | Headings, primary copy |
| `--text-secondary` | `#94A3B8` | Labels, metadata, timestamps |
| `--status-success` | `#22C55E` | Fixed/verified states, passing tests |
| `--status-warning` | `#F59E0B` | Medium severity, rate-limit notices |
| `--status-critical` | `#EF4444` | Critical defects, destructive actions |
| `--status-info` | `#3B82F6` | Informational badges, open status |

### Light Theme
| Token | Hex | Usage |
|-------|-----|-------|
| `--bg-primary` | `#F8FAFC` | App canvas |
| `--bg-secondary` | `#F1F5F9` | Sidebar & recessed panels |
| `--bg-surface` | `#FFFFFF` | Cards & elevated surfaces |
| `--border-subtle` | `#E2E8F0` | Hairline 1px borders |
| `--text-primary` | `#0F172A` | Primary text |
| `--text-secondary` | `#475569` | Secondary text |
| Accents & Semantic | Same high-contrast Teal/Cyan/Semantic palette adjusted for WCAG AA on light surfaces |

## 3. Typography
- **Headings:** `Manrope` (600, 700), tight tracking (`-0.02em`)
- **Interface:** `Inter` (400, 500, 600)
- **Code & Stack Traces:** `JetBrains Mono` (400, 500), `tabular-nums` for line numbers and metrics

## 4. Geometry & Motion
- **Border Radius:** Restrained (`6px` inputs/buttons, `8px` cards/panels, `10px` modals).
- **Spacing Scale:** 4px base (`4, 8, 12, 16, 20, 24, 32, 48, 64`).
- **Motion:** Purposeful `150ms–200ms cubic-bezier(0.16, 1, 0.3, 1)` transitions for drawers, tabs, and hover states. Zero gratuitous bounce or pulse animations.
