# Graph Report - .  (2026-06-21)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 178 nodes · 233 edges · 19 communities (11 shown, 8 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.9)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 6|Community 6]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 10|Community 10]]
- [[_COMMUNITY_Community 11|Community 11]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 16 edges
2. `compilerOptions` - 16 edges
3. `getSession()` - 10 edges
4. `Icon()` - 9 edges
5. `scripts` - 9 edges
6. `Shell()` - 7 edges
7. `prisma` - 6 edges
8. `meds` - 5 edges
9. `Register()` - 5 edges
10. `Sanctuary Full-Stack Agent Prompt` - 4 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `getSession()`  [EXTRACTED]
  app/api/auth/me/route.ts → lib/auth.ts
- `PATCH()` --calls--> `getSession()`  [EXTRACTED]
  app/api/notifications/read-all/route.ts → lib/auth.ts
- `GET()` --calls--> `getSession()`  [EXTRACTED]
  app/api/notifications/route.ts → lib/auth.ts
- `Auth Login Route (Local/Demo)` --implements--> `Role Selection Login`  [INFERRED]
  app/api/auth/login/route.local.txt → role_selection_login.html
- `Auth Login Route (Prisma/DB)` --implements--> `Role Selection Login`  [INFERRED]
  app/api/auth/login/route.prisma.txt → role_selection_login.html

## Import Cycles
- None detected.

## Communities (19 total, 8 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.11
Nodes (13): Builder(), Brand(), doctors, inventory, meds, Role, Shell(), Icon() (+5 more)

### Community 1 - "Community 1"
Cohesion: 0.14
Nodes (14): createToken(), getSession(), requireRole(), secret, Session, prisma, demos, POST() (+6 more)

### Community 2 - "Community 2"
Cohesion: 0.10
Nodes (21): devDependencies, tsx, @types/node, @types/react, @types/react-dom, typescript, vitest, name (+13 more)

### Community 3 - "Community 3"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 4 - "Community 4"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 5 - "Community 5"
Cohesion: 0.22
Nodes (9): Auth Login Route (Local/Demo), Auth Login Route (Prisma/DB), Prisma Client (Eager), Prisma Client (Original), Role Selection Login, Doctor Role, Patient Role, Pharmacy Role (+1 more)

### Community 7 - "Community 7"
Cohesion: 0.22
Nodes (9): dependencies, @anthropic-ai/sdk, bcryptjs, jose, next, @prisma/client, react, react-dom (+1 more)

## Knowledge Gaps
- **73 isolated node(s):** `schema`, `demos`, `metadata`, `choices`, `orders` (+68 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Icon()` connect `Community 0` to `Community 8`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Why does `dependencies` connect `Community 7` to `Community 2`?**
  _High betweenness centrality (0.013) - this node is a cross-community bridge._
- **What connects `schema`, `demos`, `metadata` to the rest of the system?**
  _73 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.10952380952380952 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.14333333333333334 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._