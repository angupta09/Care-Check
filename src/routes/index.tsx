import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Upload, MapPin, Stethoscope, Search, Shield, DollarSign, Navigation, User } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ClearCare — Know Your Cost of Care Before You Go" },
      {
        name: "description",
        content:
          "Estimate your real out-of-pocket cost based on your insurance, location, and symptoms. Compare nearby providers instantly.",
      },
      { property: "og:title", content: "ClearCare — Know Your Cost of Care" },
      {
        property: "og:description",
        content:
          "Upload your insurance, share your symptoms, and see what you'll actually pay at nearby providers.",
      },
    ],
  }),
  component: Landing,
});

type Provider = {
  name: string;
  specialty: string;
  distance: number;
  avgCost: number;
  rating: number;
};

const SAMPLE_PROVIDERS: Record<string, Provider[]> = {
  default: [
    { name: "Dr. Amelia Chen, MD", specialty: "Primary Care", distance: 0.8, avgCost: 185, rating: 4.9 },
    { name: "Northside Family Clinic", specialty: "Urgent Care", distance: 1.4, avgCost: 230, rating: 4.7 },
    { name: "Dr. Marcus Patel, DO", specialty: "Internal Medicine", distance: 2.1, avgCost: 210, rating: 4.8 },
    { name: "Riverbend Health Center", specialty: "Primary Care", distance: 3.2, avgCost: 165, rating: 4.6 },
    { name: "Dr. Sarah Okonkwo, MD", specialty: "Family Medicine", distance: 4.0, avgCost: 245, rating: 4.9 },
  ],
};

