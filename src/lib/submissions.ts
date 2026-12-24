import type { Tone } from "@/components/tag";

export const submissionStatuses = {
  new: "Novo",
  reviewing: "Em contato",
  valued: "Avaliado",
  accepted: "Captado",
  rejected: "Perdido",
} as const;
export type SubmissionStatus = keyof typeof submissionStatuses;
export const submissionTones: Record<SubmissionStatus, Tone> = { new: "gold", reviewing: "violet", valued: "amber", accepted: "green", rejected: "gray" };
