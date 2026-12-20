// import { createFileRoute, Link } from "@tanstack/react-router";
// import { useEffect, useRef, useState } from "react";
// import { ArrowRight, ArrowUpRight } from "lucide-react";
// import { StoreLayout } from "@/components/store/StoreLayout";
// import { AnnouncementSlider } from "@/components/store/AnnouncementSlider";
// import { ChromeOrnament } from "@/components/store/ChromeOrnament";
// import { HomeHero } from "@/components/store/HomeHero";
// import "@/styles/home.css";

// export const Route = createFileRoute("/")({
//   head: () => ({
//     meta: [
//       { title: "Selah Girl Society — Everyday essentials for the modern believer" },
//       {
//         name: "description",
//         content:
//           "Faith and fashion, beautifully aligned. Discover soft everyday essentials for the modern believer at Selah Girl Society.",
//       },
//     ],
//   }),
//   component: Home,
// });

// const collections = [
//   {
//     eyebrow: "Core basics // the everyday edit",
//     title: "The White Baby Tees",
//     description: "A little reminder of what matters, made for every day.",
//     image: "/selah15.png",
//     imageAlt: "Selah Girl Society white baby tee outside a fruit shop",
//     href: "/shop?collection=white-baby-tees",
//     action: "Shop the tees",
//   },
//   {
//     eyebrow: "limited edition // Romans 8:28",
//     title: "The 828 Collection Drop",
//     description: "Wear the promise. A considered collaboration with Saint Angelo.",
//     image: "/828girls.png",
//     imageAlt: "Selah Girl Society café lookbook",
//     href: "/shop?collection=828-series",
//     action: "Discover the drop",
//   },
// ];

// const homeStories = [
//   {
//     eyebrow: "about selah",
//     title: "Faith and fashion, beautifully aligned.",
//     description:
//       "Founded by two women who love Jesus, Selah Girl Society makes soft, premium everyday basics for women choosing to live intentionally, boldly, and unapologetically for Christ.",
//     image: "/selah5.jpeg",
//     imageAlt: "A moment from the Selah Girl Society lookbook",
//     href: "/about",
//     action: "our story",
//   },
//   {
//     eyebrow: "our purpose · pakistan",
//     title: "A future shaped by freedom and dignity.",
//     description:
//       "A percentage of every Selah purchase supports Christian families trapped in debt bondage through our partnership with InnerCity Mission: Freedom Pakistan. Thank you for being part of this work when you shop.",
//     image: "/selah13.png",
//     imageAlt: "Selah Girl Society campaign portrait",
//     href: "/pakistan-journey",
//     action: "our Pakistan journey",
//   },
// ];

// function HomeStories() {
//   const [activeStory, setActiveStory] = useState(0);
//   const [isPaused, setIsPaused] = useState(false);

//   useEffect(() => {
//     if (isPaused) return;

//     const interval = window.setInterval(() => {
//       setActiveStory((current) => (current + 1) % homeStories.length);
//     }, 20_000);

//     return () => window.clearInterval(interval);
//   }, [isPaused]);

