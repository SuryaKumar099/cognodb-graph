# GraphMatch — CognoDB Graph Explorer

A full-stack JavaScript application for the Wexa AI CognoDB take-home assignment.

## Use case

**GraphMatch** helps a recruiter explore relationships between candidates, skills, projects and companies.

The application answers graph-native questions such as:

- Which candidates have a particular skill?
- Which candidates are connected to a project through multiple hops?
- Which skills are commonly connected to a candidate's existing skills?
- Which companies have worked with candidates who share a target skill?

## Why a graph database?

The important information in this application is the network of relationships:

`Candidate -> HAS_SKILL -> Skill`
`Candidate -> WORKED_ON -> Project`
`Project -> USED_SKILL -> Skill`
`Candidate -> WORKED_AT -> Company`

A relational database can model these tables, but relationship-heavy discovery requires repeated joins. In a graph database, traversals are direct and can naturally answer multi-hop questions such as:

`Candidate -> WORKED_ON -> Project -> USED_SKILL -> Skill`

The recommendation query also finds related skills through shared projects, which is awkward to express and maintain with multiple relational joins.

## Data model

```mermaid
graph LR
    C[Candidate] -->|HAS_SKILL| S[Skill]
    C -->|WORKED_ON| P[Project]
    C -->|WORKED_AT| CO[Company]
    P -->|USED_SKILL| S
    P -->|FOR_CLIENT| CO
```

### Nodes

- Candidate: `id`, `name`, `title`, `experience`
- Skill: `name`, `category`
- Project: `id`, `name`, `description`
- Company: `name`, `industry`

### Relationships

- `Candidate-[:HAS_SKILL]->Skill`
- `Candidate-[:WORKED_ON {role}]->Project`
- `Candidate-[:WORKED_AT {fromYear,toYear}]->Company`
- `Project-[:USED_SKILL]->Skill`
- `Project-[:FOR_CLIENT]->Company`

## Assignment requirements covered

- Thoughtful graph data model: yes
- Typed relationships and properties: yes
- Realistic seed data: yes
- Seed script: `server/src/seed.js`
- Multi-hop traversal: `findCandidatesBySkill` and `relatedSkills`
- Relationally awkward graph query: `relatedSkills`
- Parameterised Cypher: all runtime queries use `$parameters`
- Official Neo4j JavaScript driver: `neo4j-driver`
- Environment variables for secrets: yes
- Graceful database error handling: yes
- Functional web application: React + Express
- Loading, empty and error states: yes

## Project structure

```text
cognodb-graph-explorer/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   └── package.json
├── server/
│   └── src/
│       ├── config.js
│       ├── db.js
│       ├── queries.js
│       ├── routes.js
│       ├── seed.js
│       └── server.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 1. Create CognoDB

Create a free CognoDB Cloud instance as described in the assignment.

You need:

```env
COGNODB_URI=bolt+s://<instance-id>.databases.cognodb.cloud
COGNODB_USER=cognodb
COGNODB_PASSWORD=<generated-password>
```

The password is shown once, so save it securely.

## 2. Install

```bash
npm install
npm install --prefix client
npm install --prefix server
```

## 3. Configure environment

Copy `.env.example` to `.env` and add your CognoDB credentials.

```bash
cp .env.example .env
```

Never commit `.env`.

## 4. Seed the database

```bash
npm run seed
```

This creates constraints and realistic sample data.

## 5. Run the application

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

The API runs on:

```text
http://localhost:5000
```

## Main Cypher queries

### Direct skill search

```cypher
MATCH (c:Candidate)-[:HAS_SKILL]->(s:Skill)
WHERE toLower(s.name) = toLower($skill)
RETURN c
ORDER BY c.experience DESC
```

### Multi-hop candidate search

```cypher
MATCH (c:Candidate)-[:WORKED_ON]->(p:Project)-[:USED_SKILL]->(s:Skill)
WHERE toLower(s.name) = toLower($skill)
RETURN DISTINCT c, collect(DISTINCT p.name) AS projects
ORDER BY c.experience DESC
```

### Graph recommendation query

```cypher
MATCH (c:Candidate {id: $candidateId})-[:WORKED_ON]->(p:Project)-[:USED_SKILL]->(s:Skill)
WHERE NOT (c)-[:HAS_SKILL]->(s)
RETURN s.name AS skill, count(DISTINCT p) AS projectCount
ORDER BY projectCount DESC, skill
LIMIT 8
```

The third query is intentionally graph-oriented: it discovers skills connected to the candidate through projects while excluding skills the candidate already has.

## API

- `GET /api/health`
- `GET /api/stats`
- `GET /api/skills`
- `GET /api/candidates`
- `GET /api/candidates/:id`
- `GET /api/search/candidates?skill=React`
- `GET /api/recommendations/:candidateId`

## Production build

```bash
npm run build
npm start
```

The Express server serves the built React application when `client/dist` exists.

## Submission checklist

Before submitting:

- [ ] Create CognoDB instance
- [ ] Add credentials to deployment environment
- [ ] Run seed script
- [ ] Test all graph queries
- [ ] Take UI screenshots
- [ ] Deploy frontend/backend
- [ ] Keep CognoDB instance running
- [ ] Record a short screen recording
- [ ] Push source to GitHub
- [ ] Do not commit `.env`
- [ ] Email repository/demo links to `hr@wexa.ai`
