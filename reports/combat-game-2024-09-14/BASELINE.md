# Baseline 1v1 trên lõi trận theo game

Sinh bằng `node tools/game-core-baseline.mjs`; kiểm tra lại bằng `node tools/game-core-baseline.mjs --check`. Ma trận đầy đủ ở `baseline-1v1.json` (`win[a][d]` = số trận hồ sơ a làm phe công thắng hồ sơ d làm phe thủ).

| Mục | Giá trị |
|---|---|
| Lõi | `game-core-2024-09-14.9` |
| Hồ sơ | 91 (90 có dữ liệu game, Archaludon theo repo) |
| Trận | 40.950 = 91×90 cặp có thứ tự × 5 seed (0–4) |
| Phe công thắng | 20.344 (49,7%) |
| Hết giới hạn 1000 hành động (phe thủ thắng) | 380 |
| Trận kết thúc sau ≤ 2 hành động | 9.603 (23,5%) |
| Số hành động trung bình | 8,3417 |

Chỉ số vào trận = round(chỉ số gốc của hồ sơ × U), Đột phá k = 1 (xem REPORT.md, mục Chỉ số vào trận). Hit, Dodge, CritX, Tness, hệ, AI và kỹ năng cấp 50 lấy từ game. Cộng hưởng bật (mặc định của lõi: kỹ năng game Resonant Power); không đạo cụ, không nhánh Đột phá. Chỉ số gốc chưa gồm cấp, sao, trang bị; Hit − Dodge ≥ 1000 nên hiệu ứng luôn trúng; CritX − Tness = 0 nên không bạo kích, trừ khi Resonant Power phe địch giảm Kháng bạo (−500‰ mỗi nguồn) của pet không Cộng hưởng. Bảng này đo kit và AI của game trên chỉ số gốc, không phải xếp hạng PvP thực tế.