//   return (
//     <section className="home-purpose" aria-label="About Selah and our Pakistan partnership">
//       <div className="home-purpose-copy">
//         <ChromeOrnament variant="star" className="chrome-ornament--purpose" />
//         <ChromeOrnament variant="heart" className="chrome-ornament--purpose-drift" />
//         <ChromeOrnament variant="star" className="chrome-ornament--purpose-tiny" />
//         <div className="home-purpose-story-stack">
//           {homeStories.map((story, index) => (
//             <article
//               key={story.eyebrow}
//               className={`home-purpose-story ${activeStory === index ? "is-active" : ""}`}
//               aria-hidden={activeStory !== index}
//             >
//               <span className="home-kicker">{story.eyebrow}</span>
//               <h2>{story.title}</h2>
//               <p>{story.description}</p>
//               <Link to={story.href} className="selah-button home-outline-button">
//                 {story.action} <ArrowUpRight aria-hidden="true" className="inline size-4" />
//                 <ChromeOrnament
//                   variant={index === 0 ? "heart" : "star"}
//                   className="chrome-button-mark chrome-button-mark--bottom-right"
//                 />
//               </Link>
//             </article>
//           ))}
//         </div>
//         <nav
//           className="home-purpose-tabs"
//           aria-label="Explore Selah stories"
//           onMouseEnter={() => setIsPaused(true)}
//           onMouseLeave={() => setIsPaused(false)}
//         >
//           {homeStories.map((story, index) => (
//             <button
//               key={story.eyebrow}
//               type="button"
//               aria-pressed={activeStory === index}
//               onMouseEnter={() => setActiveStory(index)}
//               onFocus={() => setActiveStory(index)}
//               onClick={() => setActiveStory(index)}
//             >
//               {index === 0 ? "About" : "Our Pakistan journey"}
//             </button>
//           ))}
//         </nav>
//       </div>
//       <div className="home-purpose-image">
//         {homeStories.map((story, index) => (
//           <img
//             key={story.image}
//             className={activeStory === index ? "is-active" : ""}
//             src={story.image}
//             alt={story.imageAlt}
//             loading="eager"
//             decoding="async"
//             aria-hidden={activeStory !== index}
//           />
//         ))}
//       </div>
//     </section>
//   );
// }

// function HomeCollections() {
//   const gridRef = useRef<HTMLDivElement>(null);
//   const interactionTimeout = useRef<number | undefined>(undefined);
//   const [activePanel, setActivePanel] = useState(0);
//   const activePanelRef = useRef(0);

//   useEffect(() => {
//     const grid = gridRef.current;
//     if (!grid || window.matchMedia("(min-width: 768px), (prefers-reduced-motion: reduce)").matches)
//       return;

//     let interval = 0;
//     const startAutoplay = () => {
//       window.clearInterval(interval);
//       interval = window.setInterval(() => {
//         const panels = Array.from(grid.querySelectorAll<HTMLElement>(".collection-feature__panel"));
//         if (panels.length < 2) return;
//         const next = (activePanelRef.current + 1) % panels.length;
//         activePanelRef.current = next;
//         setActivePanel(next);
//         grid.scrollTo({ left: panels[next].offsetLeft, behavior: "smooth" });
//       }, 5000);
//     };
//     const pauseAutoplay = () => {
//       window.clearInterval(interval);
//       window.clearTimeout(interactionTimeout.current);
//       interactionTimeout.current = window.setTimeout(startAutoplay, 8000);
//     };

//     startAutoplay();
//     grid.addEventListener("touchstart", pauseAutoplay, { passive: true });
//     grid.addEventListener("pointerdown", pauseAutoplay);
//     grid.addEventListener("focusin", pauseAutoplay);
//     return () => {
//       window.clearInterval(interval);
//       window.clearTimeout(interactionTimeout.current);
//       grid.removeEventListener("touchstart", pauseAutoplay);
//       grid.removeEventListener("pointerdown", pauseAutoplay);
//       grid.removeEventListener("focusin", pauseAutoplay);
//     };
//   }, []);

//   useEffect(() => {
//     const grid = gridRef.current;
//     if (!grid) return;
//     let frame = 0;
//     const updateActivePanel = () => {
//       cancelAnimationFrame(frame);
//       frame = requestAnimationFrame(() => {
//         const panels = Array.from(grid.querySelectorAll<HTMLElement>(".collection-feature__panel"));
//         const nearest = panels.reduce(
//           (best, panel, index) =>
//             Math.abs(panel.offsetLeft - grid.scrollLeft) <
//             Math.abs(panels[best].offsetLeft - grid.scrollLeft)
//               ? index
//               : best,
//           0,
//         );
//         activePanelRef.current = nearest;
//         setActivePanel(nearest);
//       });
//     };
//     grid.addEventListener("scroll", updateActivePanel, { passive: true });
//     return () => {
//       cancelAnimationFrame(frame);
//       grid.removeEventListener("scroll", updateActivePanel);
//     };
//   }, []);

