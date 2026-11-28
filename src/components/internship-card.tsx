import { MapPin, Clock, ArrowUpRight, Check, TrendingUp } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { matchInternship, demoProfile, type Internship } from "@/lib/matching";
export function CompanyMark({ company }: { company: string }) {
  return (
    <span className={`company-mark company-${company.toLowerCase()}`}>
      {company === "Swiggy"
        ? "S"
        : company === "Groww"
          ? "↗"
          : company === "Razorpay"
            ? "R"
            : company.slice(0, 1)}
    </span>
  );
}
export function InternshipCard({
  job,
  profile = demoProfile,
  showMatch = false,
}: {
  job: Internship;
  profile?: typeof demoProfile;
  showMatch?: boolean;
}) {
  const match = matchInternship(job, profile);
  return (
    <article className="internship-card">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <CompanyMark company={job.company} />
          <div>
            <p className="company-name">{job.company}</p>
            <span className="job-type">{job.domain}</span>
          </div>
        </div>
        {showMatch ? (
          <span className="match-badge">
            <TrendingUp size={13} />
            {match.score}% match
          </span>
        ) : (
          <span className="work-badge">{job.work_type}</span>
        )}
      </div>
      <h3>{job.title}</h3>
      <div className="job-meta">
        <span>
          <MapPin />
          {job.location}
        </span>
        <span>
          <Clock />
          {job.duration} months
        </span>
      </div>
      <div className="skills-row">
        {job.skills.map((skill) => (
          <span
            key={skill}
            className={
              showMatch && match.matched.includes(skill) ? "skill-chip matched" : "skill-chip"
            }
          >
            {showMatch && match.matched.includes(skill) && <Check size={12} />} {skill}
          </span>
        ))}
      </div>
      {showMatch && <p className="match-explanation">{match.explanation}</p>}
      <div className="job-bottom">
        <p>
          ₹{job.stipend.toLocaleString("en-IN")}
          <span> / month</span>
        </p>
        <Button
          asChild
          variant="ghost"
          size="icon"
          aria-label={`View ${job.title} at ${job.company}`}
        >
          <Link to="/internship/$id" params={{ id: job.id }}>
            <ArrowUpRight />
          </Link>
        </Button>
      </div>
    </article>
  );
}
