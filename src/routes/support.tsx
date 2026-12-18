import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import { StoreLayout } from "@/components/store/StoreLayout";
import { ChromeOrnament } from "@/components/store/ChromeOrnament";
import "@/styles/support.css";

export const Route = createFileRoute("/support")({ component: SupportPage });

const topics = [
  {
    id: "shipping",
    title: "Shipping",
    hint: "Track your order and learn about delivery times.",
    copy: "Shipping options and delivery estimates are shown at checkout for your delivery address. We will send an order confirmation once your purchase is placed.",
  },
  {
    id: "orders-and-payments",
    title: "Orders and payments",
    hint: "Get help with payments, refunds, and more.",
    copy: "Review your order details in your account. Checkout offers Flutterwave and Espees transfer. For Espees, account details appear on the order page after checkout; after transferring, report your payment and attach your receipt in WhatsApp. Your payment remains pending until we verify it.",
  },
  {
    id: "returns",
    title: "Returns and refunds",
    hint: "Start a return or learn about our policy.",
    copy: "For help with a return or refund, contact our team with your order number so we can guide you through the next steps.",
  },
  {
    id: "faqs",
    title: "FAQs",
    hint: "Find answers to common questions.",
    copy: "Browse the questions we get asked most on our About page, from the 828 collection to how to reach us.",
  },
];

function SupportPage() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <StoreLayout>
      <main className="support-page container-page">
        <header className="support-page__header">
          <p className="eyebrow">Here to help</p>
          <h1>Support</h1>
          <p>Need a hand with your Selah order? Find the right place to start below.</p>
        </header>

        <div className="support-list">
          {topics.map((topic) => {
            const isOpen = open === topic.id;
            return (
              <section
                key={topic.id}
                id={topic.id}
                className={`support-item${isOpen ? " is-open" : ""}`}
              >
                <h2>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${topic.id}-panel`}
                    onClick={() => setOpen(isOpen ? null : topic.id)}
                  >
                    <span>
                      <strong>{topic.title}</strong>
                      <small>{topic.hint}</small>
                    </span>
                    <Plus aria-hidden="true" className="support-item__icon" />
                  </button>
                </h2>
                <div id={`${topic.id}-panel`} className="support-item__panel" role="region">
                  <p>{topic.copy}</p>
                </div>
              </section>
            );
          })}
        </div>

        <div id="contact" className="support-help">
          <ChromeOrnament variant="star" className="support-help__star" />
          <h2>Still need help?</h2>
          <p>
            Our support team is here for you. For order-specific help, include your order number and
            the email used at checkout.
          </p>
          <Link to="/about" hash="faq" className="selah-button">
            Contact us
          </Link>
        </div>
      </main>
    </StoreLayout>
  );
}
