# Sensitivity Analysis v4.0

Đã chạy **198,720 trận nghiên cứu** trên 23 profile v4, 8,640 trận mỗi profile. Thiết kế ghép cặp giữ 15 cặp đội, 3 × 3 AI có thứ tự, hai chiều và 32 seed 0–31. Mỗi dòng so với reference-v40. Legacy v3.6 tái lập riêng vì chuỗi RNG khác. Đội, nhánh mặc định và mức đầu tư giữ cố định.

Các quyết định có cùng seed, người dùng chiêu, lượt cá nhân, kỹ năng, đích và thành phần có chung RNG theo ngữ cảnh. AI, chọn dấu, bạo, Né, Tê, proc và hòa Speed dùng ngữ cảnh/luồng riêng. Kết quả ghép có thể đổi theo nhân quả khi một profile đổi lịch hay chiêu được chọn.

| Profile | Cặp đổi kết quả | Tỷ lệ | Khoảng mẫu 95% | Δ lượt/trận | Δ first wipe (điểm %) | Δ HP đòn/trận |
|---|---:|---:|---:|---:|---:|---:|
| galar-copy-smashing | 545 | 6.31% | 5.61% – 7.01% | -0.702 | +0.00 | -19.54 |
| g10-source | 505 | 5.84% | 5.08% – 6.61% | -0.874 | +4.41 | +4.47 |
| coefficient-060 | 457 | 5.29% | 4.60% – 5.97% | -0.597 | +4.41 | +1.82 |
| defense-200 | 338 | 3.91% | 3.32% – 4.51% | -0.596 | +1.94 | -5.42 |
| overclock-relative | 140 | 1.62% | 1.22% – 2.02% | +0.259 | -0.35 | +3.99 |
| royale-high | 137 | 1.59% | 1.07% – 2.10% | -0.126 | +0.00 | -5.97 |
| resonant-additive-penalty | 123 | 1.42% | 1.12% – 1.73% | -0.171 | +0.28 | -0.10 |
| royale-low | 120 | 1.39% | 0.95% – 1.83% | +0.108 | +0.00 | +6.54 |
| resist-multiply | 71 | 0.82% | 0.56% – 1.08% | -0.023 | +0.10 | +0.23 |
| resonant-multiply-penalty | 65 | 0.75% | 0.52% – 0.99% | -0.101 | +0.28 | +0.72 |
| kora-def-high | 40 | 0.46% | 0.30% – 0.62% | +0.005 | +0.00 | +0.87 |
| zam-defense-high | 37 | 0.43% | 0.27% – 0.59% | -0.047 | +0.00 | +0.57 |
| mark-after-cast | 28 | 0.32% | 0.17% – 0.48% | +0.034 | -0.87 | +0.45 |
| component-floor | 25 | 0.29% | 0.14% – 0.43% | +0.003 | +0.00 | +0.45 |
| kora-def-low | 10 | 0.12% | 0.03% – 0.20% | +0.021 | +0.00 | +0.48 |
| zam-defense-low | 9 | 0.10% | 0.02% – 0.19% | -0.025 | +0.00 | -11.89 |
| target-chain-retain | 1 | 0.01% | 0.00% – 0.03% | -0.000 | +0.00 | +0.02 |
| flash-incoming | 1 | 0.01% | 0.00% – 0.03% | -0.005 | +0.00 | -0.10 |
| cosmic-one-turn | 0 | 0.00% | 0.00% – 10.89% | +0.000 | +0.00 | -0.01 |
| bind-expiry-separate | 0 | 0.00% | 0.00% – 10.89% | +0.000 | +0.00 | -0.00 |
| necro-after-cast | 0 | 0.00% | 0.00% – 10.89% | -0.005 | +0.00 | -0.03 |
| hp-component-no-defense | 0 | 0.00% | 0.00% – 10.89% | +0.000 | +0.00 | +0.00 |

