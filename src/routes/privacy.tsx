import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BusFront, ClipboardList, MapPin, UsersRound } from "lucide-react";

import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Information — Little Route Guardian" },
      {
        name: "description",
        content:
          "How Little Route Guardian supports school transport privacy, what information may be used, and how to ask about your rights.",
      },
      { property: "og:title", content: "Privacy Information — Little Route Guardian" },
      {
        property: "og:description",
        content:
          "Privacy information for families and schools using Little Route Guardian.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPage,
});

const informationAreas = [
  {
    icon: UsersRound,
    title: "Accounts and family links",
    text: "Names, contact details, school roles and links between guardians and learners may be used to provide the right school transport information to the right account.",
  },
  {
    icon: BusFront,
    title: "Trips and attendance",
    text: "Depending on the school's setup, trip rosters, boarding or drop-off updates, notices and incident records may be recorded to support safe transport operations.",
  },
  {
    icon: MapPin,
    title: "Trip location",
    text: "When live trip tracking is active, the system can show a vehicle's reported location and related trip progress to authorized users.",
  },
  {
    icon: ClipboardList,
    title: "School-managed records",
    text: "Schools manage the learner and guardian information they enter, decide who should have accounts and access, and should explain their own retention and contact procedures to families.",
  },
];

function PrivacyPage() {
  return (
    <main className="atmosphere min-h-screen px-4 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <Button asChild variant="ghost" className="mb-6 gap-2 rounded-lg">
          <Link to="/">
            <ArrowLeft aria-hidden="true" />
            Back to sign in
          </Link>
        </Button>

        <header className="max-w-2xl">
          <p className="type-label text-muted-foreground">Little Route Guardian · Pasco Labs</p>
          <h1 className="type-display mt-3 text-foreground">Privacy information</h1>
          <p className="type-body mt-5 text-muted-foreground">
            Little Route Guardian helps participating schools coordinate learner transport. This
            page explains the kinds of information the service may handle; each school should also
            explain its own transport and records practices to families.
          </p>
        </header>

        <section aria-labelledby="information-title" className="mt-10">
          <h2 id="information-title" className="type-h2">
            Information used to run school transport
          </h2>
          <div className="mt-4 divide-y divide-border border-y border-border">
            {informationAreas.map(({ icon: Icon, title, text }) => (
              <article key={title} className="flex gap-4 py-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/20 text-foreground">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h3 className="type-h3">{title}</h3>
                  <p className="type-body-sm mt-1.5 text-muted-foreground">{text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="choices-title" className="mt-10 border-t border-border pt-7">
          <h2 id="choices-title" className="type-h2">Your choices and questions</h2>
          <p className="type-body-sm mt-3 text-muted-foreground">
            You can change optional analytics choices at any time using the Cookie settings button.
            For access, correction, deletion, consent withdrawal, or questions about a learner's
            transport records, contact the school's administrator first. The school can explain
            its practices and direct any service-related request to Pasco Labs.
          </p>
          <p className="type-caption mt-4 text-muted-foreground">
            This page is general privacy information, not a substitute for the school's full
            privacy notice or legal advice. Ask the school for its specific purposes, retention
            schedule, and contact details.
          </p>
        </section>
      </div>
    </main>
  );
}