
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { rewardService } from "@/services/rewardService";
import { Check, ExternalLink, Instagram, X } from "lucide-react";

export function InstagramReviewPanel() {
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const queryKey = ["pending-instagram-posts"];

  const posts = useQuery({
    queryKey,
    queryFn: () => rewardService.pendingInstagramPosts(),
  });

  const review = async (id: string, approve: boolean) => {
    setBusyId(id);
    setMessage("");

    try {
      await rewardService.reviewInstagramPost(id, approve);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey }),
        queryClient.invalidateQueries({ queryKey: ["rewards"] }),
      ]);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "The submission could not be reviewed."
      );
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = posts.data?.length ?? 0;

  return (
    <section className="space-y-5 border-y border-border py-7">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Instagram className="size-4 text-muted-foreground" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Rewards
            </span>
            {!posts.isLoading && (
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold tabular-nums text-foreground">
                {pendingCount} pending
              </span>
            )}
          </div>

          <h2
            className="mt-2 text-2xl text-foreground"
            style={{ fontFamily: "var(--font-selah)", fontWeight: 300 }}
          >
            Instagram submissions
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Review customer posts before awarding points.
          </p>
        </div>

        <p className="text-[11px] text-muted-foreground">
          Points are added only after approval.
        </p>
      </div>

      {message && (
        <p
          role="alert"
          className="rounded-md border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive"
        >
          {message}
        </p>
      )}

      {posts.isLoading && (
        <div className="grid gap-3 md:grid-cols-2">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="flex animate-pulse gap-3 rounded-lg border border-border p-3"
            >
              <div className="h-28 w-24 shrink-0 rounded-md bg-muted" />
              <div className="flex flex-1 flex-col gap-3 py-1">
                <div className="h-3 w-2/3 rounded bg-muted" />
                <div className="h-3 w-1/2 rounded bg-muted" />
                <div className="mt-auto h-8 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      )}

      {posts.isError && (
        <div className="rounded-lg border border-border bg-muted/30 px-4 py-6 text-center">
          <p className="text-sm font-medium text-foreground">
            Could not load submissions
          </p>
          <button
            type="button"
            onClick={() => void posts.refetch()}
            className="mt-2 text-xs font-semibold text-foreground underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}

      {!posts.isLoading && !posts.isError && pendingCount === 0 && (
        <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center">
          <Check className="mx-auto size-5 text-muted-foreground" />
          <p className="mt-2 text-sm font-medium text-foreground">
            No pending submissions
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            New customer submissions will appear here.
          </p>
        </div>
      )}

      {!posts.isLoading && !posts.isError && pendingCount > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {posts.data?.map((post) => {
            const points = post.preaching ? 10 : 5;
            const isBusy = busyId === post.id;

            return (
              <article
                key={post.id}
                className="flex min-w-0 gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:border-primary/25 sm:gap-4"
              >
                <a
                  href={post.signedImage || undefined}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open Instagram evidence"
                  className="group relative h-32 w-24 shrink-0 overflow-hidden rounded-md bg-muted sm:h-36 sm:w-28"
                >
                  {post.signedImage ? (
                    <>
                      <img
                        src={post.signedImage}
                        alt="Instagram post screenshot"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute bottom-1.5 right-1.5 flex size-6 items-center justify-center rounded bg-black/65 text-white">
                        <ExternalLink className="size-3" />
                      </span>
                    </>
                  ) : (
                    <span className="flex h-full items-center justify-center px-2 text-center text-[10px] text-muted-foreground">
                      No image
                    </span>
                  )}
                </a>

                <div className="flex min-w-0 flex-1 flex-col py-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-foreground">
                        {post.customer?.name ?? "Customer"}
                      </h3>
                      {post.customer?.email && (
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                          {post.customer.email}
                        </p>
                      )}
                    </div>

                    <span className="shrink-0 rounded-full bg-muted px-2 py-1 text-[9px] font-medium text-muted-foreground">
                      Pending
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-5 text-foreground">
                    {post.preaching
                      ? "Wearing Selah while preaching or evangelising"
                      : "Wearing Selah"}
                  </p>

                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(post.created_at).toLocaleDateString(
                        undefined,
                        { day: "numeric", month: "short", year: "numeric" }
                      )}
                    </p>
                    <span className="text-xs font-semibold tabular-nums text-foreground">
                      +{points} points
                    </span>
                  </div>

                  <div className="mt-auto flex gap-2 pt-3">
                    <button
                      type="button"
                      disabled={busyId !== null || !post.signedImage}
                      onClick={() => void review(post.id, true)}
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md bg-primary px-2 text-[10px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Check className="size-3" />
                      {isBusy ? "Saving..." : `Approve · ${points}`}
                    </button>

                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={() => void review(post.id, false)}
                      className="inline-flex h-8 items-center justify-center gap-1 rounded-md border border-border px-3 text-[10px] font-semibold text-muted-foreground transition-colors hover:border-destructive/30 hover:bg-destructive/5 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <X className="size-3" />
                      Reject
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