//   return (
//     <section
//       id="collections"
//       className="home-collections collection-feature"
//       aria-label="Shop the Selah collections"
//     >
//       <div className="collection-feature__grid" ref={gridRef}>
//         {collections.map((item) => (
//           <article key={item.title} className="collection-feature__panel">
//             <img src={item.image} alt={item.imageAlt} loading="lazy" decoding="async" />
//             <div className="collection-feature__shade" />
//             <div className="collection-feature__copy">
//               <span className="collection-feature__eyebrow">{item.eyebrow}</span>
//               <h2>{item.title}</h2>
//               <p>{item.description}</p>
//               <Link to={item.href} className="collection-feature__link">
//                 {item.action} <ArrowRight size={16} aria-hidden="true" />
//               </Link>
//             </div>
//           </article>
//         ))}
//       </div>
//       <div className="collection-feature__pagination" aria-label="Collection slides">
//         {collections.map((item, index) => (
//           <button
//             key={item.title}
//             type="button"
//             aria-label={`Show ${item.title}`}
//             aria-current={activePanel === index ? "true" : undefined}
//             onClick={() => {
//               const panel = gridRef.current?.querySelectorAll<HTMLElement>(
//                 ".collection-feature__panel",
//               )[index];
//               panel?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
//               activePanelRef.current = index;
//               setActivePanel(index);
//             }}
//           />
//         ))}
//       </div>
//     </section>
//   );
// }

// function Home() {
//   return (
//     <StoreLayout>
//       <AnnouncementSlider />
//       <HomeHero />

//       <HomeCollections />

//       {/* <section className="home-editorial-feature">
//         <ChromeOrnament variant="heart" className="chrome-ornament--editorial" />
//         <div className="home-editorial-copy">
//           <ChromeOrnament variant="star" className="chrome-ornament--editorial-tiny" />
//           <span className="home-kicker">Romans 8:28 · The 828 Collection Drop</span>
//           <h2>Wear the promise.</h2>
//           <p>
//             This season, limited edition in collaboration with Saint Angelo.
//           </p>
//           <Link to="/shop?collection=828-series" className="home-outline-button">
//             explore the 828 edition <ArrowUpRight aria-hidden="true" className="inline size-4" />
//             <ChromeOrnament variant="star" className="chrome-button-mark chrome-button-mark--top-right" />
//           </Link>
//         </div>
//         <div className="home-editorial-image">
//           <img src="/828girls.png" alt="The 828 Edition campaign" />
//         </div>
//       </section> */}

//       <HomeStories />
//     </StoreLayout>
//   );
// }

// import { createFileRoute, Link } from "@tanstack/react-router";
// import { useEffect, useRef, useState } from "react";
// import { ArrowRight, ArrowUpRight } from "lucide-react";
// import { StoreLayout } from "@/components/store/StoreLayout";
// import { AnnouncementSlider } from "@/components/store/AnnouncementSlider";
// import { ChromeOrnament } from "@/components/store/ChromeOrnament";
// import { HomeHero } from "@/components/store/HomeHero";
// import "@/styles/home.css";
// import "@/styles/home-ref.css";

// export const Route = createFileRoute("/")({
//   head: () => ({
//     meta: [
//       { title: "Selah Girl Society — Everyday essentials for the modern believer" },
//       {
//         name: "description",
//         content:
//           "Faith and fashion, beautifully aligned. Discover soft everyday essentials for the modern believer at Selah Girl Society.",
//       },
//     ],
//   }),
//   component: Home,
// });

