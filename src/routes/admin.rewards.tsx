import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { rewardService } from "@/services/rewardService";
import {
  Check,
  Gift,
  Instagram,
  X,
  ArrowUpRight,
  Clock3,
  Image as ImageIcon,
  PackageCheck,
  Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/admin/rewards")({
  component: AdminRewards,
});

function AdminRewards() {
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const submissions = useQuery({
    queryKey: ["admin-instagram-rewards"],
    queryFn: () => rewardService.pendingInstagramPosts(),
  });

  const redemptions = useQuery({
    queryKey: ["admin-reward-redemptions"],
    queryFn: () => rewardService.pendingRedemptions(),
  });

  const submissionCount = submissions.data?.length ?? 0;
  const redemptionCount = redemptions.data?.length ?? 0;

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["admin-instagram-rewards"],
      }),
      queryClient.invalidateQueries({
        queryKey: ["admin-reward-redemptions"],
      }),
    ]);
  };

  const reviewPost = async (postId: string, approve: boolean) => {
    setBusyId(postId);
    setMessage("");

    try {
      await rewardService.reviewInstagramPost(postId, approve);
      await refresh();
      setMessage(approve ? "Post approved and points added." : "Post declined.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The post could not be reviewed.");
    } finally {
      setBusyId(null);
    }
  };

  const fulfillGift = async (redemptionId: string) => {
    setBusyId(redemptionId);
    setMessage("");

    try {
      await rewardService.fulfillRedemption(redemptionId);
      await refresh();
      setMessage("Gift marked as fulfilled.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The gift could not be updated.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-w-0 space-y-7 pb-12">
      {/* Page heading */}
      <header className="flex flex-col justify-between gap-5 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Gift className="size-4" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
              Customer care
            </span>
          </div>

          <h1
            className="mt-2 text-3xl text-foreground sm:text-4xl"
            style={{
              fontFamily: "var(--font-selah)",
              fontWeight: 300,
            }}
          >
            Rewards
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage customer rewards, review submissions and fulfil gifts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2">
            <Clock3 className="size-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Awaiting review</span>
            <span className="text-xs font-semibold tabular-nums text-foreground">
              {submissionCount + redemptionCount}
            </span>
          </div>
        </div>
      </header>

      {/* Overview */}
      <section className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
            <Instagram className="size-4 text-foreground" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-medium text-muted-foreground">Instagram posts</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-foreground">
              {submissionCount}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
            <Gift className="size-4 text-foreground" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-medium text-muted-foreground">Gifts to fulfil</p>
            <p className="mt-1 text-xl font-semibold tabular-nums text-foreground">
              {redemptionCount}
            </p>
          </div>
        </div>
      </section>

      {/* Instagram submissions */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <Instagram className="size-4 text-muted-foreground" />
              <h2 className="text-base font-semibold text-foreground">Instagram submissions</h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Verify customer posts before awarding points.
            </p>
          </div>

          <span className="text-[10px] font-medium text-muted-foreground">
            {submissionCount} awaiting approval
          </span>
        </div>

        {submissions.isLoading && (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex animate-pulse gap-3 rounded-lg border border-border p-3"
              >
                <div className="h-28 w-24 shrink-0 rounded-md bg-muted" />
                <div className="flex flex-1 flex-col gap-3 py-1">
                  <div className="h-3 w-3/4 rounded bg-muted" />
                  <div className="h-3 w-1/2 rounded bg-muted" />
                  <div className="mt-auto h-8 rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        )}

        {submissions.isError && (
          <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-5">
            <p className="text-sm font-medium text-destructive">Submissions could not be loaded.</p>
            <button
              type="button"
              onClick={() => void submissions.refetch()}
              className="mt-2 text-xs font-semibold text-foreground underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        )}

        {!submissions.isLoading && !submissions.isError && submissionCount === 0 && (
          <div className="rounded-lg border border-dashed border-border px-5 py-9 text-center">
            <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-muted">
              <Check className="size-4 text-muted-foreground" />
            </div>
            <p className="mt-3 text-sm font-medium text-foreground">All caught up</p>
            <p className="mt-1 text-xs text-muted-foreground">
              There are no Instagram submissions waiting for approval.
            </p>
          </div>
        )}

        {!submissions.isLoading && !submissions.isError && submissionCount > 0 && (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {submissions.data?.map((post) => {
              const points = post.preaching ? 10 : 5;
              const isBusy = busyId === post.id;

              return (
                <article
                  key={post.id}
                  className="group min-w-0 overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/30"
                >
                  {/* Evidence */}
                  <a
                    href={post.signedImage || undefined}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Open customer Instagram evidence"
                    className="relative block aspect-[16/9] overflow-hidden bg-muted"
                  >
                    {post.signedImage ? (
                      <>
                        <img
                          src={post.signedImage}
                          alt="Customer Instagram post evidence"
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                        <span className="absolute bottom-2 right-2 flex size-7 items-center justify-center rounded-md bg-black/65 text-white">
                          <ArrowUpRight className="size-3.5" />
                        </span>
                      </>
                    ) : (
                      <div className="flex h-full items-center justify-center gap-2 text-xs text-muted-foreground">
                        <ImageIcon className="size-4" />
                        Screenshot unavailable
                      </div>
                    )}
                  </a>

                  <div className="space-y-3 p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-foreground">
                          {post.customer?.name ?? "Selah customer"}
                        </h3>
                        {post.customer?.email && (
                          <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                            {post.customer.email}
                          </p>
                        )}
                      </div>

                      <span className="shrink-0 rounded-full bg-muted px-2 py-1 text-[9px] font-medium text-muted-foreground">
                        Pending
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-y border-border py-2.5">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-foreground">
                          {post.preaching ? "Preaching / Evangelising" : "Wearing Selah"}
                        </p>
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          {new Date(post.created_at).toLocaleDateString(undefined, {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-sm font-semibold tabular-nums text-foreground">
                          +{points}
                        </p>
                        <p className="text-[9px] text-muted-foreground">Points</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busyId !== null || !post.signedImage}
                        onClick={() => void reviewPost(post.id, true)}
                        className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md bg-primary px-3 text-[11px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Check className="size-3.5" />
                        {isBusy ? "Saving..." : "Approve"}
                      </button>

                      <button
                        type="button"
                        disabled={busyId !== null}
                        onClick={() => void reviewPost(post.id, false)}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-border px-3 text-[11px] font-semibold text-muted-foreground transition-colors hover:border-destructive/30 hover:bg-destructive/5 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <X className="size-3.5" />
                        Decline
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Gifts to fulfil */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-2 border-b border-border pb-3 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2">
              <Gift className="size-4 text-muted-foreground" />
              <h2 className="text-base font-semibold text-foreground">Gifts to fulfil</h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Complete customer reward redemptions.
            </p>
          </div>

          <span className="text-[10px] font-medium text-muted-foreground">
            {redemptionCount} awaiting fulfilment
          </span>
        </div>

        {redemptions.isLoading && (
          <div className="space-y-2">
            {[1, 2].map((item) => (
              <div key={item} className="h-16 animate-pulse rounded-lg bg-muted/50" />
            ))}
          </div>
        )}

        {redemptions.isError && (
          <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-5">
            <p className="text-sm font-medium text-destructive">Gifts could not be loaded.</p>
            <button
              type="button"
              onClick={() => void redemptions.refetch()}
              className="mt-2 text-xs font-semibold text-foreground underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        )}

        {!redemptions.isLoading && !redemptions.isError && redemptionCount === 0 && (
          <div className="rounded-lg border border-dashed border-border px-5 py-9 text-center">
            <PackageCheck className="mx-auto size-5 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium text-foreground">No gifts awaiting fulfilment</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Customer redemptions will appear here.
            </p>
          </div>
        )}

        {!redemptions.isLoading && !redemptions.isError && redemptionCount > 0 && (
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            {redemptions.data?.map((redemption) => {
              const isBusy = busyId === redemption.id;

              return (
                <div
                  key={redemption.id}
                  className="flex flex-col gap-3 border-b border-border p-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
                      {redemption.reward === "face_mask" ? (
                        <Sparkles className="size-4 text-muted-foreground" />
                      ) : (
                        <Gift className="size-4 text-muted-foreground" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {redemption.reward === "face_mask" ? "Free face mask" : "Free spa day"}
                      </p>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {redemption.customer?.name ?? "Selah customer"}
                        {" · "}
                        {new Date(redemption.created_at).toLocaleDateString(undefined, {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={busyId !== null}
                    onClick={() => void fulfillGift(redemption.id)}
                    className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border bg-primary px-3 text-[11px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 sm:shrink-0"
                  >
                    <Check className="size-3.5" />
                    {isBusy ? "Updating..." : "Mark fulfilled"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Action feedback */}
      {message && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-md border border-border bg-muted/40 px-4 py-3 text-xs text-foreground"
        >
          <Check className="size-3.5 shrink-0 text-muted-foreground" />
          {message}
        </div>
      )}
    </div>
  );
}
