import  {driver}  from "./db.js";
import { seedQueries } from "./queries.js";

const candidates = [
  { id: "c1", name: "Ananya Rao", title: "Senior Frontend Engineer", experience: 6 },
  { id: "c2", name: "Rahul Mehta", title: "Full Stack Developer", experience: 5 },
  { id: "c3", name: "Priya Sharma", title: "Backend Engineer", experience: 7 },
  { id: "c4", name: "Arjun Nair", title: "React Developer", experience: 4 },
  { id: "c5", name: "Meera Iyer", title: "Platform Engineer", experience: 8 },
  { id: "c6", name: "Kiran Das", title: "Software Engineer", experience: 3 }
];

const skills = [
  { name: "React", category: "Frontend" },
  { name: "JavaScript", category: "Frontend" },
  { name: "Node.js", category: "Backend" },
  { name: "Express.js", category: "Backend" },
  { name: "MongoDB", category: "Database" },
  { name: "PostgreSQL", category: "Database" },
  { name: "GraphQL", category: "API" },
  { name: "Redis", category: "Infrastructure" },
  { name: "Docker", category: "DevOps" },
  { name: "AWS", category: "Cloud" },
  { name: "TypeScript", category: "Frontend" },
  { name: "Next.js", category: "Frontend" }
];

const projects = [
  { id: "p1", name: "Retail360", description: "Retail analytics and commerce platform." },
  { id: "p2", name: "HealthConnect", description: "Patient and provider workflow platform." },
  { id: "p3", name: "FinFlow", description: "Financial workflow and reporting system." },
  { id: "p4", name: "TravelSphere", description: "Travel booking and partner platform." },
  { id: "p5", name: "MediaHub", description: "Content management and media delivery platform." },
  { id: "p6", name: "LogisticsIQ", description: "Fleet and delivery optimization platform." }
];

const companies = [
  { name: "Nova Retail", industry: "Retail" },
  { name: "BlueHealth", industry: "Healthcare" },
  { name: "Vertex Finance", industry: "Finance" },
  { name: "Orbit Travel", industry: "Travel" },
  { name: "PixelWorks", industry: "Media" },
  { name: "SwiftLogix", industry: "Logistics" }
];

const candidateSkills = [
  { candidateId: "c1", skill: "React" },
  { candidateId: "c1", skill: "JavaScript" },
  { candidateId: "c1", skill: "TypeScript" },
  { candidateId: "c1", skill: "Next.js" },

  { candidateId: "c2", skill: "React" },
  { candidateId: "c2", skill: "Node.js" },
  { candidateId: "c2", skill: "MongoDB" },
  { candidateId: "c2", skill: "Docker" },

  { candidateId: "c3", skill: "Node.js" },
  { candidateId: "c3", skill: "Express.js" },
  { candidateId: "c3", skill: "PostgreSQL" },
  { candidateId: "c3", skill: "AWS" },

  { candidateId: "c4", skill: "React" },
  { candidateId: "c4", skill: "JavaScript" },
  { candidateId: "c4", skill: "Next.js" },

  { candidateId: "c5", skill: "Node.js" },
  { candidateId: "c5", skill: "GraphQL" },
  { candidateId: "c5", skill: "Redis" },
  { candidateId: "c5", skill: "AWS" },

  { candidateId: "c6", skill: "JavaScript" },
  { candidateId: "c6", skill: "MongoDB" },
  { candidateId: "c6", skill: "Docker" }
];