// const collections = [
//   {
//     eyebrow: "Core basics // the everyday edit",
//     title: "The White Baby Tees",
//     description: "A little reminder of what matters, made for every day.",
//     image: "/babytee.png",
//     imageAlt: "Selah Girl Society white baby tee outside a fruit shop",
//     href: "/shop?collection=white-baby-tees",
//     action: "Shop the tees",
//   },
//   {
//     eyebrow: "limited edition // Romans 8:28",
//     title: "The 828 Collection Drop",
//     description: "Wear the promise. A considered collaboration with Saint Angelo.",
//     image: "/8280.png",
//     imageAlt: "Selah Girl Society café lookbook",
//     href: "/shop?collection=828-series",
//     action: "Discover the drop",
//   },
// ];

// const homeStories = [
//   {
//     eyebrow: "about selah",
//     title: "Faith and fashion, beautifully aligned.",
//     description:
//       "Founded by two women who love Jesus, Selah Girl Society makes soft, premium everyday basics for women choosing to live intentionally, boldly, and unapologetically for Christ.",
//     image: "/selah5.jpeg",
//     imageAlt: "A moment from the Selah Girl Society lookbook",
//     href: "/about",
//     action: "our story",
//   },
//   {
//     eyebrow: "our purpose · pakistan",
//     title: "A future shaped by freedom and dignity.",
//     description:
//       "A percentage of every Selah purchase supports Christian families trapped in debt bondage through our partnership with InnerCity Mission: Freedom Pakistan. Thank you for being part of this work when you shop.",
//     image: "/selah13.png",
//     imageAlt: "Selah Girl Society campaign portrait",
//     href: "/pakistan-journey",
//     action: "our Pakistan journey",
//   },
// ];

// function HomeStories() {
//   const [activeStory, setActiveStory] = useState(0);
//   const [isPaused, setIsPaused] = useState(false);

//   useEffect(() => {
//     if (isPaused) return;

//     const interval = window.setInterval(() => {
//       setActiveStory((current) => (current + 1) % homeStories.length);
//     }, 20_000);

//     return () => window.clearInterval(interval);
//   }, [isPaused]);

//   return (
//     <section className="home-purpose" aria-label="About Selah and our Pakistan partnership">
//       <div className="home-purpose-copy">
//         <ChromeOrnament variant="star" className="chrome-ornament--purpose" />
//         <ChromeOrnament variant="heart" className="chrome-ornament--purpose-drift" />
//         <ChromeOrnament variant="star" className="chrome-ornament--purpose-tiny" />
//         <div className="home-purpose-story-stack">
//           {homeStories.map((story, index) => (
//             <article
//               key={story.eyebrow}
//               className={`home-purpose-story ${activeStory === index ? "is-active" : ""}`}
//               aria-hidden={activeStory !== index}
//             >
//               <span className="home-kicker">{story.eyebrow}</span>
//               <h2>{story.title}</h2>
//               <p>{story.description}</p>
//               <Link to={story.href} className="selah-button home-outline-button">
//                 {story.action} <ArrowUpRight aria-hidden="true" className="inline size-4" />
//                 <ChromeOrnament
//                   variant={index === 0 ? "heart" : "star"}
//                   className="chrome-button-mark chrome-button-mark--bottom-right"
//                 />
//               </Link>
//             </article>
//           ))}
//         </div>
//         <nav
//           className="home-purpose-tabs"
//           aria-label="Explore Selah stories"
//           onMouseEnter={() => setIsPaused(true)}
//           onMouseLeave={() => setIsPaused(false)}
//         >
//           {homeStories.map((story, index) => (
//             <button
//               key={story.eyebrow}
//               type="button"
//               aria-pressed={activeStory === index}
//               onMouseEnter={() => setActiveStory(index)}
//               onFocus={() => setActiveStory(index)}
//               onClick={() => setActiveStory(index)}
//             >
//               {index === 0 ? "About" : "Our Pakistan journey"}
//             </button>
//           ))}
//         </nav>
//       </div>
//       <div className="home-purpose-image">
//         {homeStories.map((story, index) => (
//           <img
//             key={story.image}
//             className={activeStory === index ? "is-active" : ""}
//             src={story.image}
//             alt={story.imageAlt}
//             loading="eager"
//             decoding="async"
//             aria-hidden={activeStory !== index}
//           />
//         ))}
//       </div>
//     </section>
//   );
// }

