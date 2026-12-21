import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Cross,
  Feather,
  Heart,
  Instagram,
  Plus,
  Shirt,
  Sparkles,
  Users,
} from "lucide-react";
import { StoreLayout } from "@/components/store/StoreLayout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Selah Girl Society - Faith, Fashion and Community" },
      {
        name: "description",
        content:
          "Selah Girl Society is a faith-based fashion brand and community for women choosing to live intentionally, boldly, and unapologetically for Jesus.",
      },
      { property: "og:title", content: "About Selah Girl Society" },
      {
        property: "og:description",
        content: "Our story, our fabrics and the women who wear Selah.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const pillars = [
  {
    icon: Shirt,
    title: "Faith in Every Thread",
    body: "We believe faith and fashion can exist beautifully together. Every piece is designed to help women wear what they believe.",
  },
  {
    icon: Cross,
    title: "Intentional Living",
    body: "Selah is a moment to pause, reflect, and consider. Our clothing is a reminder to slow down and keep Christ at the centre.",
  },
  {
    icon: Users,
    title: "A Set-Apart Community",
    body: "We are creating space for women of God to look good, feel good, and encourage one another as they live boldly for Jesus.",
  },
];

const story = [
  {
    icon: Heart,
    title: "Who We Are",
    body: "Selah Girl Society began with two women who love Jesus and a simple belief: faith and fashion can exist beautifully together.",
  },
  {
    icon: Feather,
    title: "What We Make",
    body: "Christian basics for women choosing to live intentionally, boldly, and unapologetically for Jesus. Pieces to reach for every day, with a message that stays with you.",
  },
  {
    icon: Sparkles,
    title: "Our Mantra",
    body: "Pause. Reflect. Wear. Declare.",
  },
];

const faqs = [
  {
    question: "What is Selah Girl Society?",
    answer:
      "A faith-based community and clothing label making soft, premium everyday essentials for the modern believer.",
  },
  {
    question: "Where can I find the 828 collection?",
    answer:
      "Explore the limited 828 edition in our shop. It is a separate collection from our white baby tees.",
  },
  {
    question: "How do I get help with an order?",
    answer:
      "Visit Support for shipping, order and payment, returns, and direct contact information.",
  },
];

const line = "#e4e5e8";
const pink = "#e83291";
/* Pictures: neatly cropped, rounded corners, thin border, gentle zoom on hover. */
const media = "group relative overflow-hidden rounded-2xl border border-[#e4e5e8] bg-white";
const mediaFlat = media;
const img =
  "size-full object-cover transition-transform duration-700 ease-out motion-reduce:transition-none group-hover:scale-[1.03]";
const small = "text-sm leading-relaxed text-[#5f5d63] md:text-base";
const textLink =
  "mt-3 inline-flex items-center gap-1 text-sm font-semibold capitalize text-[#222124] hover:text-[#e83291] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e83291]";

/** Faint vertical guides that run behind the whole page, like the reference. */
function GridLines() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 inset-x-4 z-0 hidden grid-cols-4 opacity-60 sm:inset-x-6 md:grid"
      style={{
        maskImage: "linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent)",
        WebkitMaskImage: "linear-gradient(to bottom, transparent, #000 12%, #000 88%, transparent)",
      }}
    >
      {[0, 1, 2, 3].map((i) => (
        <span key={i} style={{ borderColor: line }} className={i > 0 ? "border-l" : ""} />
      ))}
    </div>
  );
}

