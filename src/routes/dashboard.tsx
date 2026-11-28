import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  Search,
  ArrowRight,
  SlidersHorizontal,
  ScanLine,
  Target,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SiteHeader, Footer } from "@/components/site-header";
import { InternshipCard } from "@/components/internship-card";
import { useAccount } from "@/components/account-provider";
import { getProfile } from "@/lib/internships.functions";
import { demoProfile, matchInternship, pageHead, interestOptions } from "@/lib/matching";
import { internshipsQuery } from "./index";
export const Route = createFileRoute("/dashboard")({
  head: () =>
    pageHead(
      "Your internship matches",
      "Discover internships ranked by your skills, interests and work preferences with transparent match scores.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(internshipsQuery),
  component: Dashboard,
});
function Dashboard() {
  const { data: jobs } = useSuspenseQuery(internshipsQuery);
  const { user } = useAccount();
  const read = useServerFn(getProfile);
  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => read(),
    enabled: !!user,
  });
  const [search, setSearch] = useState("");
  const [domain, setDomain] = useState("All");
  const [type, setType] = useState("All types");
  const [sort, setSort] = useState("match");
  const [filters, setFilters] = useState(false);
  const active = profile?.onboarded ? profile : demoProfile;
  const filtered = jobs
    .filter(
      (j) =>
        `${j.title} ${j.company} ${j.location} ${j.skills.join(" ")}`
          .toLowerCase()
          .includes(search.toLowerCase()) &&
        (domain === "All" || j.domain === domain) &&
        (type === "All types" || j.work_type === type),
    )
    .sort((a, b) =>
      sort === "stipend"
        ? b.stipend - a.stipend
        : sort === "newest"
          ? b.created_at.localeCompare(a.created_at)
          : matchInternship(b, active).score - matchInternship(a, active).score,
    );
  return (
    <>
      <SiteHeader />
      <main className="dashboard-page">
        <div className="dashboard-heading">
          <div>
            <span className="section-kicker">YOUR OPPORTUNITIES, IN FOCUS</span>
            <h1>
              {profile?.onboarded
                ? `Your next chapter, ${profile.name.split(" ")[0]}.`
                : "Good things are a match away."}
            </h1>
            <p>
              {profile?.onboarded
                ? "Opportunities that connect your strengths with your ambitions."
                : "Explore a few possibilities. Your perfect fit could be right here."}
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to="/profile">
              {profile?.onboarded ? "Edit my profile" : "Build my profile"}
              <ArrowRight />
            </Link>
          </Button>
        </div>
        {!profile?.onboarded && (
          <div className="sample-banner">
            <ScanLine />
            <div>
              <strong>Meet your potential.</strong>
              <p>
                These sample matches use React, JavaScript, HTML/CSS, and Figma. Add your profile
                for matches made for you.
              </p>
            </div>
            <Button asChild variant="hero">
              <Link to={user ? "/profile" : "/auth"}>
                Personalize my matches <ArrowRight />
              </Link>
            </Button>
          </div>
        )}
        <div className="dashboard-stats">
          <div>
            <span className="stat-icon">
              <Target />
            </span>
            <p>
              <strong>{jobs.length}</strong>Sample internships
            </p>
          </div>
          <div>
            <span className="stat-icon">
              <ScanLine />
            </span>
            <p>
              <strong>{jobs.filter((j) => matchInternship(j, active).score >= 70).length}</strong>
              Strong matches
            </p>
          </div>
          <div>
            <span className="stat-icon">
              <GraduationCap />
            </span>
            <p>
              <strong>{active.skills.length}</strong>Skills in your profile
            </p>
          </div>
        </div>
        <section>
          <div className="matches-heading">
            <h2>{profile?.onboarded ? "Recommended for you" : "Explore your possibilities"}</h2>
            <span className="text-muted-foreground">{filtered.length} opportunities</span>
          </div>
          <div className="search-toolbar">
            <div className="search-field">
              <Search />
              <Input
                aria-label="Search internships"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search roles, companies, or skills…"
              />
            </div>
            <Button variant="outline" onClick={() => setFilters(!filters)} aria-expanded={filters}>
              <SlidersHorizontal />
              Filters
            </Button>
            <select
              aria-label="Sort internships"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="match">Best match</option>
              <option value="stipend">Highest stipend</option>
              <option value="newest">Newest</option>
            </select>
          </div>
          {filters && (
            <div className="filter-row">
              <label>
                Work type{" "}
                <select value={type} onChange={(e) => setType(e.target.value)}>
                  {["All types", "Remote", "Hybrid", "On-site"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <Button
                variant="link"
                onClick={() => {
                  setType("All types");
                  setDomain("All");
                  setSearch("");
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
          <div className="category-tabs">
            {["All", ...interestOptions].map((d) => (
              <Button
                variant={domain === d ? "secondary" : "ghost"}
                key={d}
                onClick={() => setDomain(d)}
                aria-pressed={domain === d}
              >
                {d === "All" ? "All opportunities" : d}
              </Button>
            ))}
          </div>
          {filtered.length ? (
            <div className="internship-grid">
              {filtered.map((job) => (
                <InternshipCard key={job.id} job={job} profile={active} showMatch />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Search />
              <h3>No matches for these filters.</h3>
              <p>Try another role, skill, or location.</p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setDomain("All");
                  setType("All types");
                }}
              >
                Reset filters
              </Button>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