// function HomeCollections() {
//   const gridRef = useRef<HTMLDivElement>(null);
//   const interactionTimeout = useRef<number | undefined>(undefined);
//   const [activePanel, setActivePanel] = useState(0);
//   const activePanelRef = useRef(0);

//   useEffect(() => {
//     const grid = gridRef.current;
//     if (!grid || window.matchMedia("(min-width: 768px), (prefers-reduced-motion: reduce)").matches) return;

//     let interval = 0;
//     const startAutoplay = () => {
//       window.clearInterval(interval);
//       interval = window.setInterval(() => {
//         const panels = Array.from(grid.querySelectorAll<HTMLElement>(".collection-feature__panel"));
//         if (panels.length < 2) return;
//         const next = (activePanelRef.current + 1) % panels.length;
//         activePanelRef.current = next;
//         setActivePanel(next);
//         grid.scrollTo({ left: panels[next].offsetLeft, behavior: "smooth" });
//       }, 5000);
//     };
//     const pauseAutoplay = () => {
//       window.clearInterval(interval);
//       window.clearTimeout(interactionTimeout.current);
//       interactionTimeout.current = window.setTimeout(startAutoplay, 8000);
//     };

//     startAutoplay();
//     grid.addEventListener("touchstart", pauseAutoplay, { passive: true });
//     grid.addEventListener("pointerdown", pauseAutoplay);
//     grid.addEventListener("focusin", pauseAutoplay);
//     return () => {
//       window.clearInterval(interval);
//       window.clearTimeout(interactionTimeout.current);
//       grid.removeEventListener("touchstart", pauseAutoplay);
//       grid.removeEventListener("pointerdown", pauseAutoplay);
//       grid.removeEventListener("focusin", pauseAutoplay);
//     };
//   }, []);

//   useEffect(() => {
//     const grid = gridRef.current;
//     if (!grid) return;
//     let frame = 0;
//     const updateActivePanel = () => {
//       cancelAnimationFrame(frame);
//       frame = requestAnimationFrame(() => {
//         const panels = Array.from(grid.querySelectorAll<HTMLElement>(".collection-feature__panel"));
//         const nearest = panels.reduce(
//           (best, panel, index) =>
//           Math.abs(panel.offsetLeft - grid.scrollLeft) < Math.abs(panels[best].offsetLeft - grid.scrollLeft)
//             ? index
//             : best,
//         0);
//         activePanelRef.current = nearest;
//         setActivePanel(nearest);
//       });
//     };
//     grid.addEventListener("scroll", updateActivePanel, { passive: true });
//     return () => {
//       cancelAnimationFrame(frame);
//       grid.removeEventListener("scroll", updateActivePanel);
//     };
//   }, []);

//   return (
//     <section
//       id="collections"
//       className="home-collections collection-feature"
//       aria-label="Shop the Selah collections"
//     >
//       <h2 className="collection-feature__label collection-feature__label--mark">
//         <img
//           src="/chrome1.png"
//           alt="Our Collection"
//           className="chrome-ornament collection-feature__mark"
//           decoding="async"
//           draggable={false}
//         />
//       </h2>
//       <div className="collection-feature__grid" ref={gridRef}>
//         {collections.map((item) => (
//           <article key={item.title} className="collection-feature__panel">
//             <img src={item.image} alt={item.imageAlt} loading="lazy" decoding="async" />
//             <div className="collection-feature__shade" />
//             <div className="collection-feature__copy">
//               <span className="collection-feature__eyebrow">{item.eyebrow}</span>
//               <h3>{item.title}</h3>
//               <p>{item.description}</p>
//               <Link to={item.href} className="collection-feature__link">
//                 {item.action} <ArrowRight size={14} aria-hidden="true" />
//               </Link>
//             </div>
//           </article>
//         ))}
//       </div>
//       <div className="collection-feature__pagination" aria-label="Collection slides">
//         {collections.map((item, index) => (
//           <button
//             key={item.title}
//             type="button"
//             aria-label={`Show ${item.title}`}
//             aria-current={activePanel === index ? "true" : undefined}
//             onClick={() => {
//               const panel = gridRef.current?.querySelectorAll<HTMLElement>(".collection-feature__panel")[index];
//               panel?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
//               activePanelRef.current = index;
//               setActivePanel(index);
//             }}
//           />
//         ))}
//       </div>
//     </section>
//   );
// }

