// Presentation only: keep source evidence, IDs, combat values and replay data unchanged.
export function displayPokemonName(value: string | null | undefined): string {
  return (value ?? "").replace(/^(?:overlord|overload)\s+/iu, "")
    .replace(/^bậc th[ầà]y ảo ảnh$/iu, "Bậc Thầy Ảo Ảnh");
}

export function displayCombatText(value: string | null | undefined): string {
  return (value ?? "")
    .replace(/linh hồn\s+h[ộỗ]\s+v[ệề]/giu, "Hồn Hộ Vệ")
    .replace(/hồn\s+hộ\s+v[ệề]/giu, "Hồn Hộ Vệ")
    .replace(/linh hồn\s+h[ộỗ]\s+thuẫn/giu, "Hộ Thuẫn")
    .replace(/(?:khiên|hộ thuẫn)\s+(?:bằng\s+)?máu/giu, "Hộ Thuẫn")
    // Keep proper names such as Zacian's counterpart and the named artifact.
    .replace(/Vua\s+Khiên|Khiên\s+Mục|h[ộỗ]\s+thuẫn|khiên/giu, match =>
      /^(?:Vua\s+Khiên|Khiên\s+Mục)$/iu.test(match) ? match : "Hộ Thuẫn");
}
