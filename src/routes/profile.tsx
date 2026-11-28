import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, GraduationCap, UserRound, Target } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteHeader, Footer } from "@/components/site-header";
import { useAccount } from "@/components/account-provider";
import { getProfile, saveProfile } from "@/lib/internships.functions";
import { pageHead, skillOptions, interestOptions, profileSchema } from "@/lib/matching";
export const Route = createFileRoute("/profile")({
  head: () =>
    pageHead(
      "Your student profile",
      "Tell InternMatch about your skills, studies, interests and preferences to find your next internship.",
    ),
  component: ProfilePage,
});
const initial = {
  name: "",
  college: "",
  course: "",
  year: "2nd year",
  skills: [] as string[],
  interests: [] as string[],
  work_type: "Remote" as "Remote" | "Hybrid" | "On-site",
  location: "",
  stipend_min: 0,
  stipend_max: 30000,
  duration: 3,
  github: "",
  linkedin: "",
};
function ProfilePage() {
  const { user, ready } = useAccount();
  const read = useServerFn(getProfile);
  const save = useServerFn(saveProfile);
  const profile = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => read(),
    enabled: !!user,
  });
  const [form, setForm] = useState(initial);
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    if (profile.data) {
      const {
        name,
        college,
        course,
        year,
        skills,
        interests,
        work_type,
        location,
        stipend_min,
        stipend_max,
        duration,
        github,
        linkedin,
      } = profile.data;
      setForm({
        name,
        college,
        course,
        year: year || "2nd year",
        skills,
        interests,
        work_type:
          work_type === "On-site" ? "On-site" : work_type === "Hybrid" ? "Hybrid" : "Remote",
        location,
        stipend_min,
        stipend_max,
        duration,
        github,
        linkedin,
      });
    }
  }, [profile.data]);
  function field<K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }
  function toggle(key: "skills" | "interests", value: string) {
    field(
      key,
      form[key].includes(value) ? form[key].filter((x) => x !== value) : [...form[key], value],
    );
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (step === 1 && (!form.name.trim() || !form.college.trim() || !form.course.trim())) {
      toast.error("Add your name, college, and course.");
      return;
    }
    if (step < 3) {
      setStep(step + 1);
      return;
    }
    const parsed = profileSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Check your profile details.");
      return;
    }
    setBusy(true);
    try {
      await save({ data: parsed.data });
      toast.success("Your profile is ready. Let’s find your matches!");
      await navigate({ to: "/dashboard" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save your profile.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <SiteHeader />
      <main className="profile-page">
        <div className="page-heading">
          <span className="section-kicker">A MATCH STARTS WITH YOU</span>
          <h1>
            {profile.data?.onboarded ? "Make your profile more you." : "Let’s get to know you."}
          </h1>
          <p>A few details today. Better opportunities tomorrow.</p>
        </div>
        {!ready ? (
          <p>Loading your account…</p>
        ) : !user ? (
          <div className="signin-state">
            <UserRound />
            <h2>Your story starts here.</h2>
            <p>Sign in to create your profile and get personalized matches.</p>
            <Button asChild variant="hero">
              <Link to="/auth">
                Create account or log in <ArrowRight />
              </Link>
            </Button>
          </div>
        ) : profile.isPending ? (
          <p>Loading your profile…</p>
        ) : profile.isError ? (
          <p role="alert">{profile.error.message}</p>
        ) : (
          <div className="onboarding-layout">
            <aside className="onboarding-steps">
              {[
                { id: 1, title: "The basics", caption: "Your college & course", icon: UserRound },
                {
                  id: 2,
                  title: "Your strengths",
                  caption: "Skills & interests",
                  icon: GraduationCap,
                },
                {
                  id: 3,
                  title: "Your ideal internship",
                  caption: "Preferences & links",
                  icon: Target,
                },
              ].map(({ id, title, caption, icon: Icon }) => (
                <div
                  key={id}
                  className={step === id ? "onboarding-step current" : "onboarding-step"}
                >
                  <span>{step > id ? <Check /> : <Icon />}</span>
                  <div>
                    <strong>{title}</strong>
                    <p>{caption}</p>
                  </div>
                </div>
              ))}
            </aside>
            <form onSubmit={submit} className="onboarding-form">
              <span className="section-kicker">STEP {step} OF 3</span>
              <h2>
                {step === 1
                  ? "First, a quick introduction."
                  : step === 2
                    ? "What makes you, you?"
                    : "What are you looking for?"}
              </h2>
              {step === 1 ? (
                <div className="form-grid">
                  <FormField label="Full name" id="name">
                    <Input
                      id="name"
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => field("name", e.target.value)}
                      placeholder="Your name"
                      maxLength={100}
                      required
                    />
                  </FormField>
                  <FormField label="College / university" id="college">
                    <Input
                      id="college"
                      value={form.college}
                      onChange={(e) => field("college", e.target.value)}
                      placeholder="Your college"
                      maxLength={200}
                      required
                    />
                  </FormField>
                  <FormField label="Course" id="course">
                    <Input
                      id="course"
                      value={form.course}
                      onChange={(e) => field("course", e.target.value)}
                      placeholder="e.g. B.Tech Computer Science"
                      maxLength={100}
                      required
                    />
                  </FormField>
                  <FormField label="Year / semester" id="year">
                    <select
                      id="year"
                      value={form.year}
                      onChange={(e) => field("year", e.target.value)}
                    >
                      {[
                        "1st year",
                        "2nd year",
                        "3rd year",
                        "4th year",
                        "Final semester",
                        "Graduate",
                      ].map((y) => (
                        <option key={y}>{y}</option>
                      ))}
                    </select>
                  </FormField>
                </div>
              ) : step === 2 ? (
                <>
                  <div className="tag-section">
                    <Label>Your skills</Label>
                    <div className="select-tags">
                      {skillOptions.map((s) => (
                        <Button
                          key={s}
                          type="button"
                          variant={form.skills.includes(s) ? "secondary" : "outline"}
                          aria-pressed={form.skills.includes(s)}
                          onClick={() => toggle("skills", s)}
                        >
                          {form.skills.includes(s) && <Check />}
                          {s}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="tag-section">
                    <Label>Your interests</Label>
                    <div className="select-tags">
                      {interestOptions.map((s) => (
                        <Button
                          key={s}
                          type="button"
                          variant={form.interests.includes(s) ? "secondary" : "outline"}
                          aria-pressed={form.interests.includes(s)}
                          onClick={() => toggle("interests", s)}
                        >
                          {form.interests.includes(s) && <Check />}
                          {s}
                        </Button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <Label>Work preference</Label>
                  <div className="select-tags mb-6">
                    {(["Remote", "Hybrid", "On-site"] as const).map((s) => (
                      <Button
                        key={s}
                        type="button"
                        aria-pressed={form.work_type === s}
                        variant={form.work_type === s ? "secondary" : "outline"}
                        onClick={() => field("work_type", s)}
                      >
                        {s}
                      </Button>
                    ))}
                  </div>
                  <div className="form-grid">
                    <FormField label="Preferred location" id="location">
                      <Input
                        id="location"
                        value={form.location}
                        onChange={(e) => field("location", e.target.value)}
                        placeholder="e.g. Bengaluru"
                        maxLength={100}
                      />
                    </FormField>
                    <FormField label="Duration" id="duration">
                      <select
                        id="duration"
                        value={form.duration}
                        onChange={(e) => field("duration", Number(e.target.value))}
                      >
                        {[1, 2, 3, 4, 6, 12].map((n) => (
                          <option key={n} value={n}>
                            {n} months
                          </option>
                        ))}
                      </select>
                    </FormField>
                    <FormField label="Minimum stipend / month (₹)" id="min">
                      <Input
                        id="min"
                        type="number"
                        min={0}
                        max={100000}
                        value={form.stipend_min}
                        onChange={(e) => field("stipend_min", Number(e.target.value))}
                      />
                    </FormField>
                    <FormField label="Maximum stipend / month (₹)" id="max">
                      <Input
                        id="max"
                        type="number"
                        min={0}
                        max={100000}
                        value={form.stipend_max}
                        onChange={(e) => field("stipend_max", Number(e.target.value))}
                      />
                    </FormField>
                    <FormField label="GitHub URL (optional)" id="github">
                      <Input
                        id="github"
                        type="url"
                        value={form.github}
                        onChange={(e) => field("github", e.target.value)}
                        placeholder="https://github.com/you"
                        maxLength={300}
                      />
                    </FormField>
                    <FormField label="LinkedIn URL (optional)" id="linkedin">
                      <Input
                        id="linkedin"
                        type="url"
                        value={form.linkedin}
                        onChange={(e) => field("linkedin", e.target.value)}
                        placeholder="https://linkedin.com/in/you"
                        maxLength={300}
                      />
                    </FormField>
                  </div>
                </>
              )}
              <div className="onboarding-actions">
                {step > 1 ? (
                  <Button variant="ghost" type="button" onClick={() => setStep(step - 1)}>
                    <ArrowLeft />
                    Back
                  </Button>
                ) : (
                  <span />
                )}
                <Button variant="hero" type="submit" disabled={busy}>
                  {busy ? "Saving…" : step === 3 ? "Find my matches" : "Continue"}
                  <ArrowRight />
                </Button>
              </div>
            </form>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
function FormField({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="form-field">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}