// function Home() {
//   return (
//     <StoreLayout>
//       <AnnouncementSlider />
//       <HomeHero />

//       <HomeCollections />

//       {/* <section className="home-editorial-feature">
//         <ChromeOrnament variant="heart" className="chrome-ornament--editorial" />
//         <div className="home-editorial-copy">
//           <ChromeOrnament variant="star" className="chrome-ornament--editorial-tiny" />
//           <span className="home-kicker">Romans 8:28 · The 828 Collection Drop</span>
//           <h2>Wear the promise.</h2>
//           <p>
//             This season, limited edition in collaboration with Saint Angelo.
//           </p>
//           <Link to="/shop?collection=828-series" className="home-outline-button">
//             explore the 828 edition <ArrowUpRight aria-hidden="true" className="inline size-4" />
//             <ChromeOrnament variant="star" className="chrome-button-mark chrome-button-mark--top-right" />
//           </Link>
//         </div>
//         <div className="home-editorial-image">
//           <img src="/828girls.png" alt="The 828 Edition campaign" />
//         </div>
//       </section> */}

//       <HomeStories />
//     </StoreLayout>
//   );
// }


import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { StoreLayout } from "@/components/store/StoreLayout";
import { AnnouncementSlider } from "@/components/store/AnnouncementSlider";
import { ChromeOrnament } from "@/components/store/ChromeOrnament";
import { HomeHero } from "@/components/store/HomeHero";
import "@/styles/home.css";
import "@/styles/home-ref.css";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Selah Girl Society — Everyday essentials for the modern believer" },
      {
        name: "description",
        content:
          "Faith and fashion, beautifully aligned. Discover soft everyday essentials for the modern believer at Selah Girl Society.",
      },
    ],
  }),
  component: Home,
});

/* Collection section heading. Edit these two lines when the drop changes. */
const COLLECTION_KICKER = "our collection";
const COLLECTION_TITLE = "The Drop Is Here";

const collections = [
  {
    eyebrow: "Core basics // the everyday edit",
    title: "The White Baby Tees",
    description: "A little reminder of what matters, made for every day.",
    image: "/babytee.png",
    imageAlt: "Selah Girl Society white baby tee outside a fruit shop",
    href: "/shop?collection=white-baby-tees",
    action: "Shop the tees",
  },
  {
    eyebrow: "limited edition // Romans 8:28",
    title: "The 828 Collection Drop",
    description: "Wear the promise. A considered collaboration with Saint Angelo.",
    image: "/8280.png",
    imageAlt: "Selah Girl Society café lookbook",
    href: "/shop?collection=828-series",
    action: "Discover the drop",
  },
];

const homeStories = [
  {
    eyebrow: "about selah",
    title: "Faith and fashion, beautifully aligned.",
    description:
      "Founded by two women who love Jesus, Selah Girl Society makes soft, premium everyday basics for women choosing to live intentionally, boldly, and unapologetically for Christ.",
    image: "/prayed.png",
    imageAlt: "A moment from the Selah Girl Society lookbook",
    href: "/about",
    action: "our story",
  },
  {
    eyebrow: "our purpose · pakistan",
    title: "A future shaped by freedom and dignity.",
    description:
      "A percentage of every Selah purchase supports Christian families trapped in debt bondage through our partnership with InnerCity Mission: Freedom Pakistan. Thank you for being part of this work when you shop.",
    image: "/selah13.png",
    imageAlt: "Selah Girl Society campaign portrait",
    href: "/pakistan-journey",
    action: "our Pakistan journey",
  },
];

