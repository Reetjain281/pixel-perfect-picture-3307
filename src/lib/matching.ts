import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
export type Internship = Database["public"]["Tables"]["internships"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export const skillOptions = [
  "Python",
  "React",
  "JavaScript",
  "HTML/CSS",
  "SQL",
  "Excel",
  "Figma",
  "UI/UX",
  "Git",
  "Content Writing",
  "Marketing",
  "Finance",
  "Machine Learning",
  "Research",
  "Illustrator",
  "Prototyping",
];
export const interestOptions = [
  "Web Dev",
  "AI/ML",
  "Data Science",
  "Marketing",
  "Design",
  "Finance",
];
export const profileSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    college: z.string().trim().min(1).max(200),
    course: z.string().trim().min(1).max(100),
    year: z.string().min(1).max(30),
    skills: z.array(z.enum(skillOptions)).max(16),
    interests: z.array(z.enum(interestOptions)).max(6),
    work_type: z.enum(["Remote", "On-site", "Hybrid"]),
    location: z.string().trim().max(100),
    stipend_min: z.number().int().min(0).max(100000),
    stipend_max: z.number().int().min(0).max(100000),
    duration: z.number().int().min(1).max(12),
    github: z.union([z.literal(""), z.url().max(300)]),
    linkedin: z.union([z.literal(""), z.url().max(300)]),
  })
  .refine((p) => p.stipend_max >= p.stipend_min, {
    message: "Maximum stipend must be at least the minimum.",
  });
export const demoProfile = {
  name: "Student",
  skills: ["React", "JavaScript", "HTML/CSS", "Figma"],
  interests: ["Web Dev", "Design"],
  work_type: "Remote",
  location: "Bengaluru",
  stipend_min: 10000,
  stipend_max: 30000,
  duration: 3,
};
export function matchInternship(job: Internship, p: typeof demoProfile) {
  const matched = job.skills.filter((s) => p.skills.includes(s));
  const missing = job.skills.filter((s) => !p.skills.includes(s));
  const score = Math.round(
    (60 * matched.length) / Math.max(job.skills.length, 1) +
      (p.interests.includes(job.domain) ? 20 : 0) +
      (p.work_type === job.work_type ? 8 : 0) +
      (job.location === p.location || job.work_type === "Remote" ? 4 : 0) +
      (job.stipend >= p.stipend_min && job.stipend <= p.stipend_max ? 4 : 0) +
      (job.duration <= p.duration ? 4 : 0),
  );
  return {
    score,
    matched,
    missing,
    explanation: matched.length
      ? `Your ${matched.slice(0, 2).join(" and ")} skills align with this ${job.domain.toLowerCase()} role.`
      : `An opportunity to explore ${job.domain.toLowerCase()} and build new skills.`,
  };
}
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | InternMatch` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | InternMatch` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
