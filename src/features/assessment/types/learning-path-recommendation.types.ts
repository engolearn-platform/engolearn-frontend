import type { MicroSkillDefinition } from "@features/learning-path/contract";

export interface LearningPathRecommendation {
  state: "AVAILABLE" | "NO_WEAK_SKILLS" | "NO_ELIGIBLE_SKILLS" | "ALREADY_CREATED";
  message: string | null;
  existingPathId: string | null;
  level: string;
  durationWeeks: number;
  daysPerWeek: number;
  questionsPerDay: number;
  microSkillCatalog?: readonly MicroSkillDefinition[];
  microSkills: {
    name: string;
    displayName?: string | null;
    skill: string;
    correct: number;
    total: number;
    percent: number;
    band: string;
  }[];
}