/** Gentle fade-up when a section scrolls into view. Skipped for reduced motion. */
function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out motion-reduce:transition-none ${
        shown
          ? "translate-y-0 opacity-100"
          : "translate-y-4 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100"
      } ${className}`}
    >
      {children}
    </div>
  );
}

function About() {
  return (
    // The sibling selector hides the shared floating hearts; this page is deliberately quiet.
    <StoreLayout>
      <style>{`
        @keyframes selah-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @keyframes selah-float { 0%, 100% { transform: translateY(0) rotate(-4deg); } 50% { transform: translateY(-6px) rotate(4deg); } }
        .selah-rise { animation: selah-rise 0.8s ease-out both; }
        .selah-float { animation: selah-float 6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .selah-rise, .selah-float { animation: none; } }
      `}</style>
      <div className="bg-[#f6f6f7] pb-24 text-[#222124] [&~.storefront-hearts]:hidden">
        <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6">
          <GridLines />

          <div className="relative z-10 space-y-20 md:space-y-28">
            {/* Hero */}
            <section aria-labelledby="about-title" className="pt-12 md:pt-20">
              <h1
                id="about-title"
                className="selah-rise mx-auto max-w-3xl text-center text-4xl leading-tight font-semibold capitalize md:text-6xl"
              >
                More Than a Tee – A Movement Towards Living Set Apart
              </h1>

              <div className="mx-auto mt-10 max-w-5xl md:mt-14">
                <div className="grid gap-3 lg:grid-cols-12">
                  <div className={`${mediaFlat} aspect-[4/3] sm:aspect-[16/10] lg:col-span-9 lg:aspect-[16/9]`}>
                    <img
                      src="/selah6.jpeg"
                      alt="Selah campaign: a green juice in a white zip-up"
                      className={`${img} object-[center_22%]`}
                    />
                    <img
                      src="/chrome2.png"
                      alt=""
                      aria-hidden="true"
                      className="selah-float pointer-events-none absolute top-4 right-4 z-10 w-10 drop-shadow-md md:w-14"
                    />
                  </div>

                  <div className={`${mediaFlat} hidden lg:col-span-3 lg:block`}>
                    <img
                      src="/selah14.png"
                      alt="Selah campaign: a quiet coffee in a Pretty & Prayed Up tee"
                      className={`${img} object-[center_30%]`}
                    />
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
                  <p className={`${small} max-w-lg`}>
                    A faith-based label and community for women who want to look good, feel good,
                    and keep Christ at the centre.
                  </p>
                  <a href="#our-story" className={`${textLink} mt-0 shrink-0`}>
                    Our Story <ArrowRight aria-hidden="true" className="size-3" />
                  </a>
                </div>
              </div>
            </section>

            {/* Story: label, vision, mission */}
            <Reveal>
              <section id="our-story" aria-labelledby="story-title" className="scroll-mt-24">
                <p className="mb-6 text-sm capitalize text-[#5f5d63]">Our Story</p>
                <h2
                  id="story-title"
                  className="max-w-2xl text-3xl leading-tight font-semibold capitalize md:text-5xl"
                >
                  From Two Women and One Shared Faith – To a Society
                </h2>

                <div className="mt-8 grid gap-4 md:mt-12 md:grid-cols-3">
                  {story.map(({ icon: Icon, title, body }, i) => (
                    <article
                      key={title}
                      className={`rounded-2xl border border-[#e4e5e8] p-6 transition-transform duration-300 motion-reduce:transition-none hover:-translate-y-1 md:p-8 ${
                        i === 2 ? "bg-[#f7eaf1]" : "bg-white"
                      }`}
                    >
                      <span
                        className="mb-6 grid size-11 place-items-center rounded-full bg-[#f2d7e8]"
                        style={{ color: pink }}
                      >
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <h3 className="mb-2 text-xl font-semibold capitalize">{title}</h3>
                      <p className={small}>{body}</p>
                    </article>
                  ))}
                </div>
              </section>
            </Reveal>

            {/* Image + text column */}
            <Reveal>
              <section aria-labelledby="wear-title">
                <div className="grid items-center gap-3 lg:grid-cols-12">
                  <div className={`${media} aspect-[4/3] lg:col-span-7 lg:aspect-[3/2] lg:max-h-[22rem]`}>
                    <img
                      src="/selah12.png"
                      alt="Two women in Selah Girl Society tees"
                      loading="lazy"
                      className={`${img} object-[center_30%]`}
                    />
                  </div>

                  <div className="flex flex-col justify-center gap-8 lg:col-span-5 lg:pl-6">
                    <div>
                      <h2
                        id="wear-title"
                        className="text-2xl leading-tight font-semibold capitalize md:text-3xl"
                      >
                        Designed to Be Worn, Every Day
                      </h2>
                      <p className={`${small} mt-3 max-w-xs`}>
                        Soft, premium essentials for the modern believer, cut to move with you from
                        church to coffee to the weekend.
                      </p>
                      <Link to="/shop" className={textLink}>
                        Shop Selah <ArrowRight aria-hidden="true" className="size-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </section>
            </Reveal>

            {/* Values */}
            <Reveal>
              <section aria-labelledby="values-title">
                <div className="mx-auto max-w-2xl text-center">
                  <p className="mb-4 text-sm capitalize text-[#5f5d63]">The Heart of Selah</p>
                  <h2
                    id="values-title"
                    className="text-3xl leading-tight font-semibold capitalize md:text-5xl"
                  >
                    Welcome to the Society.
                  </h2>
                  <p className={`${small} mx-auto mt-4 max-w-md`}>
                    A community for the woman of God who wants to look good, feel good, and keep
                    Christ at the centre.
                  </p>
                </div>

                <div className="mt-10 grid gap-4 md:mt-12 md:grid-cols-3">
                  {pillars.map(({ icon: Icon, title, body }) => (
                    <article
                      key={title}
                      className="rounded-2xl border border-[#e4e5e8] bg-white px-6 py-10 text-center transition-transform duration-300 motion-reduce:transition-none hover:-translate-y-1 md:px-8"
                    >
                      <span
                        className="mx-auto mb-6 grid size-14 place-items-center rounded-full bg-[#f2d7e8]"
                        style={{ color: pink }}
                      >
                        <Icon aria-hidden="true" className="size-6" />
                      </span>
                      <h3 className="mb-3 text-xl font-semibold capitalize">{title}</h3>
                      <p className={small}>{body}</p>
                    </article>
                  ))}
                </div>
              </section>
            </Reveal>

            {/* Full image, with the title and text underneath instead of on top of it */}
            <Reveal>
              <section aria-labelledby="community-title">
                <div className="mx-auto max-w-5xl">
                  <div className={`${mediaFlat} aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9]`}>
                    <img
                      src="/828girls.png"
                      alt="The 828 edition by the water"
                      loading="lazy"
                      className={`${img} object-[center_40%]`}
                    />
                  </div>
                  <div className="mt-6 grid gap-6 md:grid-cols-2 md:items-end md:gap-12">
                    <h2
                      id="community-title"
                      className="text-2xl leading-tight font-semibold capitalize text-[#222124] md:text-4xl"
                    >
                      Carried by a Community.
                      <br />
                      Worn with Purpose.
                    </h2>
                    <div>
                      <p className={small}>
                        From the 828 edition to our white baby tees, women are choosing pieces that
                        say what they believe.
                      </p>
                      <Link to="/shop" className={textLink}>
                        Shop Selah <ArrowRight aria-hidden="true" className="size-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </section>
            </Reveal>

            {/* FAQ */}
            <Reveal>
              <section id="faq" aria-labelledby="faq-title" className="scroll-mt-28">
                <div className="mx-auto max-w-2xl text-center">
                  <p className="mb-4 text-sm capitalize text-[#5f5d63]">A Few Helpful Things</p>
                  <h2
                    id="faq-title"
                    className="text-3xl leading-tight font-semibold capitalize md:text-5xl"
                  >
                    Frequently Asked Questions
                  </h2>
                </div>
                <Accordion
                  type="single"
                  collapsible
                  className="mx-auto mt-8 max-w-2xl text-left md:mt-10"
                >
                  {faqs.map(({ question, answer }) => (
                    <AccordionItem
                      key={question}
                      value={question}
                      className="border-b border-[#e4e5e8] first:border-t"
                    >
                      <AccordionTrigger className="py-5 text-base font-semibold hover:text-[#e83291] hover:no-underline md:text-lg [&>svg.lucide-chevron-down]:hidden [&[data-state=open]>svg]:rotate-45 [&[data-state=open]>svg]:text-[#e83291]">
                        {question}
                        <Plus aria-hidden="true" className="size-4 shrink-0 transition-transform" />
                      </AccordionTrigger>
                      <AccordionContent className={small}>{answer}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>

                <div className="mx-auto mt-10 max-w-2xl text-center">
                  <p className={small}>Still have a question? Reach out to us on Instagram.</p>
                  <a
                    href="https://www.instagram.com/selahgirlsociety/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#e83291] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#222124] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e83291]"
                  >
                    <Instagram aria-hidden="true" className="size-4" />
                    @selahgirlsociety
                  </a>
                </div>
              </section>
            </Reveal>
          </div>
        </div>
      </div>
    </StoreLayout>
  );
}