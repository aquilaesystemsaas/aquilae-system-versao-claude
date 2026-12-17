export const submissionStatuses = {
  new: "Novo",
  reviewing: "Em contato",
  valued: "Avaliado",
  accepted: "Captado",
  rejected: "Perdido",
} as const;
export type SubmissionStatus = keyof typeof submissionStatuses;
