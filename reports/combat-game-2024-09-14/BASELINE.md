# Baseline 1v1 trên lõi trận theo game

Sinh bằng `node tools/game-core-baseline.mjs`; kiểm tra lại bằng `node tools/game-core-baseline.mjs --check`. Ma trận đầy đủ ở `baseline-1v1.json` (`win[a][d]` = số trận hồ sơ a làm phe công thắng hồ sơ d làm phe thủ).

| Mục | Giá trị |
|---|---|
| Lõi | `game-core-2024-09-14.10` |
| Hồ sơ | 91 (90 có dữ liệu game, Archaludon theo repo) |
| Trận | 40.950 = 91×90 cặp có thứ tự × 5 seed (0–4) |
| Phe công thắng | 20.352 (49,7%) |
| Hết giới hạn 1000 hành động (phe thủ thắng) | 368 |
| Trận kết thúc sau ≤ 2 hành động | 10.245 (25,0%) |
| Số hành động trung bình | 8,1868 |

Chỉ số vào trận = round(chỉ số gốc của hồ sơ × U), Đột phá k = 1 (xem REPORT.md, mục Chỉ số vào trận). Hit, Dodge, CritX, Tness, hệ, AI và kỹ năng cấp 50 lấy từ game. Cộng hưởng bật (mặc định của lõi: kỹ năng game Resonant Power); không đạo cụ, không nhánh Đột phá. Chỉ số gốc chưa gồm cấp, sao, trang bị; Hit − Dodge ≥ 1000 nên hiệu ứng luôn trúng; CritX − Tness = 0 nên không bạo kích, trừ khi Resonant Power phe địch giảm Kháng bạo (−500‰ mỗi nguồn) của pet không Cộng hưởng. Bảng này đo kit và AI của game trên chỉ số gốc, không phải xếp hạng PvP thực tế.