| Hạng | Hồ sơ | Thắng | Tỉ lệ | Khi công | Khi thủ |
|---:|---|---:|---:|---:|---:|
| 1 | Eternatus | 900/900 | 100,0% | 100,0% | 100,0% |
| 2 | Arceus Sáng Thế | 870/900 | 96,7% | 96,7% | 96,7% |
| 3 | Black Kyurem | 854/900 | 94,9% | 95,3% | 94,4% |
| 4 | Zygarde Flare | 850/900 | 94,4% | 94,4% | 94,4% |
| 5 | White Kyurem | 846/900 | 94,0% | 94,4% | 93,6% |
| 6 | Koraidon | 844/900 | 93,8% | 93,8% | 93,8% |
| 7 | Zamazenta Vua Khiên | 814/900 | 90,4% | 90,4% | 90,4% |
| 8 | Miraidon | 802/900 | 89,1% | 89,6% | 88,7% |
| 9 | Zacian Vua Kiếm | 784/900 | 87,1% | 87,1% | 87,1% |
| 10 | MetalGarurumon X — | 780/900 | 86,7% | 86,7% | 86,7% |
| 11 | Archaludon | 760/900 | 84,4% | 85,8% | 83,1% |
| 12 | Stakataka | 730/900 | 81,1% | 81,1% | 81,1% |
| 13 | Spell of the Unown | 720/900 | 80,0% | 80,0% | 80,0% |
| 14 | Unova Kyurem | 706/900 | 78,4% | 78,4% | 78,4% |
| 15 | Heatran | 697/900 | 77,4% | 77,3% | 77,6% |
| 16 | Palkia | 696/900 | 77,3% | 77,1% | 77,6% |
| 17 | Tapu Koko | 684/900 | 76,0% | 76,0% | 76,0% |
| 18 | Overlord Dark Ho-Oh | 676/900 | 75,1% | 75,1% | 75,1% |
| 19 | Mewtwo X | 675/900 | 75,0% | 74,9% | 75,1% |
| 20 | Ho-Oh | 671/900 | 74,6% | 74,0% | 75,1% |
| 21 | Ceruledge | 654/900 | 72,7% | 72,7% | 72,7% |
| 22 | Lugia | 646/900 | 71,8% | 71,8% | 71,8% |
| 23 | Overlord Armor Mewtwo | 636/900 | 70,7% | 70,7% | 70,7% |
| 24 | Mega Necrozma | 632/900 | 70,2% | 70,2% | 70,2% |
| 25 | Giratina | 603/900 | 67,0% | 66,2% | 67,8% |
| 26 | Dialga | 600/900 | 66,7% | 66,7% | 66,7% |
| 27 | Overlord Crystal Onix | 598/900 | 66,4% | 66,0% | 66,9% |
| 28 | Diancie | 596/900 | 66,2% | 66,2% | 66,2% |
| 29 | Armarouge | 586/900 | 65,1% | 65,1% | 65,1% |
| 29 | Thundurus | 586/900 | 65,1% | 65,1% | 65,1% |
| 31 | Zygarde | 566/900 | 62,9% | 62,2% | 63,6% |
| 32 | Overlord Tornadus | 564/900 | 62,7% | 62,7% | 62,7% |
| 33 | Hoopa | 562/900 | 62,4% | 62,4% | 62,4% |
| 33 | Nihilego | 562/900 | 62,4% | 62,2% | 62,7% |
| 35 | Overlord Master of Illusions | 544/900 | 60,4% | 60,4% | 60,4% |
| 36 | Mewtwo Y | 539/900 | 59,9% | 59,6% | 60,2% |
| 37 | Overlord Kyogre | 531/900 | 59,0% | 57,6% | 60,4% |
| 38 | Yveltal | 530/900 | 58,9% | 58,9% | 58,9% |
| 39 | Overlord Ocean Devil | 529/900 | 58,8% | 57,8% | 59,8% |
| 40 | Overlord Primal Dialga | 503/900 | 55,9% | 56,0% | 55,8% |
| 41 | Hồn Tâm | 487/900 | 54,1% | 53,8% | 54,4% |
| 42 | Overlord Aerodactyl | 478/900 | 53,1% | 53,1% | 53,1% |
| 43 | Overlord Groudon | 471/900 | 52,3% | 52,9% | 51,8% |
| 44 | Overlord Tapu Fini | 470/900 | 52,2% | 52,2% | 52,2% |
| 45 | Raikou | 458/900 | 50,9% | 50,9% | 50,9% |
| 46 | Overlord Earth Devil | 456/900 | 50,7% | 51,8% | 49,6% |
| 46 | Tapu Lele | 456/900 | 50,7% | 50,9% | 50,4% |
| 48 | Pummel urshifu | 454/900 | 50,4% | 50,4% | 50,4% |
| 49 | Rayquaza | 442/900 | 49,1% | 49,1% | 49,1% |
| 50 | Dark Mewtwo X | 439/900 | 48,8% | 48,7% | 48,9% |
| 51 | Corviknight | 424/900 | 47,1% | 46,9% | 47,3% |
| 52 | Pikachu | 418/900 | 46,4% | 46,4% | 46,4% |
| 53 | Guzzlord | 408/900 | 45,3% | 44,9% | 45,8% |
| 54 | Xurkitree | 398/900 | 44,2% | 44,2% | 44,2% |
| 55 | Overlord Genesect | 397/900 | 44,1% | 43,6% | 44,7% |
| 56 | Melmetal | 385/900 | 42,8% | 42,4% | 43,1% |
| 57 | Celebi | 381/900 | 42,3% | 29,1% | 55,6% |
| 58 | WarGreymon X — | 368/900 | 40,9% | 40,4% | 41,3% |
| 59 | Overlord Zekrom | 357/900 | 39,7% | 39,6% | 39,8% |
| 60 | Zeraora | 322/900 | 35,8% | 35,6% | 36,0% |
| 61 | Overlord Reshiram | 309/900 | 34,3% | 35,3% | 33,3% |
| 62 | Overlord Zoroark | 296/900 | 32,9% | 34,4% | 31,3% |
| 63 | Overlord Latias | 280/900 | 31,1% | 29,6% | 32,7% |
| 64 | Victini | 264/900 | 29,3% | 29,3% | 29,3% |
| 65 | Tapu Bulu | 254/900 | 28,2% | 27,6% | 28,9% |
| 66 | Overlord Keldeo | 248/900 | 27,6% | 30,9% | 24,2% |
| 67 | Overlord Volcanion | 247/900 | 27,4% | 27,6% | 27,3% |
| 68 | Necrozma Nhật thực | 239/900 | 26,6% | 26,2% | 26,9% |
| 69 | Lusamine Nihilego | 229/900 | 25,4% | 25,6% | 25,3% |
| 70 | Blacephalon | 223/900 | 24,8% | 24,2% | 25,3% |
| 71 | Necrozma Nguyệt thực | 219/900 | 24,3% | 24,4% | 24,2% |
| 72 | Darkrai | 218/900 | 24,2% | 24,2% | 24,2% |
| 73 | Overlord Latios | 215/900 | 23,9% | 24,0% | 23,8% |
| 74 | Regigigas | 208/900 | 23,1% | 22,9% | 23,3% |
| 75 | Overlord Shadow Lugia | 206/900 | 22,9% | 22,9% | 22,9% |
| 76 | Marshadow | 196/900 | 21,8% | 21,8% | 21,8% |
| 77 | Kartana | 191/900 | 21,2% | 20,7% | 21,8% |
| 78 | Pheromosa | 190/900 | 21,1% | 21,1% | 21,1% |
| 79 | Overlord Greninja | 174/900 | 19,3% | 19,3% | 19,3% |
| 79 | Overlord Lunala | 174/900 | 19,3% | 18,9% | 19,8% |
| 81 | Entei | 166/900 | 18,4% | 18,4% | 18,4% |
| 82 | Magearna | 126/900 | 14,0% | 12,7% | 15,3% |
| 83 | Deoxys | 113/900 | 12,6% | 12,0% | 13,1% |
| 84 | Overlord Xerneas | 108/900 | 12,0% | 10,0% | 14,0% |
| 85 | Overlord Jirachi | 105/900 | 11,7% | 9,3% | 14,0% |
| 86 | Suicune | 90/900 | 10,0% | 10,0% | 10,0% |
| 87 | Overlord Solgaleo | 85/900 | 9,4% | 8,7% | 10,2% |
| 88 | Mesprit | 80/900 | 8,9% | 5,6% | 12,2% |
| 89 | Overlord Cresselia | 45/900 | 5,0% | 1,3% | 8,7% |
| 90 | Overlord Charizard X | 34/900 | 3,8% | 3,8% | 3,8% |
| 91 | Buzzwole | 23/900 | 2,6% | 2,7% | 2,4% |

