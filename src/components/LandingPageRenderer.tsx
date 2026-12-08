import React from "react";
import { Calendar, Clock, MapPin, Globe, Sparkles } from "lucide-react";
import { LandingPageConfig, LandingSection } from "@/types/event";

interface LandingEventMeta {
  name: string;
  category: string;
  date: Date | string;
  startTime: string;
  endTime: string;
  mode: "ONLINE" | "OFFLINE" | "HYBRID";
  venue: string | null;
  bannerUrl: string | null;
  logoUrl: string | null;
  organizationName: string;
}

interface LandingPageRendererProps {
  event: LandingEventMeta;
  config: LandingPageConfig;
  registrationSlot?: React.ReactNode;
}

const FONT_CLASS: Record<LandingPageConfig["theme"]["fontFamily"], string> = {
  sans: "font-sans",
  serif: "font-serif",
  mono: "font-mono",
};

function renderSectionBody(section: LandingSection, primaryColor: string) {
  const items = section.items ?? [];

  if (section.type === "schedule" && items.length > 0) {
    return (
      <div className="space-y-3 mt-4">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-4 rounded-xl border border-slate-200/80 bg-white/70"
          >
            {item.time && (
              <span
                className="text-xs font-bold px-2.5 py-1 rounded-md text-white w-fit shrink-0"
                style={{ backgroundColor: primaryColor }}
              >
                {item.time}
              </span>
            )}
            <div>
              <h4 className="font-semibold text-base">{item.title}</h4>
              {item.description && (
                <p className="text-sm opacity-75 mt-0.5">{item.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if ((section.type === "speakers" || section.type === "sponsors") && items.length > 0) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="p-4 rounded-xl border border-slate-200/80 bg-white/70 flex flex-col gap-2"
          >
            {item.imageUrl && (
              <img
                src={item.imageUrl}
                alt={item.title}
                className="h-24 w-24 rounded-full object-cover border border-slate-200"
              />
            )}
            <div>
              <h4 className="font-semibold">{item.title}</h4>
              {item.subtitle && <p className="text-xs opacity-75">{item.subtitle}</p>}
              {item.description && (
                <p className="text-sm opacity-80 mt-1">{item.description}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (section.type === "faqs" && items.length > 0) {
    return (
      <div className="space-y-3 mt-4">
        {items.map((item, idx) => (
          <div key={idx} className="p-4 rounded-xl border border-slate-200/80 bg-white/70">
            <h4 className="font-semibold text-sm">{item.title}</h4>
            {item.description && (
              <p className="text-sm opacity-80 mt-1">{item.description}</p>
            )}
          </div>
        ))}
      </div>
    );
  }

  return null;
}

export function LandingPageRenderer({
  event,
  config,
  registrationSlot,
}: LandingPageRendererProps) {
  const { theme, hero, templateId } = config;
  const enabledSections = [...config.sections]
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order);

  const formattedDate = new Date(event.date).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div
      className={`min-h-full ${FONT_CLASS[theme.fontFamily]}`}
      style={{
        backgroundColor: theme.backgroundColor,
        color: theme.textColor,
      }}
    >
      {/* Hero Section */}
      {templateId === "modern" && (
        <header
          className="relative overflow-hidden text-white"
          style={{
            background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.accentColor})`,
          }}
        >
          {event.bannerUrl && (
            <img
              src={event.bannerUrl}
              alt={event.name}
              className="absolute inset-0 w-full h-full object-cover opacity-25"
            />
          )}
          <div className="relative max-w-5xl mx-auto px-6 py-14 sm:py-20">
            <div className="flex items-center gap-3 mb-4">
              {event.logoUrl && (
                <img
                  src={event.logoUrl}
                  alt={event.name}
                  className="h-12 w-12 rounded-xl object-cover bg-white p-1"
                />
              )}
              <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white/20 backdrop-blur">
                {event.category} • Hosted by {event.organizationName}
              </span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              {hero.heading || event.name}
            </h1>
            {hero.subheading && (
              <p className="mt-4 text-base sm:text-lg text-white/90 max-w-2xl">
                {hero.subheading}
              </p>
            )}
            {hero.highlights.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {hero.highlights.map((h, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-white/20"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {h}
                  </span>
                ))}
              </div>
            )}
          </div>
        </header>
      )}

      {templateId === "classic" && (
        <header className="border-b border-slate-200">
          {event.bannerUrl && (
            <img
              src={event.bannerUrl}
              alt={event.name}
              className="w-full h-56 sm:h-72 object-cover"
            />
          )}
          <div className="max-w-5xl mx-auto px-6 py-10 text-center">
            <p
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: theme.primaryColor }}
            >
              {event.category} • {event.organizationName}
            </p>
            <h1 className="mt-2 text-3xl sm:text-5xl font-bold tracking-tight">
              {hero.heading || event.name}
            </h1>
            {hero.subheading && (
              <p className="mt-3 text-base sm:text-lg opacity-80 max-w-2xl mx-auto">
                {hero.subheading}
              </p>
            )}
            {hero.highlights.length > 0 && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {hero.highlights.map((h, i) => (
                  <span
                    key={i}
                    className="text-xs font-semibold px-3 py-1 rounded-full text-white"
                    style={{ backgroundColor: theme.accentColor }}
                  >
                    {h}
                  </span>
                ))}
              </div>
            )}
          </div>
        </header>
      )}

      {templateId === "minimal" && (
        <header className="max-w-5xl mx-auto px-6 pt-12 pb-8 border-b border-slate-200/80">
          <div
            className="pl-4 border-l-4"
            style={{ borderColor: theme.primaryColor }}
          >
            <span className="text-xs font-semibold uppercase tracking-wider opacity-70">
              {event.category} • {event.organizationName}
            </span>
            <h1 className="mt-1 text-3xl sm:text-4xl font-bold">
              {hero.heading || event.name}
            </h1>
            {hero.subheading && (
              <p className="mt-2 text-base opacity-80 max-w-2xl">{hero.subheading}</p>
            )}
          </div>
          {event.bannerUrl && (
            <img
              src={event.bannerUrl}
              alt={event.name}
              className="mt-6 w-full h-56 object-cover rounded-2xl border border-slate-200"
            />
          )}
        </header>
      )}

      {/* Event Meta Strip */}
      <div className="border-b border-slate-200/80 bg-slate-50/70">
        <div className="max-w-5xl mx-auto px-6 py-4 flex flex-wrap items-center gap-6 text-sm">
          <span className="inline-flex items-center gap-2 font-medium">
            <Calendar className="h-4 w-4" style={{ color: theme.primaryColor }} />
            {formattedDate}
          </span>
          <span className="inline-flex items-center gap-2 font-medium">
            <Clock className="h-4 w-4" style={{ color: theme.primaryColor }} />
            {event.startTime} – {event.endTime}
          </span>
          <span className="inline-flex items-center gap-2 font-medium">
            {event.mode === "ONLINE" ? (
              <Globe className="h-4 w-4" style={{ color: theme.primaryColor }} />
            ) : (
              <MapPin className="h-4 w-4" style={{ color: theme.primaryColor }} />
            )}
            {event.mode}
            {event.venue ? ` • ${event.venue}` : ""}
          </span>
        </div>
      </div>

      {/* Main Content + Registration Slot */}
      <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className={registrationSlot ? "lg:col-span-2 space-y-8" : "lg:col-span-3 space-y-8"}>
          {enabledSections.map((section) => (
            <section
              key={section.id}
              className="p-6 rounded-2xl border border-slate-200/80 bg-white/60 shadow-xs"
            >
              <h2
                className="text-xl font-bold"
                style={{ color: theme.primaryColor }}
              >
                {section.title}
              </h2>
              {section.content && (
                <p className="mt-2.5 text-sm sm:text-base leading-relaxed whitespace-pre-line opacity-90">
                  {section.content}
                </p>
              )}
              {renderSectionBody(section, theme.primaryColor)}
            </section>
          ))}
        </div>

        {registrationSlot && <aside className="lg:col-span-1">{registrationSlot}</aside>}
      </div>
    </div>
  );
}