| Hạng | Hồ sơ | Thắng | Tỉ lệ | Khi công | Khi thủ |
|---:|---|---:|---:|---:|---:|
| 1 | Eternatus | 888/900 | 98,7% | 98,7% | 98,7% |
| 2 | Arceus Sáng Thế | 868/900 | 96,4% | 96,4% | 96,4% |
| 3 | Black Kyurem | 848/900 | 94,2% | 94,7% | 93,8% |
| 3 | Zygarde Flare | 848/900 | 94,2% | 94,2% | 94,2% |
| 5 | White Kyurem | 844/900 | 93,8% | 94,2% | 93,3% |
| 6 | Koraidon | 838/900 | 93,1% | 93,1% | 93,1% |
| 7 | Unova Kyurem | 826/900 | 91,8% | 91,8% | 91,8% |
| 8 | Necrozma Nhật thực | 807/900 | 89,7% | 90,0% | 89,3% |
| 9 | Necrozma Nguyệt thực | 805/900 | 89,4% | 89,8% | 89,1% |
| 10 | Zamazenta Vua Khiên | 800/900 | 88,9% | 88,9% | 88,9% |
| 11 | Miraidon | 790/900 | 87,8% | 88,2% | 87,3% |
| 12 | Zacian Vua Kiếm | 770/900 | 85,6% | 85,6% | 85,6% |
| 13 | MetalGarurumon X — | 768/900 | 85,3% | 85,3% | 85,3% |
| 14 | Ultra Necrozma | 735/900 | 81,7% | 81,8% | 81,6% |
| 15 | Archaludon | 730/900 | 81,1% | 82,4% | 79,8% |
| 16 | Stakataka | 710/900 | 78,9% | 78,9% | 78,9% |
| 17 | Vua Tháp Pha Lê | 688/900 | 76,4% | 76,4% | 76,4% |
| 18 | Heatran | 673/900 | 74,8% | 74,7% | 74,9% |
| 19 | Palkia | 662/900 | 73,6% | 73,3% | 73,8% |
| 20 | Ho-Oh | 656/900 | 72,9% | 72,4% | 73,3% |
| 21 | Overlord Dark Ho-Oh | 648/900 | 72,0% | 72,0% | 72,0% |
| 22 | Mewtwo X | 645/900 | 71,7% | 71,6% | 71,8% |
| 23 | Tapu Koko | 644/900 | 71,6% | 71,6% | 71,6% |
| 24 | Ceruledge | 622/900 | 69,1% | 69,1% | 69,1% |
| 25 | Lugia | 610/900 | 67,8% | 67,8% | 67,8% |
| 26 | Overlord Armor Mewtwo | 606/900 | 67,3% | 67,3% | 67,3% |
| 27 | Giratina | 583/900 | 64,8% | 64,0% | 65,6% |
| 28 | Overlord Crystal Onix | 578/900 | 64,2% | 63,8% | 64,7% |
| 29 | Dialga | 570/900 | 63,3% | 63,3% | 63,3% |
| 30 | Diancie | 568/900 | 63,1% | 63,1% | 63,1% |
| 31 | Thundurus | 566/900 | 62,9% | 62,9% | 62,9% |
| 32 | Armarouge | 562/900 | 62,4% | 62,4% | 62,4% |
| 33 | Zygarde | 546/900 | 60,7% | 60,0% | 61,3% |
| 34 | Nihilego | 542/900 | 60,2% | 60,0% | 60,4% |
| 35 | Overlord Tornadus | 536/900 | 59,6% | 59,6% | 59,6% |
| 36 | Hoopa | 530/900 | 58,9% | 58,9% | 58,9% |
| 37 | Mewtwo Y | 527/900 | 58,6% | 58,2% | 58,9% |
| 38 | Bậc thầy ảo ảnh | 524/900 | 58,2% | 58,2% | 58,2% |
| 39 | Overlord Kyogre | 511/900 | 56,8% | 55,3% | 58,2% |
| 40 | Yveltal | 506/900 | 56,2% | 56,2% | 56,2% |
| 41 | Quái vật biển cả | 503/900 | 55,9% | 54,9% | 56,9% |
| 42 | Overlord Primal Dialga | 483/900 | 53,7% | 53,8% | 53,6% |
| 43 | Overlord Aerodactyl | 466/900 | 51,8% | 51,8% | 51,8% |
| 44 | Hồn Tâm | 463/900 | 51,4% | 51,1% | 51,8% |
| 45 | Overlord Groudon | 451/900 | 50,1% | 50,7% | 49,6% |
| 46 | Overlord Tapu Fini | 450/900 | 50,0% | 50,0% | 50,0% |
| 47 | Tapu Lele | 446/900 | 49,6% | 49,8% | 49,3% |
| 48 | Quái vật lòng đất | 436/900 | 48,4% | 49,6% | 47,3% |
| 48 | Raikou | 436/900 | 48,4% | 48,4% | 48,4% |
| 50 | Pummel urshifu | 434/900 | 48,2% | 48,2% | 48,2% |
| 51 | Rayquaza | 424/900 | 47,1% | 47,1% | 47,1% |
| 52 | Dark Mewtwo X | 419/900 | 46,6% | 46,4% | 46,7% |
| 53 | Corviknight | 404/900 | 44,9% | 44,7% | 45,1% |
| 54 | Pikachu | 398/900 | 44,2% | 44,2% | 44,2% |
| 55 | Guzzlord | 396/900 | 44,0% | 43,6% | 44,4% |
| 56 | Xurkitree | 378/900 | 42,0% | 42,0% | 42,0% |
| 57 | Overlord Genesect | 377/900 | 41,9% | 41,3% | 42,4% |
| 58 | Celebi | 376/900 | 41,8% | 29,1% | 54,4% |
| 59 | Melmetal | 365/900 | 40,6% | 40,2% | 40,9% |
| 60 | WarGreymon X — | 352/900 | 39,1% | 38,7% | 39,6% |
| 61 | Overlord Zekrom | 339/900 | 37,7% | 37,6% | 37,8% |
| 62 | Zeraora | 312/900 | 34,7% | 34,4% | 34,9% |
| 63 | Overlord Reshiram | 295/900 | 32,8% | 33,8% | 31,8% |
| 64 | Overlord Zoroark | 284/900 | 31,6% | 33,1% | 30,0% |
| 65 | Overlord Latias | 280/900 | 31,1% | 29,6% | 32,7% |
| 66 | Tapu Bulu | 254/900 | 28,2% | 27,6% | 28,9% |
| 67 | Victini | 244/900 | 27,1% | 27,1% | 27,1% |
| 68 | Overlord Keldeo | 238/900 | 26,4% | 29,8% | 23,1% |
| 69 | Overlord Volcanion | 237/900 | 26,3% | 26,4% | 26,2% |
| 70 | Lusamine Nihilego | 223/900 | 24,8% | 24,9% | 24,7% |
| 71 | Blacephalon | 207/900 | 23,0% | 22,4% | 23,6% |
| 71 | Regigigas | 207/900 | 23,0% | 22,9% | 23,1% |
| 73 | Overlord Latios | 205/900 | 22,8% | 22,9% | 22,7% |
| 74 | Darkrai | 198/900 | 22,0% | 22,0% | 22,0% |
| 75 | Kartana | 189/900 | 21,0% | 20,4% | 21,6% |
| 76 | Pheromosa | 188/900 | 20,9% | 20,9% | 20,9% |
| 77 | Overlord Shadow Lugia | 186/900 | 20,7% | 20,7% | 20,7% |
| 78 | Marshadow | 182/900 | 20,2% | 20,2% | 20,2% |
| 79 | Overlord Greninja | 160/900 | 17,8% | 17,8% | 17,8% |
| 80 | Overlord Lunala | 154/900 | 17,1% | 16,7% | 17,6% |
| 81 | Entei | 148/900 | 16,4% | 16,4% | 16,4% |
| 82 | Magearna | 126/900 | 14,0% | 12,7% | 15,3% |
| 83 | Overlord Xerneas | 108/900 | 12,0% | 10,0% | 14,0% |
| 84 | Overlord Jirachi | 105/900 | 11,7% | 9,3% | 14,0% |
| 85 | Deoxys | 101/900 | 11,2% | 10,7% | 11,8% |
| 86 | Overlord Solgaleo | 85/900 | 9,4% | 8,7% | 10,2% |
| 87 | Mesprit | 80/900 | 8,9% | 5,6% | 12,2% |
| 88 | Suicune | 78/900 | 8,7% | 8,7% | 8,7% |
| 89 | Overlord Cresselia | 45/900 | 5,0% | 1,3% | 8,7% |
| 90 | Overlord Charizard X | 34/900 | 3,8% | 3,8% | 3,8% |
| 91 | Buzzwole | 23/900 | 2,6% | 2,7% | 2,4% |

