import { count, eq } from "drizzle-orm";
import { db } from "./index";
import {
  siteSettings,
  hero,
  navItems,
  sections,
  socialLinks,
  services,
  categories,
  projects,
  projectMedia,
  projectMetrics,
  skills,
  processSteps,
  education,
  certifications,
  faqs,
} from "./schema";

async function seed() {
  console.log("Seeding database with clearly labelled demo / Practice & Concept data...");

  /* 1. Singleton: site_settings */
  await db
    .insert(siteSettings)
    .values({
      id: 1,
      siteName: "Jakaria Tanim",
      logoText: "Jakaria Tanim",
      logoUrl: "",
      headline: "Video Editor, Graphic Designer & Meta Marketer",
      bio: "I am a freelance creative specializing in Video Editing, backed by Graphic Design and Meta Marketing. I produce high-retention Reels/Shorts, YouTube edits, scroll-stopping ad creatives, and structured Meta ad campaigns built for mobile audiences. I am currently open for freelance projects and creative collaborations.",
      publicEmail: "hello@example.com",
      whatsappNumber: "",
      whatsappEnabled: false,
      location: "Remote / Worldwide",
      cvUrl: "",
      headerCtaLabel: "Hire Me",
      headerCtaHref: "#contact",
      headerCtaVisible: true,
      seoTitle: "Jakaria Tanim — Video Editor, Graphic Designer & Meta Marketer",
      seoDescription:
        "Freelance portfolio showcasing Video Editing (lead), Graphic Design, and Meta Marketing case studies.",
      ogImageUrl: "",
      footerText: "Freelance creative portfolio",
      defaultTheme: "dark",
    })
    .onConflictDoNothing();

  /* 2. Singleton: hero */
  await db
    .insert(hero)
    .values({
      id: 1,
      badgeText: "Available for freelance work",
      badgeVisible: true,
      headline: "Video editing, graphic design and Meta ads for modern brands",
      subheadline:
        "I edit retention-focused Reels and YouTube videos, design mobile-first graphics, and structure Meta ad campaigns that stay measurable",
      avatarUrl: "/demo-hero.jpg",
      avatarVisible: true,
      showreelYoutubeUrl: "",
      showreelTitle: "Hero Studio Photo",
      showreelDuration: '{"x":50,"y":50,"scale":1,"height":360}',
      showreelVisible: true,
      primaryCtaLabel: "View Selected Work",
      primaryCtaHref: "#work",
      primaryCtaVisible: true,
      secondaryCtaLabel: "Start a Project",
      secondaryCtaHref: "#contact",
      secondaryCtaVisible: true,
      cvButtonLabel: "Download CV",
      cvButtonVisible: true,
    })
    .onConflictDoNothing();

  /* 3. Sections (default PLAN §3 order) */
  const defaultSections = [
    { key: "client_logos", heading: "Brands & Collaborations", subheading: "", sortOrder: 1, isVisible: true },
    { key: "services", heading: "Services", subheading: "Video Editing is my lead service, supported by Graphic Design and Meta Marketing.", sortOrder: 2, isVisible: true },
    { key: "work", heading: "Selected Work", subheading: "Filter by discipline or search case studies. Sample work is marked Concept", sortOrder: 3, isVisible: true },
    { key: "process", heading: "How I Work", subheading: "A clear, four-step workflow from brief to final delivery.", sortOrder: 4, isVisible: true },
    { key: "testimonials", heading: "Client Feedback", subheading: "", sortOrder: 5, isVisible: true },
    { key: "about", heading: "About & Tools", subheading: "Background, tools, and credentials", sortOrder: 6, isVisible: true },
    { key: "faq", heading: "FAQ", subheading: "Common questions before starting a project.", sortOrder: 7, isVisible: true },
    { key: "contact", heading: "Start a project", subheading: "Share your scope, timeline, or a quick question. I reply by email", sortOrder: 8, isVisible: true },
  ];
  for (const s of defaultSections) {
    await db.insert(sections).values(s).onConflictDoNothing();
  }

  /* 4. Nav items (seed only if empty) */
  const [{ value: navCount }] = await db.select({ value: count() }).from(navItems);
  if (navCount === 0) {
    await db.insert(navItems).values([
      { label: "Services", href: "#services", sortOrder: 1, isVisible: true },
      { label: "Work", href: "#work", sortOrder: 2, isVisible: true },
      { label: "Process", href: "#process", sortOrder: 3, isVisible: true },
      { label: "About", href: "#about", sortOrder: 4, isVisible: true },
      { label: "FAQ", href: "#faq", sortOrder: 5, isVisible: true },
    ]);
  }

  /* 5. Social links (fictional placeholder URLs) */
  const [{ value: socialCount }] = await db.select({ value: count() }).from(socialLinks);
  if (socialCount === 0) {
    await db.insert(socialLinks).values([
      { platform: "linkedin", label: "LinkedIn", url: "https://linkedin.com/in/example-profile", sortOrder: 1, isVisible: true },
      { platform: "youtube", label: "YouTube", url: "https://youtube.com/@example-channel", sortOrder: 2, isVisible: true },
      { platform: "facebook", label: "Facebook Page", url: "https://facebook.com/example-page", sortOrder: 3, isVisible: true },
      { platform: "github", label: "GitHub", url: "https://github.com/example-user", sortOrder: 4, isVisible: true },
    ]);
  }

  /* 6. Services */
  const serviceSeeds = [
    {
      slug: "video-editing",
      title: "Video Editing",
      shortDescription: "Short-form Reels/Shorts (9:16), YouTube long-form (16:9), pacing, captions, color, and sound design.",
      description: "Retention-focused editing for creators, educators, and brands across vertical and widescreen formats.",
      isLead: true,
      isHighlighted: true,
      sortOrder: 1,
      isVisible: true,
    },
    {
      slug: "graphic-design",
      title: "Graphic Design",
      shortDescription: "Thumbnails, Meta ad creatives, carousels, and social brand kits built for mobile clarity.",
      description: "High-contrast visual design tailored for YouTube CTR, social storytelling, and paid ad testing.",
      isLead: false,
      isHighlighted: true,
      sortOrder: 2,
      isVisible: true,
    },
    {
      slug: "meta-marketing",
      title: "Meta Marketing",
      shortDescription: "Campaign structure, Business Suite workflows, Pixel/Events setup, and creative A/B testing.",
      description: "Structured Meta Ads planning and tracking focused on clear testing rather than boosted-post guesswork.",
      isLead: false,
      isHighlighted: true,
      sortOrder: 3,
      isVisible: true,
    },
    {
      slug: "web-development",
      title: "Web Development",
      shortDescription: "Hidden by default — toggle visible from /admin when ready.",
      description: "Optional service kept hidden by default per project plan.",
      isLead: false,
      isHighlighted: false,
      sortOrder: 4,
      isVisible: false,
    },
  ];
  for (const svc of serviceSeeds) {
    await db.insert(services).values(svc).onConflictDoNothing();
  }

  const allServices = await db.select().from(services);
  const serviceIdBySlug = new Map(allServices.map((s) => [s.slug, s.id]));

  /* 7. Categories */
  const categorySeeds = [
    { slug: "video-editing", name: "Video Editing", serviceId: serviceIdBySlug.get("video-editing") ?? null, sortOrder: 1, isVisible: true },
    { slug: "graphic-design", name: "Graphic Design", serviceId: serviceIdBySlug.get("graphic-design") ?? null, sortOrder: 2, isVisible: true },
    { slug: "meta-marketing", name: "Meta Marketing", serviceId: serviceIdBySlug.get("meta-marketing") ?? null, sortOrder: 3, isVisible: true },
    { slug: "web-development", name: "Web Development", serviceId: serviceIdBySlug.get("web-development") ?? null, sortOrder: 4, isVisible: false },
  ];
  for (const cat of categorySeeds) {
    await db.insert(categories).values(cat).onConflictDoNothing();
  }

  const allCategories = await db.select().from(categories);
  const categoryIdBySlug = new Map(allCategories.map((c) => [c.slug, c.id]));

  /* 8. Skills / Tools */
  const [{ value: skillCount }] = await db.select({ value: count() }).from(skills);
  if (skillCount === 0) {
    await db.insert(skills).values([
      { name: "Premiere Pro", serviceId: serviceIdBySlug.get("video-editing") ?? null, groupLabel: "Video Editing", sortOrder: 1, isVisible: true },
      { name: "After Effects", serviceId: serviceIdBySlug.get("video-editing") ?? null, groupLabel: "Video Editing", sortOrder: 2, isVisible: true },
      { name: "CapCut", serviceId: serviceIdBySlug.get("video-editing") ?? null, groupLabel: "Video Editing", sortOrder: 3, isVisible: true },
      { name: "DaVinci Resolve", serviceId: serviceIdBySlug.get("video-editing") ?? null, groupLabel: "Video Editing", sortOrder: 4, isVisible: true },
      { name: "Photoshop", serviceId: serviceIdBySlug.get("graphic-design") ?? null, groupLabel: "Graphic Design", sortOrder: 5, isVisible: true },
      { name: "Illustrator", serviceId: serviceIdBySlug.get("graphic-design") ?? null, groupLabel: "Graphic Design", sortOrder: 6, isVisible: true },
      { name: "Canva", serviceId: serviceIdBySlug.get("graphic-design") ?? null, groupLabel: "Graphic Design", sortOrder: 7, isVisible: true },
      { name: "Meta Ads Manager", serviceId: serviceIdBySlug.get("meta-marketing") ?? null, groupLabel: "Meta Marketing", sortOrder: 8, isVisible: true },
      { name: "Business Suite", serviceId: serviceIdBySlug.get("meta-marketing") ?? null, groupLabel: "Meta Marketing", sortOrder: 9, isVisible: true },
      { name: "Pixel / Events", serviceId: serviceIdBySlug.get("meta-marketing") ?? null, groupLabel: "Meta Marketing", sortOrder: 10, isVisible: true },
    ]);
  }

  /* 9. Projects (9 demo projects — 3 per category, all Practice / Concept) */
  const projectSeeds = [
    // Video Editing (3)
    {
      slug: "retention-first-tech-short",
      title: "Retention-First Tech Short (9:16)",
      summary: "Fast-paced vertical cut with visual hooks, synced captions, and SFX rhythm.",
      serviceSlug: "video-editing",
      categorySlug: "video-editing",
      format: "9:16",
      youtubeUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      coverUrl: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80",
      duration: "00:48",
      toolsUsed: "Premiere Pro, After Effects",
      isFeatured: true,
      problem: "Slow openings cause short-form viewers to swipe away in the first 3 seconds.",
      solution: "Built a tight visual hook, J/L-cuts, synced kinetic captions, and clean SFX pacing.",
      result: "Concept showcase structured for YouTube Shorts and Reels embeds.",
      sortOrder: 1,
    },
    {
      slug: "documentary-style-youtube-edit",
      title: "Documentary-Style YouTube Edit (16:9)",
      summary: "Long-form talking-head edit transformed with B-roll layers and color grading.",
      serviceSlug: "video-editing",
      categorySlug: "video-editing",
      format: "16:9",
      youtubeUrl: "https://www.youtube.com/watch?v=YE7VzlLtp-4",
      coverUrl: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80",
      duration: "09:30",
      toolsUsed: "DaVinci Resolve, Premiere Pro",
      isFeatured: true,
      problem: "Unstructured long talking-head footage feels flat and loses watch time.",
      solution: "Added narrative chaptering, subtle motion callouts, B-roll layering, and balanced color grading.",
      result: "Concept case study demonstrating clean long-form storytelling structure.",
      sortOrder: 2,
    },
    {
      slug: "product-launch-promo-cut",
      title: "Product Launch Promo Cut (45s)",
      summary: "Crisp social launch video formatted for paid ad creative testing.",
      serviceSlug: "video-editing",
      categorySlug: "video-editing",
      format: "16:9",
      youtubeUrl: "https://www.youtube.com/watch?v=LXb3EKWsInQ",
      coverUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80",
      duration: "00:45",
      toolsUsed: "CapCut, After Effects",
      isFeatured: false,
      problem: "Feature-heavy product lists rarely hold attention in social feeds.",
      solution: "Cut a benefit-first 45-second sequence with clear visual hierarchy and a single CTA.",
      result: "Concept ad edit ready to pair with Meta Ads creative testing.",
      sortOrder: 3,
    },
    // Graphic Design (3)
    {
      slug: "high-ctr-youtube-thumbnail-pack",
      title: "High-CTR YouTube Thumbnail Pack",
      summary: "Mobile-first thumbnail system built with bold contrast and 3-word hooks.",
      serviceSlug: "graphic-design",
      categorySlug: "graphic-design",
      format: "gallery",
      duration: "",
      coverUrl: "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=1200&q=80",
      toolsUsed: "Photoshop",
      isFeatured: true,
      problem: "Cluttered thumbnails become unreadable on small mobile screens.",
      solution: "Created clean focal separation, sharp typography, and high-contrast color framing.",
      result: "Concept gallery showcasing before/after-ready thumbnail composition.",
      sortOrder: 4,
    },
    {
      slug: "social-carousel-ad-creative-set",
      title: "Social Carousel & Ad Creative Set",
      summary: "Modular 6-slide carousel and static ad templates designed for clarity.",
      serviceSlug: "graphic-design",
      categorySlug: "graphic-design",
      format: "gallery",
      duration: "",
      coverUrl: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1200&q=80",
      toolsUsed: "Illustrator, Canva",
      isFeatured: false,
      problem: "Generic social graphics blend into crowded feeds without stopping the scroll.",
      solution: "Built a repeatable typography grid, bold accent cues, and concise slide copy.",
      result: "Concept ad pack designed for rapid iteration in Meta campaigns.",
      sortOrder: 5,
    },
    {
      slug: "creator-brand-identity-mini-kit",
      title: "Creator Brand Identity Mini-Kit",
      summary: "Unified banner, profile frame, lower-third templates, and palette system.",
      serviceSlug: "graphic-design",
      categorySlug: "graphic-design",
      format: "gallery",
      duration: "",
      coverUrl: "https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=1200&q=80",
      toolsUsed: "Illustrator, Photoshop",
      isFeatured: false,
      problem: "Inconsistent visuals across YouTube and Facebook weaken channel recognition.",
      solution: "Designed a cohesive starter brand kit with reusable social and video assets.",
      result: "Concept visual system ready to customize for any creator channel.",
      sortOrder: 6,
    },
    // Meta Marketing (3)
    {
      slug: "full-funnel-local-lead-campaign",
      title: "Full-Funnel Local Lead Campaign Plan",
      summary: "Structured TOFU/MOFU/BOFU blueprint built to replace boosted posts.",
      serviceSlug: "meta-marketing",
      categorySlug: "meta-marketing",
      format: "campaign",
      duration: "",
      coverUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
      toolsUsed: "Meta Ads Manager, Business Suite",
      isFeatured: true,
      problem: "Boosting posts without funnel structure wastes budget and blurs attribution.",
      solution: "Mapped a 3-stage campaign architecture with distinct creative angles per funnel step.",
      result: "Concept framework documenting test duration and structure (no fake live ROAS claimed).",
      sortOrder: 7,
    },
    {
      slug: "pixel-events-tracking-audit",
      title: "Pixel & Events Tracking Audit Blueprint",
      summary: "Conversion tracking checklist covering ViewContent, Lead, and Purchase.",
      serviceSlug: "meta-marketing",
      categorySlug: "meta-marketing",
      format: "campaign",
      duration: "",
      coverUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
      toolsUsed: "Pixel / Events, Business Suite",
      isFeatured: false,
      problem: "Missing or duplicated events leave ad delivery optimizing blindly.",
      solution: "Built a clean event-mapping and verification checklist for Meta Pixel/Events.",
      result: "Concept onboarding asset ready for real client audits.",
      sortOrder: 8,
    },
    {
      slug: "creative-ab-testing-sprint",
      title: "Creative A/B Testing Sprint",
      summary: "14-day testing matrix rotating 3 video hooks and 3 static thumbnails.",
      serviceSlug: "meta-marketing",
      categorySlug: "meta-marketing",
      format: "campaign",
      duration: "",
      coverUrl: "https://images.unsplash.com/photo-1533750349088-cd871a92f312?auto=format&fit=crop&w=1200&q=80",
      toolsUsed: "Meta Ads Manager",
      isFeatured: false,
      problem: "Creative fatigue quickly raises cost per result on small budgets.",
      solution: "Structured a disciplined 14-day matrix to isolate hook, copy, and visual variables.",
      result: "Concept reporting framework clearly labelled as practice work.",
      sortOrder: 9,
    },
  ];

  for (const p of projectSeeds) {
    const existing = await db.select({ id: projects.id }).from(projects).where(eq(projects.slug, p.slug));
    if (existing.length > 0) continue;

    const categoryId = categoryIdBySlug.get(p.categorySlug);
    if (!categoryId) continue;

    const [inserted] = await db
      .insert(projects)
      .values({
        slug: p.slug,
        title: p.title,
        summary: p.summary,
        serviceId: serviceIdBySlug.get(p.serviceSlug) ?? null,
        categoryId,
        status: "published",
        isFeatured: p.isFeatured,
        isPractice: true,
        practiceLabel: "Practice / Concept",
        clientName: "Practice Concept",
        role: p.serviceSlug === "video-editing" ? "Video Editor" : p.serviceSlug === "graphic-design" ? "Graphic Designer" : "Meta Marketer",
        toolsUsed: p.toolsUsed,
        format: p.format,
        duration: p.duration,
        campaignDuration: p.format === "campaign" ? "14 days (concept)" : "",
        problem: p.problem,
        solution: p.solution,
        result: p.result,
        coverUrl: p.coverUrl ?? "",
        coverAlt: `${p.title} placeholder cover`,
        youtubeUrl: (p as { youtubeUrl?: string }).youtubeUrl ?? "",
        beforeImageUrl: "",
        afterImageUrl: "",
        externalUrl: "",
        sortOrder: p.sortOrder,
        isVisible: true,
      })
      .returning({ id: projects.id });

    if (inserted && p.format === "campaign") {
      await db.insert(projectMetrics).values([
        { projectId: inserted.id, label: "Structure", value: "3 Stages", note: "Concept blueprint", sortOrder: 1 },
        { projectId: inserted.id, label: "Test Window", value: "14 Days", note: "Sample plan", sortOrder: 2 },
      ]);
    }

    if (inserted && p.format === "gallery") {
      await db.insert(projectMedia).values([
        { projectId: inserted.id, type: "image", url: "", alt: `${p.title} sample frame`, caption: "Replace with Cloudinary upload in /admin", aspectRatio: "16:9", sortOrder: 1 },
      ]);
    }
  }

  /* 10. Process Steps (How I Work) */
  const [{ value: processCount }] = await db.select({ value: count() }).from(processSteps);
  if (processCount === 0) {
    await db.insert(processSteps).values([
      { stepNumber: "01", title: "Discovery & Brief", description: "Clarify goals, target audience, references, format, and deadlines.", sortOrder: 1, isVisible: true },
      { stepNumber: "02", title: "Edit / Design / Setup", description: "Produce the first cut, visual concept, or Meta campaign structure.", sortOrder: 2, isVisible: true },
      { stepNumber: "03", title: "Review & Revisions", description: "Refine pacing, typography, or targeting based on clear feedback.", sortOrder: 3, isVisible: true },
      { stepNumber: "04", title: "Final Delivery", description: "Deliver clean, platform-ready exports and handoff notes.", sortOrder: 4, isVisible: true },
    ]);
  }

  /* 11. Education & Certifications (clearly marked Demo) */
  const [{ value: eduCount }] = await db.select({ value: count() }).from(education);
  if (eduCount === 0) {
    await db.insert(education).values([
      {
        degree: "Bachelor's Degree in [Your Field] (Demo)",
        institution: "[University Name] — edit in /admin",
        period: "Year – Year",
        note: "Demo placeholder entry. Update with your real education in /admin.",
        sortOrder: 1,
        isVisible: true,
      },
    ]);
  }

  const [{ value: certCount }] = await db.select({ value: count() }).from(certifications);
  if (certCount === 0) {
    await db.insert(certifications).values([
      {
        title: "Video Editing & Post-Production Fundamentals (Demo)",
        issuer: "[Platform / Institute] — edit in /admin",
        issueYear: "2025",
        credentialUrl: "",
        sortOrder: 1,
        isVisible: true,
      },
      {
        title: "Meta Social Media Marketing Foundations (Demo)",
        issuer: "[Platform / Institute] — edit in /admin",
        issueYear: "2025",
        credentialUrl: "",
        sortOrder: 2,
        isVisible: true,
      },
    ]);
  }

  /* 12. FAQs */
  const [{ value: faqCount }] = await db.select({ value: count() }).from(faqs);
  if (faqCount === 0) {
    await db.insert(faqs).values([
      {
        question: "What is your main service?",
        answer: "Video Editing (short-form Reels/Shorts and long-form YouTube edits) is my lead service, supported by Graphic Design and Meta Marketing.",
        sortOrder: 1,
        isVisible: true,
      },
      {
        question: "Can I update everything on this portfolio without coding?",
        answer: "Yes. Services, projects, media, bio, links, visibility toggles, and section order are all managed from /admin.",
        sortOrder: 2,
        isVisible: true,
      },
      {
        question: "Are the sample projects real client work?",
        answer: "No. Items marked Practice / Concept are demo showcases created to demonstrate workflow, layout, and case-study structure.",
        sortOrder: 3,
        isVisible: true,
      },
    ]);
  }

  /* Client Logos & Testimonials intentionally left EMPTY (no fake clients/reviews). */
  /* admin_users intentionally left EMPTY (no default password; created via CLI in Phase 3). */

  console.log("Seed completed successfully.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