## Thay đổi mạnh nhất trong các giả thuyết đã chạy

| Profile | Đội có Δ thắng lớn nhất | Matchup có Δ thắng lớn nhất | Chênh sống sót cá thể lớn nhất | Chênh dùng skill lớn nhất trên 100 trận |
|---|---|---|---|---|
| galar-copy-smashing | Galar +14.03 đ.% | paldea/galar -46.35 đ.% | Zacian Vua Kiếm +20.80 đ.% | Sacred Sword +9.17 |
| g10-source | Galar +5.07 đ.% | galar/unova +28.30 đ.% | Eternatus +6.28 đ.% | Dragon Roar -8.28 |
| coefficient-060 | Unova -5.49 đ.% | galar/unova +27.43 đ.% | Eternatus +5.76 đ.% | Dragon Roar -4.41 |
| defense-200 | Galar +4.97 đ.% | galar/unova +25.52 đ.% | Eternatus +5.83 đ.% | Shock Wave -6.98 |
| overclock-relative | Unova -4.41 đ.% | zygarde/unova +12.15 đ.% | Black Kyurem -4.55 đ.% | Volt Flame +3.52 |

Smashing Blade kế thừa tạo nhiều cặp đổi kết quả nhất và là trường hợp Paldea/Galar đổi hạng. F₀/k tác động mạnh đến độ dài trận và first-action wipe. So riêng hai tham số cho thấy k ảnh hưởng nhiều hơn F₀ lên số lần đổi kết quả trong dải đã chạy. Mức ảnh hưởng không dùng để chọn giả thuyết đúng.

Bốn profile không đổi bên thắng trong mẫu. Một số cơ chế ít có cơ hội kích hoạt. Ví dụ reference chỉ ghi 4 thành phần HP phụ của Dragon Pulse Flare. Các trường hợp như Bind hết hạn hoặc Dusk/Dawn trong cùng đòn cần trace điều kiện và log game để đánh giá riêng.

## AOE, hit-to-kill và mở màn

- Reference có 6.76 hành động/trận, 3,615/8,640 trận ≤3 hành động (41.84%), 684 first-action wipe (7.92%), và 0 timeout. Toàn bộ 198,720 trận có 0 timeout.
- AOE có 12,610 cast, chiếm 41.21% HP mất do đòn tấn công. Đơn thể có 39,000 cast. Khoản mất HP thứ cấp có bộ đếm riêng.
- Trên các KO ghi nhận trong đòn, đích đã được nhắm qua trung bình 1.99 cast, gồm các cast bị chặn hoặc hụt. Cast kết liễu trung bình 1.16 thành phần. JSON công bố hit-to-kill, mục tiêu, loại thành phần và usage theo từng kỹ năng. Phân nhóm AOE gồm chiêu có collateral.
- Mở màn kiểm riêng lượt xếp lịch và lượt dùng chiêu tấn công. Chỉ xét mẫu có lượt tương ứng của đối thủ. Chuỗi đầy đủ và lý do buff ở trace seed 0.

| Galar gặp | Ba thành viên được xếp lịch trước lượt địch | Ba thành viên cast tấn công trước cast tấn công địch |
|---|---:|---:|
| Arceus | 576/576 | 576/576 |
| Paldea | 0/576 | 0/576 |

Hai chiều này khớp hướng nhận xét thực chiến định tính trong cấu hình đang dùng. Các con số là kết quả mô phỏng dưới sáu roster cố định và ba AI, không dùng làm tần suất game. Phân tích không hiệu chỉnh Speed hay sát thương để đạt các con số trên.

[JSON kết quả](../../apps/web/public/catalog/experimental-ranking-v4.json) · [Trace mở màn](opening-comparison.ndjson.gz) · [Đối chiếu profile](MECHANIC_PROFILES.md) · [Mẫu kiểm thực chiến](GAME_VALIDATION_PROTOCOL.md)