## 3v3 giữa các đội trong catalog

Mỗi cặp đội có thứ tự chạy 50 seed (0–49). Ô = số trận đội ở hàng (phe công) thắng đội ở cột (phe thủ). Hết giới hạn: 0 trận.

| Công \ Thủ | Tam Long Paldea | Tam Long Unova | Tam Vương Galar | Tam Thần Necrozma | Song Thần Zygarde | Arceus Sáng Thế | Tổng thắng |
|---|---:|---:|---:|---:|---:|---:|---:|
| Tam Long Paldea (Miraidon · Koraidon · Archaludon) | — | 0 | 0 | 0 | 50 | 34 | 168/500 |
| Tam Long Unova (Black Kyurem · White Kyurem · Unova Kyurem) | 50 | — | 50 | 50 | 50 | 50 | 500/500 |
| Tam Vương Galar (Zacian Vua Kiếm · Zamazenta Vua Khiên · Eternatus) | 50 | 0 | — | 0 | 50 | 50 | 300/500 |
| Tam Thần Necrozma (Ultra Necrozma · Necrozma Nhật thực · Necrozma Nguyệt thực) | 50 | 0 | 50 | — | 50 | 50 | 400/500 |
| Song Thần Zygarde (Zygarde Flare · Zygarde · Archaludon) | 0 | 0 | 0 | 0 | — | 48 | 96/500 |
| Arceus Sáng Thế (Arceus Sáng Thế · Mesprit · Ho-Oh) | 16 | 0 | 0 | 0 | 2 | — | 36/500 |
