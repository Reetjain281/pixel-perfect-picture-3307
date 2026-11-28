import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { ArrowLeft, MapPin, Clock, Check, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader, Footer } from "@/components/site-header";
import { CompanyMark } from "@/components/internship-card";
import { useAccount } from "@/components/account-provider";
import { getProfile, explainMatch, listMyApplications, applyToInternship } from "@/lib/internships.functions";
import { matchInternship, demoProfile, pageHead } from "@/lib/matching";
import { internshipsQuery } from "./index";
export const Route = createFileRoute("/internship/$id")({
  loader: async ({ context, params }) => {
    const jobs = await context.queryClient.ensureQueryData(internshipsQuery);
    const job = jobs.find((j) => j.id === params.id);
    if (!job) throw notFound();
    return job;
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData ? `${loaderData.title} at ${loaderData.company}` : "Internship unavailable",
      loaderData?.description ?? "Explore internship opportunities with InternMatch.",
    ),
  component: Detail,
});
function Detail() {
  const job = Route.useLoaderData();
  const { user } = useAccount();
  const read = useServerFn(getProfile);
  const explain = useServerFn(explainMatch);
  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => read(),
    enabled: !!user,
  });
  const match = matchInternship(job, profile?.onboarded ? profile : demoProfile);
  const listApps = useServerFn(listMyApplications);
  const apply = useServerFn(applyToInternship);
  const qc = useQueryClient();
  const { data: apps } = useQuery({
    queryKey: ["applications", user?.id],
    queryFn: () => listApps(),
    enabled: !!user,
  });
  const applied = apps?.find((a) => a.internship_id === job.id && a.status === "submitted");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  async function submit() {
    setSending(true);
    try {
      await apply({ data: { id: job.id, note } });
      await qc.invalidateQueries({ queryKey: ["applications"] });
      toast.success("Application submitted! Track it under My applications.");
      setNote("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit your application.");
    } finally {
      setSending(false);
    }
  }
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  async function generate() {
    setBusy(true);
    try {
      const result = await explain({ data: { id: job.id } });
      setText(result.text);
    } catch (err) {
      setText(err instanceof Error ? err.message : "The explanation is unavailable.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <SiteHeader />
      <main className="detail-page">
        <Button asChild variant="link">
          <Link to="/dashboard">
            <ArrowLeft />
            Back to opportunities
          </Link>
        </Button>
        <div className="detail-layout">
          <section>
            <div className="detail-title">
              <CompanyMark company={job.company} />
              <div>
                <span className="section-kicker">
                  {job.company} · {job.domain}
                </span>
                <h1>{job.title}</h1>
              </div>
            </div>
            <div className="job-meta">
              <span>
                <MapPin />
                {job.location} · {job.work_type}
              </span>
              <span>
                <Clock />
                {job.duration} months
              </span>
            </div>
            <div className="detail-section">
              <h2>About the opportunity</h2>
              <p>{job.description}</p>
              <p>
                Collaborate with a supportive team, contribute to meaningful projects, and develop
                practical experience in {job.domain.toLowerCase()}.
              </p>
            </div>
            <div className="detail-section">
              <h2>What you’ll bring</h2>
              <div className="skills-row">
                {job.skills.map((s) => (
                  <span
                    key={s}
                    className={match.matched.includes(s) ? "skill-chip matched" : "skill-chip"}
                  >
                    {match.matched.includes(s) && <Check size={13} />} {s}
                  </span>
                ))}
              </div>
              <p>
                An eagerness to learn, clear communication, and a passion for building your skills.
              </p>
            </div>
            <div className="detail-section">
              <h2>Room to grow</h2>
              <p>
                {match.missing.length
                  ? `Learning ${match.missing.join(" and ")} could help you strengthen your fit.`
                  : "You already have all the listed skills. Keep sharpening them with hands-on projects."}
              </p>
            </div>
            <p className="sample-note">
              Sample listing for demonstration. Applications are saved in your InternMatch tracker and
              are not sent to a real company.
            </p>
          </section>
          <aside className="match-panel">
            <span className="section-kicker">
              {profile?.onboarded ? "YOUR MATCH" : "SAMPLE MATCH"}
            </span>
            <strong className="detail-score">
              {match.score}
              <span>%</span>
            </strong>
            <h3>A closer look at your fit</h3>
            <p>{match.explanation}</p>
            <hr />
            <div className="detail-facts">
              <span>
                Monthly stipend<strong>₹{job.stipend.toLocaleString("en-IN")}</strong>
              </span>
              <span>
                Duration<strong>{job.duration} months</strong>
              </span>
              <span>
                Sample deadline
                <strong>
                  {new Date(job.deadline + "T00:00:00").toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </strong>
              </span>
            </div>
            {profile?.onboarded ? (
              <Button onClick={generate} disabled={busy} variant="hero" className="w-full">
                <ScanLine />
                {busy ? "Finding your fit…" : "Explain my match with AI"}
              </Button>
            ) : (
              <Button asChild variant="hero" className="w-full">
                <Link to={user ? "/profile" : "/auth"}>Get my personalized match</Link>
              </Button>
            )}
            <hr />
            {!user ? (
              <Button asChild className="w-full">
                <Link to="/auth">Log in to apply</Link>
              </Button>
            ) : !profile?.onboarded ? (
              <p className="text-sm text-muted-foreground">Complete your profile to apply.</p>
            ) : applied ? (
              <div className="space-y-2">
                <p className="text-sm font-medium text-primary">
                  <Check size={14} className="inline" /> You applied on{" "}
                  {new Date(applied.created_at).toLocaleDateString("en-IN")}
                </p>
                <Button asChild variant="outline" className="w-full">
                  <Link to="/applications">View my applications</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <label htmlFor="cover-note" className="text-sm font-medium">
                  Why are you a good fit? (optional)
                </label>
                <Textarea
                  id="cover-note"
                  value={note}
                  maxLength={1000}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="A short note about your interest and relevant projects"
                />
                <Button onClick={submit} disabled={sending} className="w-full">
                  {sending ? "Submitting…" : "Apply now"}
                </Button>
              </div>
            )}
            {text && (
              <p className="ai-result" role="status">
                {text}
              </p>
            )}
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
