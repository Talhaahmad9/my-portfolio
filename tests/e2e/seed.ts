// Fills the throwaway database. tests/e2e/tsconfig.json lets "server-only" load here.
import mongoose from "mongoose";
import { AwardModel } from "@/lib/db/models/Award";
import { CertificationModel } from "@/lib/db/models/Certification";
import { EducationModel } from "@/lib/db/models/Education";
import { EventModel } from "@/lib/db/models/Event";
import { ProjectModel } from "@/lib/db/models/Project";
import { ResumeModel } from "@/lib/db/models/Resume";
import { RoleModel } from "@/lib/db/models/Role";
import { SiteSettingsModel } from "@/lib/db/models/SiteSettings";
import { SkillModel } from "@/lib/db/models/Skill";
import { UserModel } from "@/lib/db/models/User";
import { ADMIN_EMAIL, ADMIN_PASSWORD, CASE_STUDY_UPDATED_AT } from "./env";
import { assertSafeMongoUri, TEST_DB_HOST, TEST_DB_NAME } from "./safety";

// Fixed IDs, so pages built from one seed match the database of the next.
const id = (n: number) => new mongoose.Types.ObjectId(n.toString(16).padStart(24, "0"));
const published = "published" as const;

export async function seed(uri: string, marker: string): Promise<void> {
  await mongoose.connect(assertSafeMongoUri(uri));
  try {
    const { host, name } = mongoose.connection;
    if (host !== TEST_DB_HOST || name !== TEST_DB_NAME) {
      throw new Error("Refused to seed: connected to the wrong database.");
    }

    await UserModel.create({ _id: id(1), email: ADMIN_EMAIL, password: ADMIN_PASSWORD, role: "admin" });

    await SiteSettingsModel.create({
      _id: id(2),
      key: "main",
      identity: { fullName: "Talha Ahmad", headline: "Computer Science Student", location: "Karachi, Pakistan", avatarUrl: "/avatar.png" },
      hero: {
        greeting: "Hello, I'm",
        title: "Web Developer",
        subtitle: "I build web apps from the first screen to the server, and put AI features inside them.",
        ctaPrimaryText: "Email me",
        ctaPrimaryHref: "mailto:talha@talhaahmad.me",
        ctaSecondaryText: "View my work",
        ctaSecondaryHref: "#projects",
      },
      about: { bioParagraphs: ["I am studying BS Computer Science at *IoBM*."], corePillars: ["Web apps"] },
      contact: { email: "talha@talhaahmad.me", availabilityStatus: "Open to projects", preferredMethod: "Email" },
      socials: [{ platform: "GitHub", url: "https://github.com/Talhaahmad9" }],
      footer: { copyrightText: "Talha Ahmad" },
    });

    await SkillModel.create([
      { _id: id(3), name: "Python", slug: "python", category: "backend", publicationStatus: published },
      { _id: id(13), displayOrder: 1, name: "TypeScript", slug: "typescript", category: "backend", publicationStatus: published },
      { _id: id(14), displayOrder: 2, name: "Next.js", slug: "nextjs", category: "backend", publicationStatus: published },
      { _id: id(15), displayOrder: 3, name: "Socket.IO", slug: "socketio", category: "backend", publicationStatus: published },
      // No project uses it: /cv lists it, the home page does not.
      { _id: id(23), displayOrder: 4, name: "Rust", slug: "rust", category: "backend", publicationStatus: published },
      // Draft, so it shows only in the admin panel of the server using this database.
      { _id: id(4), name: marker, slug: marker, category: "backend", publicationStatus: "draft" },
    ]);

    await ProjectModel.create([
      {
        _id: id(5),
        title: "Market Mayhem",
        slug: "market-mayhem",
        shortDescription: "A stock trading game for one six-day event in April 2026.",
        caseStudy: {
          lead: "A stock market that only existed for six days.",
          steps: [
            { title: "Sign up", text: "A team makes one account." },
            { title: "Trade", text: "Prices move with every order." },
          ],
          sections: [
            { heading: "The problem", text: "Over 12 teams and 60 to 70 players had to see one price." },
            { heading: "What happened", text: "It ran for one six-day event." },
          ],
          facts: [{ label: "Role", value: "Built it" }],
        },
        githubUrl: "https://github.com/Talhaahmad9",
        loopKey: "market-mayhem",
        skillIds: [id(3), id(13), id(14), id(15)],
        demoUrl: "https://example.com/market",
        publicationStatus: published,
      },
      {
        _id: id(6),
        title: "LLM Project Generator",
        slug: "llm-project-generator",
        shortDescription: "A Python package on PyPI that sets up a tested chatbot project with one command.",
        skillIds: [id(3)],
        loopKey: "llm-project-generator",
        images: ["/logo.png"],
        demoUrl: "https://pypi.org/project/llm-project-generator/",
        displayOrder: 1,
        publicationStatus: published,
      },
      {
        _id: id(16),
        title: "Vestra",
        slug: "vestra",
        shortDescription: "An online store that booked its own courier.",
        loopKey: "vestra",
        skillIds: [id(13), id(14)],
        githubUrl: "https://github.com/Talhaahmad9",
        displayOrder: 2,
        publicationStatus: published,
      },
      { _id: id(17), title: "Simulation Engine", slug: "simulation-engine", shortDescription: "AI characters in one story.", loopKey: "simulation-engine", displayOrder: 3, publicationStatus: published },
      { _id: id(18), title: "NextForge", slug: "nextforge", shortDescription: "A starter for Next.js apps.", loopKey: "nextforge", displayOrder: 4, publicationStatus: published },
      { _id: id(19), title: "Stow", slug: "stow", shortDescription: "Save now, sort later.", loopKey: "stow", displayOrder: 5, publicationStatus: published },
      // No loop picked: it shows its picture.
      { _id: id(20), title: "Picture Only", slug: "picture-only", shortDescription: "A project with a picture.", images: ["/logo.png"], displayOrder: 6, publicationStatus: published },
      // Drafts for the admin tests. They have a picture already, so saving uploads nothing.
      {
        _id: id(11),
        title: "E2E Untouched",
        slug: "e2e-untouched",
        images: ["/logo.png"],
        isFeatured: true,
        displayOrder: 7,
        demoUrl: "https://example.com/live",
        badge: "Winner",
        technicalDecisions: [{ title: "T", context: "C", decision: "D", consequences: ["Slower, but simpler"] }],
        metrics: [{ label: "Teams", value: "12", change: "+2" }],
        seo: { metaTitle: "Meta title", metaDescription: "Meta description", keywords: ["one", "two"] },
        publicationStatus: "draft",
      },
      { _id: id(12), title: "E2E Case Study", slug: "e2e-case-study", images: ["/logo.png"], publicationStatus: "draft" },
    ]);

    await ProjectModel.updateOne({ _id: id(5) }, { updatedAt: new Date(CASE_STUDY_UPDATED_AT) }, { timestamps: false });

    await RoleModel.create({
      _id: id(7),
      roleTitle: "Director, Modules and Operations",
      organization: "TechNova",
      category: "leadership",
      startDate: new Date("2026-03-01"),
      startDatePrecision: "month",
      endDate: new Date("2026-08-01"),
      endDatePrecision: "month",
      summary: "Director, Modules and Operations.",
      publicationStatus: published,
    });

    // An earlier year, so the timeline offers two.
    await RoleModel.create({
      _id: id(21),
      roleTitle: "Volunteer, Web Team",
      organization: "IEEE Computer Society",
      category: "community",
      startDate: new Date("2025-02-01"),
      startDatePrecision: "month",
      endDate: new Date("2025-05-01"),
      endDatePrecision: "month",
      summary: "Looked after the society's web pages.",
      publicationStatus: published,
    });

    // No award points at it, so it is on the timeline.
    await EventModel.create({
      _id: id(22),
      title: "Build Night",
      eventType: "community",
      organizer: "IoBM",
      startDate: new Date("2026-04-10"),
      startDatePrecision: "day",
      publicationStatus: published,
    });

    await EducationModel.create({
      _id: id(8),
      institution: "IoBM",
      degree: "BS Computer Science",
      endDate: new Date("2027-01-01"),
      endDatePrecision: "year",
      isCurrent: true,
      publicationStatus: published,
    });

    await AwardModel.create({
      _id: id(9),
      title: "Guilty By Data, DevDay 2026",
      issuer: "FAST-NUCES Karachi",
      placement: "1st place",
      score: "836 of 1,000",
      scoreValue: 836,
      scoreMax: 1000,
      date: new Date("2026-04-01"),
      publicationStatus: published,
    });

    // Older, so the one above stays first in the admin list.
    await AwardModel.create({
      _id: id(24),
      title: "Hackfest x Datathon",
      issuer: "IBA Karachi",
      placement: "1st place",
      scoreValue: 88,
      scoreMax: 100,
      summary: "The GenAI module.",
      date: new Date("2026-02-01"),
      publicationStatus: published,
    });

    await CertificationModel.create({
      _id: id(10),
      name: "React",
      issuer: "Udemy",
      publicId: "e2e-react",
      mediaUrl: "/logo.png",
      publicationStatus: published,
    });

    // A PDF with a long name, for the certificate page and narrow screens. No file is behind it.
    await CertificationModel.create({
      _id: id(26),
      name: "Complete Web Development Bootcamp with HTML, CSS, JavaScript, Node.js and Internationalisationandaccessibility (2026 Edition)",
      shortName: "Web Bootcamp",
      issuer: "Udemy",
      publicId: "e2e-pdf",
      mediaUrl: "/e2e-certificate.pdf",
      credentialUrl: "https://www.udemy.com/certificate/e2e",
      displayOrder: 2,
      publicationStatus: published,
    });

    // /cv shows its download button only when there is an active resume.
    await ResumeModel.create({ _id: id(27), label: "E2E Resume", fileUrl: "/e2e-resume.pdf", isActive: true });

    // A draft for the admin test, so editing it leaves the home page alone.
    await CertificationModel.create({
      _id: id(25),
      name: "E2E Draft Course",
      issuer: "Udemy",
      displayOrder: 1,
      publicationStatus: "draft",
    });
  } finally {
    await mongoose.disconnect();
  }
}
