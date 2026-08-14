// Direct candidate -> skill lookup
MATCH (c:Candidate)-[:HAS_SKILL]->(s:Skill)
WHERE toLower(s.name) = toLower($skill)
RETURN c.id AS id, c.name AS name, c.title AS title
ORDER BY c.experience DESC;

// Required multi-hop traversal:
// Candidate -> Project -> Skill
MATCH (c:Candidate)-[:WORKED_ON]->(p:Project)-[:USED_SKILL]->(s:Skill)
WHERE toLower(s.name) = toLower($skill)
RETURN DISTINCT c.name AS candidate,
       collect(DISTINCT p.name) AS matchingProjects
ORDER BY candidate;

// Graph-oriented recommendation:
// Candidate -> Project -> Skill,
// excluding skills already connected directly to the candidate.
MATCH (c:Candidate {id: $candidateId})-[:WORKED_ON]->(p:Project)-[:USED_SKILL]->(s:Skill)
WHERE NOT (c)-[:HAS_SKILL]->(s)
RETURN s.name AS skill,
       count(DISTINCT p) AS projectCount,
       collect(DISTINCT p.name) AS projects
ORDER BY projectCount DESC, skill
LIMIT 8;
