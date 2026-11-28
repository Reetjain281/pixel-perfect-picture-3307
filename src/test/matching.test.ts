import { describe, it, expect } from "vitest";
import { demoProfile, matchInternship, profileSchema, type Internship } from "@/lib/matching";
const job: Internship = {
  id: "test",
  company: "Demo",
  title: "Frontend Intern",
  domain: "Web Dev",
  location: "Remote",
  work_type: "Remote",
  stipend: 18000,
  duration: 3,
  skills: ["React", "JavaScript", "HTML/CSS"],
  description: "Test",
  deadline: "2027-01-15",
  created_at: "2026-11-25",
  is_published: true,
};
describe("Internship matching", () => {
  it("scores full alignment at 100 within the requested 0–100 range", () => {
    expect(matchInternship(job, demoProfile).score).toBe(100);
    expect(
      matchInternship(job, {
        ...demoProfile,
        skills: [],
        interests: [],
        work_type: "On-site",
        location: "Mumbai",
        stipend_min: 30000,
        stipend_max: 40000,
        duration: 1,
      }).score,
    ).toBe(4);
  });
  it("separates skills a student has from missing skills", () => {
    const result = matchInternship(job, { ...demoProfile, skills: ["React"] });
    expect(result.matched).toEqual(["React"]);
    expect(result.missing).toEqual(["JavaScript", "HTML/CSS"]);
  });
  it("rejects stipend ranges with the maximum below the minimum", () => {
    const profile = {
      ...demoProfile,
      college: "College",
      course: "B.Tech",
      year: "2nd year",
      github: "",
      linkedin: "",
      stipend_min: 25000,
      stipend_max: 10000,
    };
    expect(profileSchema.safeParse(profile).success).toBe(false);
  });
});
