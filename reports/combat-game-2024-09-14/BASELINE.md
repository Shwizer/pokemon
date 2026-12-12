# Baseline 1v1 trên lõi trận theo game

Sinh bằng `node tools/game-core-baseline.mjs`; kiểm tra lại bằng `node tools/game-core-baseline.mjs --check`. Ma trận đầy đủ ở `baseline-1v1.json` (`win[a][d]` = số trận hồ sơ a làm phe công thắng hồ sơ d làm phe thủ).

| Mục | Giá trị |
|---|---|
| Lõi | `game-core-2024-09-14.4` |
| Hồ sơ | 91 (90 có dữ liệu game, Archaludon theo repo) |
| Trận | 40.950 = 91×90 cặp có thứ tự × 5 seed (0–4) |
| Phe công thắng | 20.347 (49,7%) |
| Hết giới hạn 1000 hành động (phe thủ thắng) | 384 |
| Trận kết thúc sau ≤ 2 hành động | 8.971 (21,9%) |
| Số hành động trung bình | 8,5842 |

Chỉ số vào trận = round(chỉ số gốc của hồ sơ × U), Đột phá k = 1 (xem REPORT.md, mục Chỉ số vào trận). Hit, Dodge, CritX, Tness, hệ, AI và kỹ năng cấp 50 lấy từ game. Cộng hưởng theo luật repo bật (mặc định của lõi); không đạo cụ, không nhánh Đột phá. Chỉ số gốc chưa gồm cấp, sao, trang bị; Hit − Dodge ≥ 1000 nên hiệu ứng luôn trúng và CritX − Tness = 0 nên không bạo kích. Bảng này đo kit và AI của game trên chỉ số gốc, không phải xếp hạng PvP thực tế.

