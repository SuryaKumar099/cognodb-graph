export const queries = {
  stats: `
    MATCH (n)
    WITH labels(n) AS labels, count(n) AS count
    UNWIND labels AS label
    RETURN label, sum(count) AS count
    ORDER BY label
  `,

  skills: `
    MATCH (s:Skill)
    RETURN s.name AS name, s.category AS category
    ORDER BY s.name
  `,

  candidates: `
    MATCH (c:Candidate)
    OPTIONAL MATCH (c)-[:HAS_SKILL]->(s:Skill)
    RETURN c.id AS id,
           c.name AS name,
           c.title AS title,
           c.experience AS experience,
           collect(s.name) AS skills
    ORDER BY c.experience DESC, c.name
  `,

  candidateById: `
    MATCH (c:Candidate {id: $candidateId})
    OPTIONAL MATCH (c)-[hs:HAS_SKILL]->(s:Skill)
    OPTIONAL MATCH (c)-[wo:WORKED_ON]->(p:Project)
    OPTIONAL MATCH (c)-[wa:WORKED_AT]->(company:Company)
    RETURN c {
      .id,
      .name,
      .title,
      .experience
    } AS candidate,
    collect(DISTINCT s.name) AS skills,
    collect(DISTINCT {
      name: p.name,
      role: wo.role
    }) AS projects,
    collect(DISTINCT {
      name: company.name,
      fromYear: wa.fromYear,
      toYear: wa.toYear
    }) AS companies
  `,

  directCandidatesBySkill: `
    MATCH (c:Candidate)-[:HAS_SKILL]->(s:Skill)
    WHERE toLower(s.name) = toLower($skill)
    RETURN c.id AS id,
           c.name AS name,
           c.title AS title,
           c.experience AS experience,
           [ (c)-[:HAS_SKILL]->(skill:Skill) | skill.name ] AS skills
    ORDER BY c.experience DESC, c.name
  `,

  multiHopCandidatesBySkill: `
    MATCH (c:Candidate)-[:WORKED_ON]->(p:Project)-[:USED_SKILL]->(s:Skill)
    WHERE toLower(s.name) = toLower($skill)
    RETURN DISTINCT c.id AS id,
           c.name AS name,
           c.title AS title,
           c.experience AS experience,
           collect(DISTINCT p.name) AS matchingProjects,
           [ (c)-[:HAS_SKILL]->(skill:Skill) | skill.name ] AS skills
    ORDER BY c.experience DESC, c.name
  `,

  relatedSkills: `
    MATCH (c:Candidate {id: $candidateId})-[:WORKED_ON]->(p:Project)-[:USED_SKILL]->(s:Skill)
    WHERE NOT (c)-[:HAS_SKILL]->(s)
    RETURN s.name AS skill,
           s.category AS category,
           count(DISTINCT p) AS projectCount,
           collect(DISTINCT p.name) AS projects
    ORDER BY projectCount DESC, skill
    LIMIT 8
  `
};

export const seedQueries = {
  constraints: [
    "CREATE CONSTRAINT candidate_id IF NOT EXISTS FOR (c:Candidate) REQUIRE c.id IS UNIQUE",
    "CREATE CONSTRAINT project_id IF NOT EXISTS FOR (p:Project) REQUIRE p.id IS UNIQUE",
    "CREATE CONSTRAINT skill_name IF NOT EXISTS FOR (s:Skill) REQUIRE s.name IS UNIQUE",
    "CREATE CONSTRAINT company_name IF NOT EXISTS FOR (c:Company) REQUIRE c.name IS UNIQUE"
  ],

  clear: "MATCH (n) DETACH DELETE n",

  createData: `
    UNWIND $candidates AS candidate
    MERGE (c:Candidate {id: candidate.id})
    SET c.name = candidate.name,
        c.title = candidate.title,
        c.experience = candidate.experience
  `,

  createSkills: `
    UNWIND $skills AS item
    MERGE (s:Skill {name: item.name})
    SET s.category = item.category
  `,

  createProjects: `
    UNWIND $projects AS item
    MERGE (p:Project {id: item.id})
    SET p.name = item.name,
        p.description = item.description
  `,

  createCompanies: `
    UNWIND $companies AS item
    MERGE (c:Company {name: item.name})
    SET c.industry = item.industry
  `,

  relationships: `
    UNWIND $candidateSkills AS item
    MATCH (c:Candidate {id: item.candidateId})
    MATCH (s:Skill {name: item.skill})
    MERGE (c)-[:HAS_SKILL]->(s)
  `,

  workProjects: `
    UNWIND $workProjects AS item
    MATCH (c:Candidate {id: item.candidateId})
    MATCH (p:Project {id: item.projectId})
    MERGE (c)-[r:WORKED_ON]->(p)
    SET r.role = item.role
  `,

  projectSkills: `
    UNWIND $projectSkills AS item
    MATCH (p:Project {id: item.projectId})
    MATCH (s:Skill {name: item.skill})
    MERGE (p)-[:USED_SKILL]->(s)
  `,

  workCompanies: `
    UNWIND $workCompanies AS item
    MATCH (c:Candidate {id: item.candidateId})
    MATCH (co:Company {name: item.company})
    MERGE (c)-[r:WORKED_AT]->(co)
    SET r.fromYear = item.fromYear,
        r.toYear = item.toYear
  `,

  projectCompanies: `
    UNWIND $projectCompanies AS item
    MATCH (p:Project {id: item.projectId})
    MATCH (co:Company {name: item.company})
    MERGE (p)-[:FOR_CLIENT]->(co)
  `
};
