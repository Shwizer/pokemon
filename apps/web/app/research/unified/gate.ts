export const releaseGate={
  open:false,
  reason:"Engine v3.6 chưa đạt tiêu chí coverage và nghiệm thu. Chỉ mở mô phỏng 3v3 diagnostic.",
} as const;

export function requireDiagnostic(diagnostic:boolean) {
  if (!diagnostic&&!releaseGate.open) throw new Error(releaseGate.reason);
}
