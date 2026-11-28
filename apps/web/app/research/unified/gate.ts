export const releaseGate={
  open:false,
  reason:"Chế độ chính thức đang khóa. Engine v4.1 còn thiếu coverage và dữ liệu xác minh độ chính xác trong game.",
} as const;

export function requireDiagnostic(diagnostic:boolean) {
  if (!diagnostic&&!releaseGate.open) throw new Error(releaseGate.reason);
}
