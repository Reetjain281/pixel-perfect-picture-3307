import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SiteHeader, Footer } from "@/components/site-header";
import { useAccount } from "@/components/account-provider";
import { listMyApplications, withdrawApplication } from "@/lib/internships.functions";
import { pageHead } from "@/lib/matching";
export const Route = createFileRoute("/applications")({
  head: () => pageHead("My applications", "Track the internships you have applied to on InternMatch."),
  component: Applications,
});
function Applications() {
  const { user, ready } = useAccount();
  const list = useServerFn(listMyApplications);
  const withdraw = useServerFn(withdrawApplication);
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["applications", user?.id],
    queryFn: () => list(),
    enabled: !!user,
  });
  async function cancel(id: string) {
    try {
      await withdraw({ data: { id } });
      await qc.invalidateQueries({ queryKey: ["applications"] });
      toast.success("Application withdrawn.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not withdraw.");
    }
  }
  return (
    <>
      <SiteHeader />
      <main className="detail-page">
        <span className="section-kicker">TRACKER</span>
        <h1 className="mb-6 text-3xl font-bold">My applications</h1>
        {!ready || (user && isLoading) ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : !user ? (
          <Button asChild><Link to="/auth">Log in to see your applications</Link></Button>
        ) : !data?.length ? (
          <div className="space-y-3">
            <p className="text-muted-foreground">You haven’t applied to any internships yet.</p>
            <Button asChild><Link to="/dashboard">Find internships</Link></Button>
          </div>
        ) : (
          <ul className="space-y-3">
            {data.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
                <div>
                  <Link to="/internship/$id" params={{ id: a.internship_id }} className="font-semibold hover:underline">
                    {a.internships?.title} · {a.internships?.company}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    Applied {new Date(a.created_at).toLocaleDateString("en-IN")} ·{" "}
                    <span className={a.status === "submitted" ? "text-primary" : ""}>
                      {a.status === "submitted" ? "Submitted" : "Withdrawn"}
                    </span>
                  </p>
                </div>
                {a.status === "submitted" && (
                  <Button variant="outline" size="sm" onClick={() => cancel(a.id)}>Withdraw</Button>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="sample-note mt-6">Sample listings: applications stay in your tracker and are not sent to companies.</p>
      </main>
      <Footer />
    </>
  );
}