| Hạng | Hồ sơ | Thắng | Tỉ lệ | Khi công | Khi thủ |
|---:|---|---:|---:|---:|---:|
| 1 | Eternatus | 900/900 | 100,0% | 100,0% | 100,0% |
| 2 | Arceus Sáng Thế | 870/900 | 96,7% | 96,7% | 96,7% |
| 3 | Black Kyurem | 850/900 | 94,4% | 94,9% | 94,0% |
| 4 | Zygarde Flare | 846/900 | 94,0% | 94,0% | 94,0% |
| 5 | Koraidon | 844/900 | 93,8% | 93,8% | 93,8% |
| 6 | White Kyurem | 842/900 | 93,6% | 94,0% | 93,1% |
| 7 | Zamazenta Vua Khiên | 818/900 | 90,9% | 90,9% | 90,9% |
| 8 | Miraidon | 798/900 | 88,7% | 89,1% | 88,2% |
| 9 | MetalGarurumon X — | 786/900 | 87,3% | 87,3% | 87,3% |
| 9 | Zacian Vua Kiếm | 786/900 | 87,3% | 87,3% | 87,3% |
| 11 | Archaludon | 745/900 | 82,8% | 84,2% | 81,3% |
| 12 | Spell of the Unown | 716/900 | 79,6% | 79,6% | 79,6% |
| 13 | Unova Kyurem | 714/900 | 79,3% | 79,3% | 79,3% |
| 14 | Overlord Dark Ho-Oh | 690/900 | 76,7% | 76,7% | 76,7% |
| 15 | Stakataka | 686/900 | 76,2% | 76,2% | 76,2% |
| 16 | Palkia | 678/900 | 75,3% | 75,1% | 75,6% |
| 17 | Heatran | 677/900 | 75,2% | 75,1% | 75,3% |
| 18 | Mewtwo X | 671/900 | 74,6% | 74,4% | 74,7% |
| 19 | Tapu Koko | 670/900 | 74,4% | 74,0% | 74,9% |
| 20 | Mega Necrozma | 660/900 | 73,3% | 73,3% | 73,3% |
| 21 | Ho-Oh | 655/900 | 72,8% | 72,2% | 73,3% |
| 22 | Overlord Armor Mewtwo | 650/900 | 72,2% | 72,4% | 72,0% |
| 23 | Lugia | 630/900 | 70,0% | 70,0% | 70,0% |
| 24 | Ceruledge | 620/900 | 68,9% | 68,9% | 68,9% |
| 25 | Overlord Crystal Onix | 606/900 | 67,3% | 66,9% | 67,8% |
| 26 | Giratina | 595/900 | 66,1% | 65,3% | 66,9% |
| 27 | Dialga | 592/900 | 65,8% | 65,8% | 65,8% |
| 28 | Armarouge | 590/900 | 65,6% | 65,6% | 65,6% |
| 29 | Hoopa | 588/900 | 65,3% | 65,3% | 65,3% |
| 29 | Overlord Tornadus | 588/900 | 65,3% | 65,3% | 65,3% |
| 31 | Diancie | 584/900 | 64,9% | 64,9% | 64,9% |
| 32 | Overlord Ocean Devil | 571/900 | 63,4% | 62,4% | 64,4% |
| 33 | Thundurus | 568/900 | 63,1% | 63,1% | 63,1% |
| 34 | Nihilego | 554/900 | 61,6% | 61,3% | 61,8% |
| 35 | Zygarde | 548/900 | 60,9% | 60,2% | 61,6% |
| 36 | Overlord Kyogre | 542/900 | 60,2% | 58,9% | 61,6% |
| 37 | Overlord Master of Illusions | 540/900 | 60,0% | 60,0% | 60,0% |
| 38 | Overlord Primal Dialga | 535/900 | 59,4% | 59,6% | 59,3% |
| 39 | Mewtwo Y | 518/900 | 57,6% | 57,3% | 57,8% |
| 40 | Hồn Tâm | 512/900 | 56,9% | 56,7% | 57,1% |
| 41 | Yveltal | 504/900 | 56,0% | 56,0% | 56,0% |
| 42 | Overlord Groudon | 492/900 | 54,7% | 55,3% | 54,0% |
| 42 | Overlord Tapu Fini | 492/900 | 54,7% | 54,7% | 54,7% |
| 44 | Overlord Aerodactyl | 474/900 | 52,7% | 52,7% | 52,7% |
| 44 | Tapu Lele | 474/900 | 52,7% | 52,9% | 52,4% |
| 46 | Overlord Earth Devil | 472/900 | 52,4% | 53,3% | 51,6% |
| 47 | Pummel urshifu | 466/900 | 51,8% | 51,8% | 51,8% |
| 48 | Guzzlord | 442/900 | 49,1% | 48,7% | 49,6% |
| 49 | Pikachu | 434/900 | 48,2% | 48,2% | 48,2% |
| 50 | Corviknight | 430/900 | 47,8% | 47,6% | 48,0% |
| 51 | Dark Mewtwo X | 417/900 | 46,3% | 46,2% | 46,4% |
| 52 | Xurkitree | 410/900 | 45,6% | 45,6% | 45,6% |
| 53 | Overlord Genesect | 409/900 | 45,4% | 44,9% | 46,0% |
| 54 | Rayquaza | 392/900 | 43,6% | 43,6% | 43,6% |
| 55 | Celebi | 391/900 | 43,4% | 29,8% | 57,1% |
| 56 | Raikou | 388/900 | 43,1% | 43,1% | 43,1% |
| 57 | Melmetal | 387/900 | 43,0% | 42,7% | 43,3% |
| 58 | WarGreymon X — | 382/900 | 42,4% | 42,0% | 42,9% |
| 59 | Overlord Zekrom | 376/900 | 41,8% | 41,8% | 41,8% |
| 60 | Overlord Reshiram | 328/900 | 36,4% | 37,6% | 35,3% |
| 61 | Overlord Zoroark | 312/900 | 34,7% | 36,2% | 33,1% |
| 62 | Overlord Latias | 302/900 | 33,6% | 32,0% | 35,1% |
| 63 | Zeraora | 282/900 | 31,3% | 31,1% | 31,6% |
| 64 | Victini | 272/900 | 30,2% | 30,2% | 30,2% |
| 65 | Overlord Keldeo | 268/900 | 29,8% | 33,1% | 26,4% |
| 66 | Overlord Volcanion | 267/900 | 29,7% | 29,8% | 29,6% |
| 67 | Lusamine Nihilego | 247/900 | 27,4% | 27,6% | 27,3% |
| 68 | Necrozma Nhật thực | 245/900 | 27,2% | 26,9% | 27,6% |
| 69 | Blacephalon | 237/900 | 26,3% | 25,8% | 26,9% |
| 70 | Necrozma Nguyệt thực | 233/900 | 25,9% | 26,0% | 25,8% |
| 71 | Overlord Latios | 229/900 | 25,4% | 25,6% | 25,3% |
| 72 | Regigigas | 220/900 | 24,4% | 24,2% | 24,7% |
| 73 | Overlord Shadow Lugia | 216/900 | 24,0% | 24,0% | 24,0% |
| 74 | Marshadow | 208/900 | 23,1% | 23,1% | 23,1% |
| 75 | Kartana | 203/900 | 22,6% | 22,0% | 23,1% |
| 76 | Pheromosa | 194/900 | 21,6% | 21,6% | 21,6% |
| 77 | Darkrai | 192/900 | 21,3% | 21,3% | 21,3% |
| 78 | Tapu Bulu | 179/900 | 19,9% | 19,3% | 20,4% |
| 79 | Overlord Greninja | 178/900 | 19,8% | 19,8% | 19,8% |
| 80 | Overlord Lunala | 175/900 | 19,4% | 19,1% | 19,8% |
| 81 | Magearna | 146/900 | 16,2% | 14,9% | 17,6% |
| 82 | Entei | 122/900 | 13,6% | 13,6% | 13,6% |
| 83 | Overlord Jirachi | 117/900 | 13,0% | 10,7% | 15,3% |
| 84 | Overlord Xerneas | 108/900 | 12,0% | 10,0% | 14,0% |
| 85 | Overlord Solgaleo | 85/900 | 9,4% | 8,9% | 10,0% |
| 86 | Overlord Cresselia | 75/900 | 8,3% | 4,9% | 11,8% |
| 87 | Deoxys | 66/900 | 7,3% | 6,9% | 7,8% |
| 87 | Mesprit | 66/900 | 7,3% | 4,0% | 10,7% |
| 89 | Buzzwole | 41/900 | 4,6% | 4,7% | 4,4% |
| 90 | Overlord Charizard X | 40/900 | 4,4% | 4,4% | 4,4% |
| 91 | Suicune | 32/900 | 3,6% | 3,6% | 3,6% |

