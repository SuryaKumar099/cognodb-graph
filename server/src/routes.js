import express from "express";
import {driver} from "./db.js";
import { queries } from "./queries.js";

const router = express.Router();

async function run(query, params = {}) {
  const session = driver.session();
  try {
    const result = await session.run(query, params);
    return result.records;
  } finally {
    await session.close();
  }
}

const value = (record, key) => record.get(key);
const toNumber = (value) => {
  if (value && typeof value.toNumber === "function") return value.toNumber();
  return value;
};

router.get("/health", async (_req, res) => {
  try {
    await run("RETURN 1 AS ok");
    res.json({ status: "ok", database: "connected" });
  } catch {
    res.status(503).json({
      status: "error",
      database: "unreachable",
      message: "CognoDB is currently unavailable."
    });
  }
});

router.get("/stats", async (_req, res, next) => {
  try {
    const records = await run(queries.stats);
    res.json(
      records.map((r) => ({
        label: value(r, "label"),
        count: toNumber(value(r, "count"))
      }))
    );
  } catch (error) {
    next(error);
  }
});

router.get("/skills", async (_req, res, next) => {
  try {
    const records = await run(queries.skills);
    res.json(records.map((r) => ({
      name: value(r, "name"),
      category: value(r, "category")
    })));
  } catch (error) {
    next(error);
  }
});

router.get("/candidates", async (_req, res, next) => {
  try {
    const records = await run(queries.candidates);
    res.json(records.map((r) => ({
      id: value(r, "id"),
      name: value(r, "name"),
      title: value(r, "title"),
      experience: toNumber(value(r, "experience")),
      skills: value(r, "skills").filter(Boolean)
    })));
  } catch (error) {
    next(error);
  }
});

router.get("/candidates/:id", async (req, res, next) => {
  try {
    const records = await run(queries.candidateById, {
      candidateId: req.params.id
    });

    if (!records.length) {
      return res.status(404).json({ message: "Candidate not found." });
    }

    const r = records[0];

    res.json({
      candidate: value(r, "candidate"),
      skills: value(r, "skills").filter(Boolean),
      projects: value(r, "projects").filter((p) => p.name),
      companies: value(r, "companies").filter((c) => c.name)
    });
  } catch (error) {
    next(error);
  }
});


router.get("/search/candidates", async (req, res, next) => {
  try {
    const skill = String(req.query.skill || "").trim();

    console.log("Search skill:", skill);

    if (!skill) {
      return res.status(400).json({
        message: "skill query parameter is required."
      });
    }

    const directRecords = await run(
      queries.directCandidatesBySkill,
      { skill }
    );


    const multiHopRecords = await run(
      queries.multiHopCandidatesBySkill,
      { skill }
    );


    const response = {
      skill,

      direct: directRecords.map((r) => ({
        id: value(r, "id"),
        name: value(r, "name"),
        title: value(r, "title"),
        experience: toNumber(value(r, "experience")),
        skills: value(r, "skills") || []
      })),

      viaProjects: multiHopRecords.map((r) => ({
        id: value(r, "id"),
        name: value(r, "name"),
        title: value(r, "title"),
        experience: toNumber(value(r, "experience")),
        skills: value(r, "skills") || [],
        matchingProjects: value(r, "matchingProjects") || []
      }))
    };


    res.json(response);

  } catch (error) {
    console.error("Search candidates error:", error);
    next(error);
  }
});

router.get("/recommendations/:candidateId", async (req, res, next) => {
  try {
    const records = await run(queries.relatedSkills, {
      candidateId: req.params.candidateId
    });

    res.json(
      records.map((r) => ({
        skill: value(r, "skill"),
        category: value(r, "category"),
        projectCount: toNumber(value(r, "projectCount")),
        projects: value(r, "projects")
      }))
    );
  } catch (error) {
    next(error);
  }
});

export default router;