const workProjects = [
  { candidateId: "c1", projectId: "p1", role: "Frontend Lead" },
  { candidateId: "c1", projectId: "p5", role: "Frontend Engineer" },
  { candidateId: "c2", projectId: "p1", role: "Full Stack Engineer" },
  { candidateId: "c2", projectId: "p4", role: "Full Stack Engineer" },
  { candidateId: "c3", projectId: "p2", role: "Backend Lead" },
  { candidateId: "c3", projectId: "p3", role: "Backend Engineer" },
  { candidateId: "c4", projectId: "p5", role: "Frontend Engineer" },
  { candidateId: "c4", projectId: "p4", role: "Frontend Engineer" },
  { candidateId: "c5", projectId: "p3", role: "Platform Lead" },
  { candidateId: "c5", projectId: "p6", role: "Platform Engineer" },
  { candidateId: "c6", projectId: "p1", role: "Software Engineer" },
  { candidateId: "c6", projectId: "p6", role: "Software Engineer" }
];

const projectSkills = [
  { projectId: "p1", skill: "React" },
  { projectId: "p1", skill: "Node.js" },
  { projectId: "p1", skill: "MongoDB" },
  { projectId: "p1", skill: "Docker" },

  { projectId: "p2", skill: "Node.js" },
  { projectId: "p2", skill: "Express.js" },
  { projectId: "p2", skill: "PostgreSQL" },
  { projectId: "p2", skill: "AWS" },

  { projectId: "p3", skill: "Node.js" },
  { projectId: "p3", skill: "GraphQL" },
  { projectId: "p3", skill: "Redis" },
  { projectId: "p3", skill: "AWS" },

  { projectId: "p4", skill: "React" },
  { projectId: "p4", skill: "Next.js" },
  { projectId: "p4", skill: "GraphQL" },

  { projectId: "p5", skill: "React" },
  { projectId: "p5", skill: "TypeScript" },
  { projectId: "p5", skill: "Next.js" },

  { projectId: "p6", skill: "Node.js" },
  { projectId: "p6", skill: "Redis" },
  { projectId: "p6", skill: "Docker" }
];

const workCompanies = [
  { candidateId: "c1", company: "Nova Retail", fromYear: 2021, toYear: 2024 },
  { candidateId: "c1", company: "PixelWorks", fromYear: 2024, toYear: 2026 },
  { candidateId: "c2", company: "Nova Retail", fromYear: 2022, toYear: 2026 },
  { candidateId: "c3", company: "BlueHealth", fromYear: 2019, toYear: 2023 },
  { candidateId: "c3", company: "Vertex Finance", fromYear: 2023, toYear: 2026 },
  { candidateId: "c4", company: "PixelWorks", fromYear: 2022, toYear: 2025 },
  { candidateId: "c5", company: "Vertex Finance", fromYear: 2018, toYear: 2023 },
  { candidateId: "c5", company: "SwiftLogix", fromYear: 2023, toYear: 2026 },
  { candidateId: "c6", company: "Nova Retail", fromYear: 2023, toYear: 2026 }
];

const projectCompanies = [
  { projectId: "p1", company: "Nova Retail" },
  { projectId: "p2", company: "BlueHealth" },
  { projectId: "p3", company: "Vertex Finance" },
  { projectId: "p4", company: "Orbit Travel" },
  { projectId: "p5", company: "PixelWorks" },
  { projectId: "p6", company: "SwiftLogix" }
];

async function seed() {
  const session = driver.session();

  try {
    console.log("Creating constraints...");
    for (const query of seedQueries.constraints) {
      await session.run(query);
    }

    console.log("Clearing previous graph...");
    await session.run(seedQueries.clear);

    console.log("Creating nodes...");
    await session.run(seedQueries.createData, { candidates });
    await session.run(seedQueries.createSkills, { skills });
    await session.run(seedQueries.createProjects, { projects });
    await session.run(seedQueries.createCompanies, { companies });

    console.log("Creating relationships...");
    await session.run(seedQueries.relationships, { candidateSkills });
    await session.run(seedQueries.workProjects, { workProjects });
    await session.run(seedQueries.projectSkills, { projectSkills });
    await session.run(seedQueries.workCompanies, { workCompanies });
    await session.run(seedQueries.projectCompanies, { projectCompanies });

    console.log("Seed completed successfully.");
  } catch (error) {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  } finally {
    await session.close();
    await driver.close();
  }
}

seed();
