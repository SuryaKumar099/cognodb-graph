import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  Database,
  Network,
  Search,
  Sparkles,
  Users
} from "lucide-react";
import { api } from "./api.js";

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-icon"><Icon size={20} /></div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function CandidateCard({ candidate, onSelect }) {
  return (
    <button className="candidate-card" onClick={() => onSelect(candidate.id)}>
      <div className="avatar">
        {candidate.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}
      </div>

      <div className="candidate-main">
        <div className="candidate-title-row">
          <div>
            <h3>{candidate.name}</h3>
            <p>{candidate.title}</p>
          </div>
          <ArrowRight size={18} />
        </div>

        <div className="meta">
          <span>{candidate.experience} years</span>
          <span>{candidate.skills.length} skills</span>
        </div>

        <div className="chips">
          {candidate.skills.slice(0, 5).map((skill) => (
            <span className="chip" key={skill}>{skill}</span>
          ))}
        </div>
      </div>
    </button>
  );
}

export default function App() {
  const [stats, setStats] = useState([]);
  const [skills, setSkills] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [selected, setSelected] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState("");

  const visibleCandidates = useMemo(() => {
    if (searchResults) return searchResults.viaProjects;
    const term = query.toLowerCase().trim();
    if (!term) return candidates;
    return candidates.filter((candidate) =>
      [candidate.name, candidate.title, ...candidate.skills]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [candidates, query, searchResults]);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [statsData, skillsData, candidatesData] = await Promise.all([
          api.stats(),
          api.skills(),
          api.candidates()
        ]);
        setStats(statsData);
        setSkills(skillsData);
        setCandidates(candidatesData);
        if (candidatesData[0]) setSelectedId(candidatesData[0].id);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  useEffect(() => {
    if (!selectedId) return;

    async function loadDetail() {
      try {
        setDetailLoading(true);
        const [detail, recommendationsData] = await Promise.all([
          api.candidate(selectedId),
          api.recommendations(selectedId)
        ]);
        setSelected(detail);
        setRecommendations(recommendationsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setDetailLoading(false);
      }
    }

    loadDetail();
  }, [selectedId]);

  async function searchBySkill() {
    const value = query.trim();
    if (!value) {
      setSearchResults(null);
      return;
    }

    try {
      setSearchLoading(true);
      setError("");
      const result = await api.searchCandidates(value);
      setSearchResults(result);
      if (result?.viaProjects[0]) setSelectedId(result?.viaProjects[0]?.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setSearchLoading(false);
    }
  }

  function clearSearch() {
    setQuery("");
    setSearchResults(null);
  }

  const count = (label) => stats.find((item) => item.label === label)?.count ?? 0;

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><Network size={22} /></div>
          <div>
            <strong>GraphMatch</strong>
            <span>CognoDB Explorer</span>
          </div>
        </div>

        <div className="connection">
          <CheckCircle2 size={16} />
          Connected to graph
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <div>
            <div className="eyebrow"><Sparkles size={15} /> RELATIONSHIP INTELLIGENCE</div>
            <h1>Explore people through their <em>connections.</em></h1>
            <p>
              Discover candidates, project experience and related skills using
              graph traversals instead of a collection of disconnected tables.
            </p>
          </div>

          <div className="graph-visual">
            <div className="node node-a">Candidate</div>
            <div className="line line-a" />
            <div className="node node-b">Project</div>
            <div className="line line-b" />
            <div className="node node-c">Skill</div>
          </div>
        </section>

        {error && (
          <div className="error-banner">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <section className="stats-grid">
          <StatCard icon={Users} label="Candidates" value={count("Candidate")} />
          <StatCard icon={Sparkles} label="Skills" value={count("Skill")} />
          <StatCard icon={BriefcaseBusiness} label="Projects" value={count("Project")} />
          <StatCard icon={Database} label="Companies" value={count("Company")} />
        </section>

        <section className="workspace">
          <div className="panel explorer">
            <div className="panel-header">
              <div>
                <span className="section-kicker">GRAPH SEARCH</span>
                <h2>Find candidates</h2>
              </div>
              <span className="result-count">{visibleCandidates.length}</span>
            </div>

            <div className="search-box">
              <Search size={18} />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSearchResults(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") searchBySkill();
                }}
                placeholder="Search name, skill or title..."
              />
              <button onClick={searchBySkill} disabled={searchLoading}>
                {searchLoading ? "Searching..." : "Graph search"}
              </button>
            </div>

            <div className="quick-skills">
              <span>Try:</span>
              {skills.slice(0, 6).map((skill) => (
                <button
                  key={skill.name}
                  onClick={() => {
                    setQuery(skill.name);
                    setSearchResults(null);
                  }}
                >
                  {skill.name}
                </button>
              ))}
            </div>

            {searchResults && (
              <div className="search-mode">
                <span>
                  Multi-hop results for <strong>{searchResults.skill}</strong>
                </span>
                <button onClick={clearSearch}>Clear</button>
              </div>
            )}

            <div className="candidate-list">
              {loading ? (
                <div className="state">Loading graph data...</div>
              ) : visibleCandidates.length === 0 ? (
                <div className="state">
                  <Search size={28} />
                  <strong>No candidates found</strong>
                  <span>Try another name or skill.</span>
                </div>
              ) : (
                visibleCandidates.map((candidate) => (
                  <CandidateCard
                    key={candidate.id}
                    candidate={candidate}
                    onSelect={setSelectedId}
                  />
                ))
              )}
            </div>
          </div>

          <aside className="panel details">
            {detailLoading || !selected ? (
              <div className="state">Loading candidate...</div>
            ) : (
              <>
                <div className="detail-head">
                  <div className="avatar large">
                    {selected.candidate.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}
                  </div>
                  <div>
                    <span className="section-kicker">CANDIDATE PROFILE</span>
                    <h2>{selected.candidate.name}</h2>
                    <p>{selected.candidate.title}</p>
                  </div>
                </div>

                <div className="detail-block">
                  <h3>Skills</h3>
                  <div className="chips">
                    {selected.skills.map((skill) => (
                      <span className="chip active" key={skill}>{skill}</span>
                    ))}
                  </div>
                </div>

                <div className="detail-block">
                  <h3>Project experience</h3>
                  <div className="project-list">
                    {selected.projects.filter((p) => p.name).map((project) => (
                      <div className="project-row" key={`${project.name}-${project.role}`}>
                        <div>
                          <strong>{project.name}</strong>
                          <span>{project.role}</span>
                        </div>
                        <BriefcaseBusiness size={17} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="recommendation">
                  <div className="recommendation-head">
                    <div>
                      <span className="section-kicker">GRAPH TRAVERSAL</span>
                      <h3>Related skills</h3>
                    </div>
                    <Sparkles size={18} />
                  </div>

                  <p>
                    Skills discovered through projects this candidate worked on,
                    excluding skills they already have.
                  </p>

                  {recommendations.length === 0 ? (
                    <span className="muted">No additional relationships found.</span>
                  ) : (
                    <div className="recommendation-list">
                      {recommendations.map((item) => (
                        <div className="recommendation-row" key={item.skill}>
                          <div>
                            <strong>{item.skill}</strong>
                            <span>{item.category} · {item.projectCount} project(s)</span>
                          </div>
                          <ArrowRight size={16} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </aside>
        </section>
      </main>

      <footer>
        <span>GraphMatch · Wexa AI Take-Home Assignment</span>
        <span>React · Express · Neo4j Driver · CognoDB</span>
      </footer>
    </div>
  );
}
