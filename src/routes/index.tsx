import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  UserRound,
  ScanLine,
  Send,
  Code2,
  Palette,
  BarChart3,
  Megaphone,
  BriefcaseBusiness,
  ChevronRight,
  ShieldCheck,
  Target,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader, Footer } from "@/components/site-header";
import { InternshipCard } from "@/components/internship-card";
import { listInternships } from "@/lib/internships.functions";
import { pageHead } from "@/lib/matching";
import campus from "@/assets/campus.asset.json";
export const internshipsQuery = queryOptions({
  queryKey: ["internships"],
  queryFn: () => listInternships(),
  staleTime: 60000,
});
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      ...pageHead(
        "Find internships that actually match you",
        "Discover internships in India matched to your skills, interests, and ambitions. Your first career step starts with InternMatch.",
      ).meta,
      { property: "og:image", content: campus.url },
      { name: "twitter:image", content: campus.url },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(internshipsQuery),
  component: Home,
});
function Home() {
  const { data: jobs } = useSuspenseQuery(internshipsQuery);
  return (
    <>
      <SiteHeader />
      <main>
        <section className="home-hero">
          <img
            className="hero-photo"
            src={campus.url}
            alt="Indian college students collaborating on a laptop in their campus library"
          />
          <div className="hero-shade" />
          <div className="hero-inner">
            <div className="eyebrow">
              <span className="tiny-dot" /> YOUR NEXT CHAPTER STARTS HERE
            </div>
            <h1>
              Find internships
              <br />
              that actually
              <br />
              <span className="hero-emphasis">
                match you<span className="emphasis-dot">.</span>
              </span>
            </h1>
            <p className="hero-copy">
              Your skills. Your interests. Your kind of opportunity.
              <br className="desktop-break" /> Discover internships that fit who you are—and
              <br className="desktop-break" /> where you want to go.
            </p>
            <div className="hero-buttons">
              <Button asChild variant="hero" size="lg">
                <Link to="/auth">
                  Find my match <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="heroOutline" size="lg">
                <Link to="/dashboard">
                  Explore internships <ArrowUpRight />
                </Link>
              </Button>
            </div>
            <div className="hero-proof">
              <span>
                <Check />
                Free for students
              </span>
              <span>
                <Check />
                Personalized matches
              </span>
              <span>
                <Check />
                No guesswork
              </span>
            </div>
          </div>
          <div className="photo-label">
            <span className="photo-label-icon">
              <GraduationCap />
            </span>
            <div>
              <strong>Your potential. Meet opportunity.</strong>
              <p>Made for the next generation of doers.</p>
            </div>
          </div>
        </section>
        <section className="trust-band">
          <p>BIG IDEAS START WITH GREAT COMPANIES</p>
          <div className="company-wordmarks">
            <span className="razorpay-word">ϟ Razorpay</span>
            <span className="swiggy-word">Swiggy</span>
            <span>↗ groww</span>
            <span className="cred-word">CRED</span>
            <span className="zomato-word">zomato</span>
            <span>meesho</span>
          </div>
        </section>
        <section className="section-wrap how-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">LESS SEARCHING. MORE POSSIBILITIES.</span>
              <h2>Your next step, in three steps.</h2>
            </div>
            <p>
              A good opportunity shouldn't be hard to find.
              <br />
              Let's make it a little more you.
            </p>
          </div>
          <div className="steps-grid">
            {[
              {
                icon: UserRound,
                title: "Tell us about you",
                text: "Add your skills, interests, and what you’re looking for. Your story is the starting point.",
                number: "01",
              },
              {
                icon: ScanLine,
                title: "Meet your matches",
                text: "Discover opportunities ranked around your strengths—not just a job title.",
                number: "02",
              },
              {
                icon: Send,
                title: "Make your first move",
                text: "Find your fit, build your confidence, and take the next step in your career.",
                number: "03",
              },
            ].map(({ icon: Icon, ...s }) => (
              <div className="step" key={s.number}>
                <div className="step-top">
                  <span className="step-icon">
                    <Icon />
                  </span>
                  <span className="step-number">{s.number}</span>
                </div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="opportunities-band">
          <div className="section-wrap">
            <div className="section-heading">
              <div>
                <span className="section-kicker">A WORLD OF FIRST OPPORTUNITIES</span>
                <h2>Big potential. Real possibilities.</h2>
              </div>
              <Button asChild variant="link">
                <Link to="/dashboard">
                  Explore all internships <ArrowRight />
                </Link>
              </Button>
            </div>
            <div className="internship-grid">
              {jobs.slice(0, 3).map((job) => (
                <InternshipCard job={job} key={job.id} />
              ))}
            </div>
            <p className="sample-note">
              A peek at what’s possible · Sample opportunities for you to explore
            </p>
          </div>
        </section>
        <section className="section-wrap domains-section">
          <div className="section-heading">
            <div>
              <span className="section-kicker">FOLLOW YOUR CURIOSITY</span>
              <h2>Find your kind of work.</h2>
            </div>
          </div>
          <div className="domain-grid">
            {[
              { label: "Web development", icon: Code2 },
              { label: "Design", icon: Palette },
              { label: "Data & AI", icon: BarChart3 },
              { label: "Marketing", icon: Megaphone },
              { label: "Finance", icon: BriefcaseBusiness },
            ].map(({ label, icon: Icon }) => (
              <Link to="/dashboard" className="domain-item" key={label}>
                <Icon />
                <span>{label}</span>
                <ChevronRight />
              </Link>
            ))}
          </div>
        </section>
        <section className="why-band">
          <div className="section-wrap why-layout">
            <div>
              <span className="section-kicker">BUILT AROUND YOU</span>
              <h2>
                You’re more than
                <br />a résumé.
              </h2>
              <p>Your next opportunity should see that, too.</p>
              <Button asChild variant="hero">
                <Link to="/auth">
                  Get started, it’s free <ArrowRight />
                </Link>
              </Button>
            </div>
            <div className="benefits">
              {[
                {
                  icon: Target,
                  title: "Your strengths, front and center",
                  text: "Match scores based on your skills, interests, and preferences.",
                },
                {
                  icon: BarChart3,
                  title: "Know where you can grow",
                  text: "See the skills you have—and the ones worth learning next.",
                },
                {
                  icon: ShieldCheck,
                  title: "A clearer path forward",
                  text: "Personalized explanations to help you find your fit with confidence.",
                },
              ].map(({ icon: Icon, title, text }) => (
                <div className="benefit" key={title}>
                  <Icon />
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
