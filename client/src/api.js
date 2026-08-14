async function request(url) {
  const response = await fetch(url);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

export const api = {
  health: () => request("/api/health"),
  stats: () => request("/api/stats"),
  skills: () => request("/api/skills"),
  candidates: () => request("/api/candidates"),
  candidate: (id) => request(`/api/candidates/${encodeURIComponent(id)}`),
  searchCandidates: (skill) =>
    request(`/api/search/candidates?skill=${encodeURIComponent(skill)}`),
  recommendations: (id) => request(`/api/recommendations/${encodeURIComponent(id)}`)
};
