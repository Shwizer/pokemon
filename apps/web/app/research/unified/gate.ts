export const releaseGate={
  open:false,
  reason:"Engine v4.0 chưa đạt tiêu chí coverage và nghiệm thu độ chính xác game.",
} as const;

export function requireDiagnostic(diagnostic:boolean) {
  if (!diagnostic&&!releaseGate.open) throw new Error(releaseGate.reason);
}