## 3v3 giữa các đội trong catalog

Mỗi cặp đội có thứ tự chạy 50 seed (0–49). Ô = số trận đội ở hàng (phe công) thắng đội ở cột (phe thủ). Hết giới hạn: 0 trận.

| Công \ Thủ | Tam Long Paldea | Tam Long Unova | Tam Vương Galar | Tam Thần Necrozma | Song Thần Zygarde | Arceus Sáng Thế | Tổng thắng |
|---|---:|---:|---:|---:|---:|---:|---:|
| Tam Long Paldea (Miraidon · Koraidon · Archaludon) | — | 0 | 0 | 50 | 50 | 34 | 268/500 |
| Tam Long Unova (Black Kyurem · White Kyurem · Unova Kyurem) | 50 | — | 50 | 50 | 50 | 50 | 500/500 |
| Tam Vương Galar (Zacian Vua Kiếm · Zamazenta Vua Khiên · Eternatus) | 50 | 0 | — | 50 | 50 | 50 | 400/500 |
| Tam Thần Necrozma (Mega Necrozma · Necrozma Nhật thực · Necrozma Nguyệt thực) | 0 | 0 | 0 | — | 0 | 0 | 0/500 |
| Song Thần Zygarde (Zygarde Flare · Zygarde · Archaludon) | 0 | 0 | 0 | 50 | — | 33 | 166/500 |
| Arceus Sáng Thế (Arceus Sáng Thế · Mesprit · Ho-Oh) | 16 | 0 | 0 | 50 | 17 | — | 166/500 |