function HomeStories() {
  const [activeStory, setActiveStory] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;

    const interval = window.setInterval(() => {
      setActiveStory((current) => (current + 1) % homeStories.length);
    }, 20_000);

    return () => window.clearInterval(interval);
  }, [isPaused]);

  return (
    <section className="home-purpose" aria-label="About Selah and our Pakistan partnership">
      <div className="home-purpose-copy">
        <ChromeOrnament variant="star" className="chrome-ornament--purpose" />
        <ChromeOrnament variant="heart" className="chrome-ornament--purpose-drift" />
        <ChromeOrnament variant="star" className="chrome-ornament--purpose-tiny" />
        <div className="home-purpose-story-stack">
          {homeStories.map((story, index) => (
            <article
              key={story.eyebrow}
              className={`home-purpose-story ${activeStory === index ? "is-active" : ""}`}
              aria-hidden={activeStory !== index}
            >
              <span className="home-kicker">{story.eyebrow}</span>
              <h2>{story.title}</h2>
              <p>{story.description}</p>
              <Link to={story.href} className="selah-button home-outline-button">
                {story.action} <ArrowUpRight aria-hidden="true" className="inline size-4" />
                <ChromeOrnament
                  variant={index === 0 ? "heart" : "star"}
                  className="chrome-button-mark chrome-button-mark--bottom-right"
                />
              </Link>
            </article>
          ))}
        </div>
        <nav
          className="home-purpose-tabs"
          aria-label="Explore Selah stories"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {homeStories.map((story, index) => (
            <button
              key={story.eyebrow}
              type="button"
              aria-pressed={activeStory === index}
              onMouseEnter={() => setActiveStory(index)}
              onFocus={() => setActiveStory(index)}
              onClick={() => setActiveStory(index)}
            >
              {index === 0 ? "About" : "Our Pakistan journey"}
            </button>
          ))}
        </nav>
      </div>
      <div className="home-purpose-image">
        {homeStories.map((story, index) => (
          <img
            key={story.image}
            className={activeStory === index ? "is-active" : ""}
            src={story.image}
            alt={story.imageAlt}
            loading="eager"
            decoding="async"
            aria-hidden={activeStory !== index}
          />
        ))}
      </div>
    </section>
  );
}