function Landing() {
  const [plan, setPlan] = useState("");
  const [deductible, setDeductible] = useState("");
  const [deductibleMet, setDeductibleMet] = useState("");
  const [coinsurance, setCoinsurance] = useState("20");
  const [copay, setCopay] = useState("30");
  const [oopMax, setOopMax] = useState("");
  const [oopMet, setOopMet] = useState("");
  const [location, setLocation] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const results = useMemo(() => {
    if (!submitted) return [];
    const ded = Number(deductible) || 0;
    const met = Number(deductibleMet) || 0;
    const remaining = Math.max(ded - met, 0);
    const coins = Math.min(Math.max(Number(coinsurance) || 0, 0), 100) / 100;
    const flatCopay = Number(copay) || 0;

    const maxOop = Number(oopMax) || 0;
    const metOop = Number(oopMet) || 0;
    const remainingOop = maxOop > 0 ? Math.max(maxOop - metOop, 0) : Infinity;

    return SAMPLE_PROVIDERS.default.map((p) => {
      let outOfPocket: number;
      if (remaining >= p.avgCost) {
        outOfPocket = p.avgCost;
      } else {
        const afterDeductible = p.avgCost - remaining;
        outOfPocket = remaining + afterDeductible * coins + flatCopay;
      }
      outOfPocket = Math.min(outOfPocket, remainingOop);
      return { ...p, youPay: Math.round(outOfPocket) };
    }).sort((a, b) => a.youPay - b.youPay);
  }, [submitted, deductible, deductibleMet, coinsurance, copay, oopMax, oopMet]);

  const canSubmit = (plan || fileName) && location && symptoms;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-foreground text-background">
              <Shield className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight">ClearCare</span>
          </div>
          <nav className="hidden gap-8 text-sm text-muted-foreground sm:flex">
            <a href="#how" className="hover:text-foreground">How it works</a>
            <a href="#estimate" className="hover:text-foreground">Get estimate</a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-3xl px-6 pt-16 pb-10 text-center sm:pt-24">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-medium text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Transparent pricing. No surprises.
        </span>
        <h1 className="mt-6 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Know what care will actually cost you.
        </h1>
        <p className="mt-4 text-base text-muted-foreground sm:text-lg">
          Add your insurance, share your symptoms, and we'll show nearby providers with your real out-of-pocket price — before you book.
        </p>
      </section>

      {/* Form */}
      <section id="estimate" className="mx-auto max-w-5xl px-6 pb-20">
        <div className="grid gap-5 sm:grid-cols-2">
          {/* Insurance */}
          <Card
            step="1"
            icon={<Shield className="h-4 w-4" />}
            title="Your insurance"
            description="Upload your card or enter details."
          >
            <label className="group flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-secondary/40 px-4 py-6 text-center transition hover:border-foreground/40 hover:bg-secondary">
              <Upload className="h-5 w-5 text-muted-foreground group-hover:text-foreground" />
              <span className="text-sm font-medium text-foreground">
                {fileName ?? "Upload insurance PDF or photo"}
              </span>
              <span className="text-xs text-muted-foreground">PDF, PNG, JPG up to 10MB</span>
              <input
                type="file"
                accept=".pdf,image/*"
                className="hidden"
                onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
              />
            </label>

            <div className="relative my-4 flex items-center gap-3 text-xs text-muted-foreground">
              <div className="h-px flex-1 bg-border" />
              or enter manually
              <div className="h-px flex-1 bg-border" />
            </div>

            <div className="space-y-3">
              <Field label="Insurance plan">
                <input
                  value={plan}
                  onChange={(e) => setPlan(e.target.value)}
                  placeholder="e.g. Blue Cross PPO 2000"
                  className="input"
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Deductible ($)">
                  <input
                    inputMode="numeric"
                    value={deductible}
                    onChange={(e) => setDeductible(e.target.value.replace(/\D/g, ""))}
                    placeholder="2000"
                    className="input"
                  />
                </Field>
                <Field label="Met so far ($)">
                  <input
                    inputMode="numeric"
                    value={deductibleMet}
                    onChange={(e) => setDeductibleMet(e.target.value.replace(/\D/g, ""))}
                    placeholder="450"
                    className="input"
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Coinsurance (%)">
                  <input
                    inputMode="numeric"
                    value={coinsurance}
                    onChange={(e) => setCoinsurance(e.target.value.replace(/\D/g, ""))}
                    placeholder="20"
                    className="input"
                  />
                </Field>
                <Field label="Copay ($)">
                  <input
                    inputMode="numeric"
                    value={copay}
                    onChange={(e) => setCopay(e.target.value.replace(/\D/g, ""))}
                    placeholder="30"
                    className="input"
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Out-of-pocket max ($)">
                  <input
                    inputMode="numeric"
                    value={oopMax}
                    onChange={(e) => setOopMax(e.target.value.replace(/\D/g, ""))}
                    placeholder="8000"
                    className="input"
                  />
                </Field>
                <Field label="OOP met so far ($)">
                  <input
                    inputMode="numeric"
                    value={oopMet}
                    onChange={(e) => setOopMet(e.target.value.replace(/\D/g, ""))}
                    placeholder="600"
                    className="input"
                  />
                </Field>
              </div>
            </div>
          </Card>

          {/* Location */}
          <Card
            step="2"
            icon={<MapPin className="h-4 w-4" />}
            title="Your location"
            description="So we find providers near you."
          >
            <Field label="ZIP code or address">
              <div className="relative">
                <Navigation className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="94110 or 123 Main St, San Francisco"
                  className="input pl-9"
                />
              </div>
            </Field>
            <button
              type="button"
              onClick={() => setLocation("Current location")}
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition hover:bg-secondary"
            >
              <MapPin className="h-4 w-4" />
              Use my current location
            </button>

            <div className="mt-6 rounded-xl bg-secondary/60 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Why we ask
              </p>
              <p className="mt-1 text-sm text-foreground">
                Provider charges vary by region. Your location helps us show accurate prices for in-network providers nearby.
              </p>
            </div>
          </Card>
        </div>

        {/* Symptoms */}
        <div className="mt-5">
          <Card
            step="3"
            icon={<Stethoscope className="h-4 w-4" />}
            title="What's going on?"
            description="Describe your symptoms in your own words."
          >
            <textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              rows={3}
              placeholder="e.g. Sore throat and fever for 3 days, mild headache"
              className="input resize-none"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {["Sore throat", "Back pain", "Annual checkup", "Skin rash", "Anxiety"].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSymptoms(s)}
                  className="rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground transition hover:border-foreground/40 hover:text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={!canSubmit}
              onClick={() => setSubmitted(true)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-foreground px-5 py-3 text-sm font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
            >
              <Search className="h-4 w-4" />
              Find care & estimate cost
            </button>
            {!canSubmit && (
              <p className="mt-2 text-xs text-muted-foreground">
                Add insurance info, location, and symptoms to continue.
              </p>
            )}
          </Card>
        </div>

        {/* Results */}
        {submitted && (
          <div className="mt-10">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">Nearby providers</h2>
                <p className="text-sm text-muted-foreground">
                  Sorted by your estimated out-of-pocket cost.
                </p>
              </div>
              <span className="hidden text-xs text-muted-foreground sm:block">
                {results.length} matches
              </span>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              <div className="hidden grid-cols-[2fr_1fr_1fr_1fr] gap-4 border-b border-border bg-secondary/50 px-6 py-3 text-xs font-medium uppercase tracking-wide text-muted-foreground sm:grid">
                <div>Doctor / Clinic</div>
                <div>Distance</div>
                <div>Average charge</div>
                <div className="text-right">You pay</div>
              </div>

              <ul className="divide-y divide-border">
                {results.map((p, i) => (
                  <li
                    key={p.name}
                    className="grid grid-cols-1 gap-3 px-6 py-5 transition hover:bg-secondary/40 sm:grid-cols-[2fr_1fr_1fr_1fr] sm:items-center sm:gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary text-foreground">
                        <User className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">{p.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {p.specialty} · ★ {p.rating}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-foreground sm:block">
                      <span className="text-xs text-muted-foreground sm:hidden">Distance:</span>
                      <span>{p.distance} mi</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-foreground sm:block">
                      <span className="text-xs text-muted-foreground sm:hidden">Avg charge:</span>
                      <span>${p.avgCost}</span>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end">
                      <span className="text-xs text-muted-foreground sm:hidden">You pay:</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-semibold ${
                          i === 0
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-secondary text-foreground"
                        }`}
                      >
                        <DollarSign className="h-3.5 w-3.5" />
                        {p.youPay}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-4 text-xs text-muted-foreground">
              Estimates use your remaining deductible, coinsurance, and copay. Actual charges may vary. This is not medical or billing advice.
            </p>
          </div>
        )}
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-border bg-secondary/30">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <h2 className="text-center text-2xl font-semibold tracking-tight">How it works</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {[
              { icon: Shield, title: "Add insurance", body: "Upload your card or type your plan details." },
              { icon: MapPin, title: "Share location", body: "We find in-network providers within range." },
              { icon: DollarSign, title: "See real cost", body: "Compare what you'll pay, not just sticker price." },
            ].map((s) => (
              <div key={s.title} className="text-center">
                <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-background text-foreground shadow-sm">
                  <s.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-medium text-foreground">{s.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} ClearCare. For informational purposes only.
      </footer>
    </div>
  );
}

function Card({
  step,
  icon,
  title,
  description,
  children,
}: {
  step: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-foreground text-xs font-semibold text-background">
          {step}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">{icon}</span>
            <h3 className="truncate font-semibold text-foreground">{title}</h3>
          </div>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
