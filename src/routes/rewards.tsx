import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Gift, Sparkles, Camera, Cake, ShoppingBag, Check } from "lucide-react";
import { StoreLayout } from "@/components/store/StoreLayout";
import { useAuth } from "@/context/AuthContext";
import { MAX_INSTAGRAM_SCREENSHOT_BYTES, rewardService } from "@/services/rewardService";
import { supabase } from "@/lib/supabase";
import { ChromeOrnament } from "@/components/store/ChromeOrnament";
import "@/styles/rewards.css";

export const Route = createFileRoute("/rewards")({ component: RewardsPage });

const earningRules = [
  { icon: ShoppingBag, action: "Your first completed purchase", points: "5 points" },
  { icon: ShoppingBag, action: "Every later completed purchase", points: "3 points" },
  { icon: Camera, action: "Approved Instagram post wearing Selah", points: "5 points" },
  {
    icon: Sparkles,
    action: "Approved post wearing Selah while preaching or evangelising",
    points: "10 points",
  },
  { icon: Cake, action: "Your birthday", points: "5 points + a free face mask" },
];

const GIFTS = [
  { reward: "face_mask", label: "Free face mask", cost: 7 },
  { reward: "spa_day", label: "Free spa day", cost: 15 },
] as const;

function RewardsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [birthday, setBirthday] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preaching, setPreaching] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [postFeedback, setPostFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const queryKey = ["rewards", user?.id];
  const account = useQuery({
    queryKey,
    queryFn: () => rewardService.account(user!.id),
    enabled: Boolean(user),
  });

  useEffect(() => {
    if (!user || !supabase) return;
    const channel = supabase
      .channel(`rewards-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "customer_reward_accounts",
          filter: `customer_id=eq.${user.id}`,
        },
        () => {
          void queryClient.invalidateQueries({ queryKey });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "reward_transactions",
          filter: `customer_id=eq.${user.id}`,
        },
        () => {
          void queryClient.invalidateQueries({ queryKey });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "instagram_posts",
          filter: `customer_id=eq.${user.id}`,
        },
        () => {
          void queryClient.invalidateQueries({ queryKey });
        },
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "reward_redemptions",
          filter: `customer_id=eq.${user.id}`,
        },
        () => {
          void queryClient.invalidateQueries({ queryKey });
        },
      )
      .subscribe();
    return () => {
      void supabase?.removeChannel(channel);
    };
  }, [queryClient, user, user?.id]);

  useEffect(() => {
    if (account.data) setBirthday(account.data.birthday);
  }, [account.data]);

  const refresh = () => queryClient.invalidateQueries({ queryKey });
  const runAction = async (action: () => Promise<void>, success: string) => {
    setBusy(true);
    setMessage("");
    try {
      await action();
      await refresh();
      setMessage(success);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "That action could not be completed.");
    } finally {
      setBusy(false);
    }
  };

  const saveBirthday = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    return runAction(() => rewardService.saveBirthday(birthday), "Your birthday has been saved.");
  };

  const submitPost = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!user || !image) {
      setPostFeedback({ type: "error", text: "Choose a screenshot before submitting." });
      return;
    }
    setBusy(true);
    setPostFeedback(null);
    try {
      await rewardService.submitInstagramPost(user.id, image, preaching);
      setImage(null);
      setPreaching(false);
      form.reset();
      await refresh();
      setPostFeedback({
        type: "success",
        text: "Sent successfully. The Selah team will review your post.",
      });
    } catch (error) {
      setPostFeedback({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Your screenshot could not be sent. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  };

  const balance = account.data?.balance ?? 0;
  const reduce = useReducedMotion();
  const rise = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
  });
  const progress = Math.min(balance / 15, 1) * 100;
  const nextGift = GIFTS.find((gift) => balance < gift.cost);

  return (
    <StoreLayout>
      <main className="rw">
        <ChromeOrnament variant="heart" className="rw__chrome rw__chrome--tl" />
        <ChromeOrnament variant="star" className="rw__chrome rw__chrome--br" />

        <motion.header className="rw-hero" {...rise()}>
          <span className="rw-pill">A little thank-you from Selah</span>
          <h1>Selah rewards</h1>
          <p>Shop, share your Selah story, and turn your points into gifts.</p>
        </motion.header>

        {!user ? (
          <motion.section className="rw-card rw-signin" {...rise(0.1)}>
            <Gift aria-hidden="true" className="rw-signin__icon" strokeWidth={1.4} />
            <h2>Your points are waiting</h2>
            <p>Sign in to see your balance and manage your rewards.</p>
            <Link to="/login" className="rw-btn rw-btn--primary">
              Sign in
            </Link>
          </motion.section>
        ) : (
          <>
            <motion.section className="rw-card rw-balance" {...rise(0.05)}>
              <div className="rw-balance__top">
                <div>
                  <p className="rw-label">Your balance</p>
                  <p className="rw-balance__num">
                    {account.isLoading ? "..." : balance} <span>points</span>
                  </p>
                </div>
                <p className="rw-balance__note">
                  {nextGift
                    ? `${nextGift.cost - balance} more ${nextGift.cost - balance === 1 ? "point" : "points"} to a ${nextGift.label.toLowerCase()}.`
                    : "You can claim every gift. Treat yourself."}
                </p>
              </div>
              <div className="rw-track" aria-hidden="true">
                <motion.span
                  className="rw-track__fill"
                  initial={reduce ? false : { width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                />
                {GIFTS.map((gift) => (
                  <span
                    key={gift.reward}
                    className={`rw-track__mark${balance >= gift.cost ? " is-done" : ""}`}
                    style={{ left: `${(gift.cost / 15) * 100}%` }}
                  >
                    {gift.cost}
                  </span>
                ))}
              </div>
              <div className="rw-track__legend">
                <span>0</span>
                <span>Face mask at 7</span>
                <span>Spa day at 15</span>
              </div>
              {account.isError && (
                <p className="rw-error">Your points could not be loaded. Refresh and try again.</p>
              )}
            </motion.section>

            <motion.section className="rw-section" {...rise()}>
              <p className="rw-label">Earn points</p>
              <h2>Every point counts</h2>
              <ul className="rw-rules">
                {earningRules.map((rule) => (
                  <li key={rule.action} className="rw-card rw-rule">
                    <span className="rw-rule__icon">
                      <rule.icon aria-hidden="true" strokeWidth={1.6} />
                    </span>
                    <span className="rw-rule__text">{rule.action}</span>
                    <strong className="rw-rule__pts">{rule.points}</strong>
                  </li>
                ))}
              </ul>
            </motion.section>

            <div className="rw-grid">
              <div className="rw-col">
                <motion.form className="rw-card rw-panel" onSubmit={saveBirthday} {...rise()}>
                  <h3>Your birthday</h3>
                  <p className="rw-muted">
                    On your birthday, we'll add 5 points and arrange a free face mask.
                  </p>
                  <label htmlFor="birthday" className="rw-label">
                    Date of birth
                  </label>
                  <div className="rw-row">
                    <input
                      id="birthday"
                      name="birthday"
                      autoComplete="bday"
                      type="date"
                      value={birthday}
                      onChange={(event) => setBirthday(event.target.value)}
                      required
                      className="rw-input"
                    />
                    <button
                      type="submit"
                      disabled={busy || !birthday}
                      className="rw-btn rw-btn--primary"
                    >
                      Save birthday
                    </button>
                  </div>
                </motion.form>

                <motion.form className="rw-card rw-panel" onSubmit={submitPost} {...rise(0.05)}>
                  <h3>Share your Selah story</h3>
                  <p className="rw-muted">
                    Upload a screenshot of your Instagram post. Our team will review it before any
                    points are added.
                  </p>
                  <label htmlFor="instagram-evidence" className="rw-drop">
                    <Camera aria-hidden="true" strokeWidth={1.5} />
                    <span>{image ? image.name : "Choose a screenshot"}</span>
                    <small>JPG, PNG, or WebP, up to 5 MB</small>
                    <input
                      id="instagram-evidence"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      required
                      onChange={(event) => {
                        const selected = event.target.files?.[0] ?? null;
                        if (selected && selected.size > MAX_INSTAGRAM_SCREENSHOT_BYTES) {
                          setImage(null);
                          event.target.value = "";
                          setPostFeedback({
                            type: "error",
                            text: "Choose a screenshot smaller than 5 MB.",
                          });
                          return;
                        }
                        setImage(selected);
                        setPostFeedback(null);
                      }}
                    />
                  </label>
                  <label className="rw-check">
                    <input
                      type="checkbox"
                      checked={preaching}
                      onChange={(event) => setPreaching(event.target.checked)}
                    />
                    <span>
                      My post shows me wearing Selah clothes while preaching or evangelising.
                    </span>
                  </label>
                  <button
                    type="submit"
                    disabled={busy || !image}
                    className="rw-btn rw-btn--primary"
                  >
                    Send for review
                  </button>
                  {postFeedback ? (
                    <p
                      role={postFeedback.type === "error" ? "alert" : "status"}
                      aria-live="polite"
                      className={postFeedback.type === "success" ? "rw-ok" : "rw-error"}
                    >
                      {postFeedback.text}
                    </p>
                  ) : null}
                </motion.form>
              </div>

              <div className="rw-col">
                <motion.section className="rw-card rw-panel" {...rise()}>
                  <h3>Choose a gift</h3>
                  <div className="rw-gifts">
                    {GIFTS.map((gift) => {
                      const ready = balance >= gift.cost;
                      return (
                        <div key={gift.reward} className={`rw-gift${ready ? " is-ready" : ""}`}>
                          <span className="rw-gift__icon">
                            {ready ? (
                              <Check aria-hidden="true" strokeWidth={2} />
                            ) : (
                              <Gift aria-hidden="true" strokeWidth={1.6} />
                            )}
                          </span>
                          <div>
                            <p className="rw-gift__name">{gift.label}</p>
                            <p className="rw-muted">{gift.cost} points</p>
                          </div>
                          <button
                            type="button"
                            disabled={busy || !ready}
                            onClick={() =>
                              void runAction(
                                () => rewardService.redeem(gift.reward),
                                `Your ${gift.label.toLowerCase()} has been requested.`,
                              )
                            }
                            className="rw-btn rw-btn--outline"
                          >
                            Redeem
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </motion.section>

                <motion.section className="rw-card rw-panel" {...rise(0.05)}>
                  <h3>Your recent activity</h3>
                  {account.data?.transactions.length ? (
                    <ul className="rw-list">
                      {account.data.transactions.map((transaction) => (
                        <li key={transaction.id}>
                          <span>
                            {transaction.description}
                            <small>{new Date(transaction.created_at).toLocaleDateString()}</small>
                          </span>
                          <strong className={transaction.points > 0 ? "is-plus" : ""}>
                            {transaction.points > 0 ? "+" : ""}
                            {transaction.points}
                          </strong>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="rw-muted">Your points activity will appear here.</p>
                  )}

                  {account.data?.redemptions.length ? (
                    <>
                      <h4>Your gifts</h4>
                      <ul className="rw-list">
                        {account.data.redemptions.map((redemption) => (
                          <li key={redemption.id}>
                            <span>
                              {redemption.reward === "face_mask"
                                ? "Free face mask"
                                : "Free spa day"}
                              <small className="is-cap">{redemption.status}</small>
                            </span>
                            <strong>
                              {redemption.points_cost
                                ? `${redemption.points_cost} points`
                                : "Birthday gift"}
                            </strong>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : null}

                  {account.data?.submissions.length ? (
                    <>
                      <h4>Instagram submissions</h4>
                      <ul className="rw-list">
                        {account.data.submissions.map((submission) => (
                          <li key={submission.id}>
                            <span>
                              {submission.preaching
                                ? "Preaching or evangelising post"
                                : "Selah outfit post"}
                              <small className="is-cap">
                                {submission.status.replaceAll("_", " ")}
                              </small>
                            </span>
                            <strong>
                              {submission.points
                                ? `+${submission.points}`
                                : submission.status === "pending"
                                  ? "Under review"
                                  : "0 points"}
                            </strong>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : null}
                </motion.section>
              </div>
            </div>
            {message && (
              <p role="status" className="rw-toast">
                {message}
              </p>
            )}
          </>
        )}
      </main>
    </StoreLayout>
  );
}
