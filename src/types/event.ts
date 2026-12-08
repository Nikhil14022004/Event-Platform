export type LandingTemplateId = "modern" | "classic" | "minimal";

export type SectionType =
  | "about"
  | "schedule"
  | "speakers"
  | "sponsors"
  | "venue"
  | "faqs"
  | "contact";

export interface LandingSection {
  id: string;
  type: SectionType;
  title: string;
  enabled: boolean;
  order: number;
  content: string;
  items?: Array<{
    title: string;
    subtitle?: string;
    description?: string;
    time?: string;
    imageUrl?: string;
  }>;
}

export interface LandingPageConfig {
  templateId: LandingTemplateId;
  theme: {
    primaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily: "sans" | "serif" | "mono";
  };
  hero: {
    heading: string;
    subheading: string;
    highlights: string[];
  };
  sections: LandingSection[];
}

export type FormFieldType =
  | "short_text"
  | "long_text"
  | "email"
  | "phone"
  | "number"
  | "dropdown"
  | "radio"
  | "checkbox"
  | "date"
  | "file";

export interface FormField {
  id: string;
  label: string;
  name: string;
  type: FormFieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
  validation?: {
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
  };
  order: number;
}

export function createDefaultLandingPageConfig(params: {
  name: string;
  description: string;
  venue?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
}): LandingPageConfig {
  return {
    templateId: "modern",
    theme: {
      primaryColor: "#4f46e5",
      accentColor: "#10b981",
      backgroundColor: "#ffffff",
      textColor: "#0f172a",
      fontFamily: "sans",
    },
    hero: {
      heading: params.name,
      subheading: params.description.slice(0, 160),
      highlights: ["Free Registration", "Instant Confirmation"],
    },
    sections: [
      {
        id: "sec-about",
        type: "about",
        title: "About the Event",
        enabled: true,
        order: 0,
        content: params.description,
      },
      {
        id: "sec-schedule",
        type: "schedule",
        title: "Event Schedule",
        enabled: true,
        order: 1,
        content: "Key sessions and timeline for the event.",
        items: [
          { title: "Check-in & Welcome", time: "09:30 AM", description: "Badge pickup and networking" },
          { title: "Main Session", time: "10:00 AM", description: "Keynote & core program" },
        ],
      },
      {
        id: "sec-speakers",
        type: "speakers",
        title: "Speakers / Guests",
        enabled: false,
        order: 2,
        content: "Meet our featured speakers and guests.",
        items: [],
      },
      {
        id: "sec-sponsors",
        type: "sponsors",
        title: "Sponsors",
        enabled: false,
        order: 3,
        content: "Supported by our partners and sponsors.",
        items: [],
      },
      {
        id: "sec-venue",
        type: "venue",
        title: "Venue Details",
        enabled: true,
        order: 4,
        content: params.venue || "Venue details will be shared with registered participants.",
      },
      {
        id: "sec-faqs",
        type: "faqs",
        title: "FAQs",
        enabled: true,
        order: 5,
        content: "Frequently asked questions.",
        items: [
          {
            title: "Is registration free?",
            description: "Yes, all ticket categories for this event are completely free.",
          },
        ],
      },
      {
        id: "sec-contact",
        type: "contact",
        title: "Contact Information",
        enabled: true,
        order: 6,
        content: [
          params.contactEmail ? `Email: ${params.contactEmail}` : "",
          params.contactPhone ? `Phone: ${params.contactPhone}` : "",
        ]
          .filter(Boolean)
          .join(" | ") || "Reach out to the event organizers for any queries.",
      },
    ],
  };
}

export function createDefaultFormSchema(): FormField[] {
  return [
    {
      id: "field-full-name",
      label: "Full Name",
      name: "fullName",
      type: "short_text",
      required: true,
      placeholder: "Enter your full name",
      order: 0,
    },
    {
      id: "field-email",
      label: "Email Address",
      name: "email",
      type: "email",
      required: true,
      placeholder: "you@example.com",
      order: 1,
    },
    {
      id: "field-phone",
      label: "Phone Number",
      name: "phone",
      type: "phone",
      required: true,
      placeholder: "+91 9876543210",
      order: 2,
    },
  ];
}
