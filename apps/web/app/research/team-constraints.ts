import type { Profile } from "../data";

export const blockedPairs = [["source-25-01", "source-25-05"]];

export function teamProblem(team: Profile[]) {
  const ids = new Set(team.map(p => p.id));
  if (team.length > 3) return "Mỗi đội tối đa ba Pokémon.";
  if (team.length !== ids.size) return "Một dạng chỉ xuất hiện một lần mỗi đội.";
  if (team.some(p => p.archiveOnly)) return "Phân đội hiện hành chỉ dùng Arceus Sáng Thế CH Dynamax.";
  if (blockedPairs.some(pair => pair.every(id => ids.has(id)))) return "Ceruledge và Armarouge không thể chung đội.";
  return null;
}
