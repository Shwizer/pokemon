# Benchmark vòng tròn toàn bộ đội

Trong Lab, mở **Xếp hạng thử nghiệm → Vòng tròn toàn bộ đội**. Bảng có hạng, số trận, thắng, hòa, thua, điểm và lọc theo Pokémon. Các kết quả sáu đội mốc và thay thành viên nằm trong **Các nghiên cứu đối chứng**.

- Toàn bộ 680 tổ hợp 3v3 hợp lệ từ 17 dạng đã hỗ trợ. Mỗi đội gặp 679 đối thủ, hai trận mỗi cặp và đảo bên ở trận thứ hai. Tổng cộng 230.860 cặp, 461.720 trận và 1.358 trận mỗi đội.
- Thắng 3 điểm, hòa 1, thua 0. Đội bằng điểm đồng hạng. Vị trí sau nhóm đồng hạng tính theo số đội đứng trước.
- Dùng tham chiếu v4.1, AI Chiến thuật cho hai bên, seed 0 và đầu tư mặc định. Mẫu này không đo mức biến động qua AI, seed hoặc hồ sơ khác. Ranking chính thức vẫn khóa.
- Có 2.395 trận hòa, gồm 359 trận chạm giới hạn 300 hành động. Mỗi trận đó tính 1 điểm cho mỗi đội.

| Hạng | Đội | Thắng | Hòa | Thua | Điểm |
|---:|---|---:|---:|---:|---:|
| 1 | Koraidon · Miraidon · Mesprit | 1.353 | 0 | 5 | 4.059 |
| 2 | Arceus Sáng Thế · Koraidon · Miraidon | 1.338 | 0 | 20 | 4.014 |
| 2 | Koraidon · Miraidon · Zygarde Flare | 1.338 | 0 | 20 | 4.014 |
| 4 | Miraidon · Koraidon · Archaludon | 1.334 | 0 | 24 | 4.002 |
| 644 | Mega Necrozma · Necrozma Nhật thực · Necrozma Nguyệt thực | 133 | 0 | 1.225 | 399 |

Kiểm tra lại bảng mặc định bằng `node tools/round-robin.mjs --check`. Để thử hồ sơ hoặc seed khác, ghi vào tệp riêng, ví dụ `node tools/round-robin.mjs --profile release-g10 --seed 42 --out /tmp/round-robin-g10.json`. Tệp bảng có mã băm catalog, cài đặt, số trận và kết quả đủ 680 đội. [Bảng điểm JSON](../../apps/web/public/catalog/round-robin-v41.json)