function HomeCollections() {
  const gridRef = useRef<HTMLDivElement>(null);
  const interactionTimeout = useRef<number | undefined>(undefined);
  const [activePanel, setActivePanel] = useState(0);
  const activePanelRef = useRef(0);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || window.matchMedia("(min-width: 768px), (prefers-reduced-motion: reduce)").matches) return;

    let interval = 0;
    const startAutoplay = () => {
      window.clearInterval(interval);
      interval = window.setInterval(() => {
        const panels = Array.from(grid.querySelectorAll<HTMLElement>(".collection-feature__panel"));
        if (panels.length < 2) return;
        const next = (activePanelRef.current + 1) % panels.length;
        activePanelRef.current = next;
        setActivePanel(next);
        grid.scrollTo({ left: panels[next].offsetLeft, behavior: "smooth" });
      }, 5000);
    };
    const pauseAutoplay = () => {
      window.clearInterval(interval);
      window.clearTimeout(interactionTimeout.current);
      interactionTimeout.current = window.setTimeout(startAutoplay, 8000);
    };

    startAutoplay();
    grid.addEventListener("touchstart", pauseAutoplay, { passive: true });
    grid.addEventListener("pointerdown", pauseAutoplay);
    grid.addEventListener("focusin", pauseAutoplay);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(interactionTimeout.current);
      grid.removeEventListener("touchstart", pauseAutoplay);
      grid.removeEventListener("pointerdown", pauseAutoplay);
      grid.removeEventListener("focusin", pauseAutoplay);
    };
  }, []);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    let frame = 0;
    const updateActivePanel = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const panels = Array.from(grid.querySelectorAll<HTMLElement>(".collection-feature__panel"));
        const nearest = panels.reduce(
          (best, panel, index) =>
          Math.abs(panel.offsetLeft - grid.scrollLeft) < Math.abs(panels[best].offsetLeft - grid.scrollLeft)
            ? index
            : best,
        0);
        activePanelRef.current = nearest;
        setActivePanel(nearest);
      });
    };
    grid.addEventListener("scroll", updateActivePanel, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      grid.removeEventListener("scroll", updateActivePanel);
    };
  }, []);

  return (
    <section
      id="collections"
      className="home-collections collection-feature"
      aria-labelledby="collections-title"
    >
      <header className="collection-feature__header">
        <div className="collection-feature__label collection-feature__label--mark">
          <img
            src="/chrome1.png"
            alt=""
            aria-hidden="true"
            className="chrome-ornament collection-feature__mark"
            decoding="async"
            draggable={false}
          />
        </div>
        <div className="collection-feature__heading">
          <span className="collection-feature__kicker">{COLLECTION_KICKER}</span>
          <h2 id="collections-title" className="collection-feature__title">
            {COLLECTION_TITLE}
          </h2>
        </div>
      </header>
      <div className="collection-feature__grid" ref={gridRef}>
        {collections.map((item) => (
          <article key={item.title} className="collection-feature__panel">
            <img src={item.image} alt={item.imageAlt} loading="lazy" decoding="async" />
            <div className="collection-feature__shade" />
            {/* Invisible link covering the whole card, so a tap anywhere opens the collection.
                The visible pill below is the real, focusable link for keyboards and screen readers. */}
            <Link
              to={item.href}
              className="collection-feature__cover"
              aria-hidden="true"
              tabIndex={-1}
            />
            <div className="collection-feature__copy">
              <span className="collection-feature__eyebrow">{item.eyebrow}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <Link to={item.href} className="collection-feature__link">
                {item.action} <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
      <div className="collection-feature__pagination" aria-label="Collection slides">
        {collections.map((item, index) => (
          <button
            key={item.title}
            type="button"
            aria-label={`Show ${item.title}`}
            aria-current={activePanel === index ? "true" : undefined}
            onClick={() => {
              const panel = gridRef.current?.querySelectorAll<HTMLElement>(".collection-feature__panel")[index];
              panel?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
              activePanelRef.current = index;
              setActivePanel(index);
            }}
          />
        ))}
      </div>
    </section>
  );
}

function Home() {
  return (
    <StoreLayout>
      <AnnouncementSlider />
      <HomeHero />

      <HomeCollections />

      {/* <section className="home-editorial-feature">
        <ChromeOrnament variant="heart" className="chrome-ornament--editorial" />
        <div className="home-editorial-copy">
          <ChromeOrnament variant="star" className="chrome-ornament--editorial-tiny" />
          <span className="home-kicker">Romans 8:28 · The 828 Collection Drop</span>
          <h2>Wear the promise.</h2>
          <p>
            This season, limited edition in collaboration with Saint Angelo.
          </p>
          <Link to="/shop?collection=828-series" className="home-outline-button">
            explore the 828 edition <ArrowUpRight aria-hidden="true" className="inline size-4" />
            <ChromeOrnament variant="star" className="chrome-button-mark chrome-button-mark--top-right" />
          </Link>
        </div>
        <div className="home-editorial-image">
          <img src="/828girls.png" alt="The 828 Edition campaign" />
        </div>
      </section> */}

      <HomeStories />
    </StoreLayout>
  );
}