## 3v3 giữa các đội trong catalog

Mỗi cặp đội có thứ tự chạy 50 seed (0–49). Ô = số trận đội ở hàng (phe công) thắng đội ở cột (phe thủ). Hết giới hạn: 0 trận.

| Công \ Thủ | Tam Long Paldea | Tam Long Unova | Tam Vương Galar | Tam Thần Necrozma | Song Thần Zygarde | Arceus Sáng Thế | Tổng thắng |
|---|---:|---:|---:|---:|---:|---:|---:|
| Tam Long Paldea (Miraidon · Koraidon · Archaludon) | — | 0 | 0 | 50 | 50 | 34 | 268/500 |
| Tam Long Unova (Black Kyurem · White Kyurem · Unova Kyurem) | 50 | — | 50 | 50 | 50 | 50 | 500/500 |
| Tam Vương Galar (Zacian Vua Kiếm · Zamazenta Vua Khiên · Eternatus) | 50 | 0 | — | 50 | 50 | 50 | 400/500 |
| Tam Thần Necrozma (Mega Necrozma · Necrozma Nhật thực · Necrozma Nguyệt thực) | 0 | 0 | 0 | — | 0 | 0 | 0/500 |
| Song Thần Zygarde (Zygarde Flare · Zygarde · Archaludon) | 0 | 0 | 0 | 50 | — | 48 | 196/500 |
| Arceus Sáng Thế (Arceus Sáng Thế · Mesprit · Ho-Oh) | 16 | 0 | 0 | 50 | 2 | — | 136/500 |
