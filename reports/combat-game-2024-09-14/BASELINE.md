# Baseline 1v1 trên lõi trận theo game

Sinh bằng `node tools/game-core-baseline.mjs`; kiểm tra lại bằng `node tools/game-core-baseline.mjs --check`. Ma trận đầy đủ ở `baseline-1v1.json` (`win[a][d]` = số trận hồ sơ a làm phe công thắng hồ sơ d làm phe thủ).

| Mục | Giá trị |
|---|---|
| Lõi | `game-core-2024-09-14.3` |
| Hồ sơ | 91 (90 có dữ liệu game, Archaludon theo repo) |
| Trận | 40.950 = 91×90 cặp có thứ tự × 5 seed (0–4) |
| Phe công thắng | 20.353 (49,7%) |
| Hết giới hạn 1000 hành động (phe thủ thắng) | 394 |
| Trận kết thúc sau ≤ 2 hành động | 7.431 (18,1%) |
| Số hành động trung bình | 9,217 |

Chỉ số vào trận = round(chỉ số gốc của hồ sơ × U), Đột phá k = 1 (xem REPORT.md, mục Chỉ số vào trận). Hit, Dodge, CritX, Tness, hệ, AI và kỹ năng cấp 50 lấy từ game. Chỉ số gốc chưa gồm cấp, sao, trang bị; Hit − Dodge ≥ 1000 nên hiệu ứng luôn trúng và CritX − Tness = 0 nên không bạo kích. Bảng này đo kit và AI của game trên chỉ số gốc, không phải xếp hạng PvP thực tế.

| Hạng | Hồ sơ | Thắng | Tỉ lệ | Khi công | Khi thủ |
|---:|---|---:|---:|---:|---:|
| 1 | Eternatus | 900/900 | 100,0% | 100,0% | 100,0% |
| 2 | Arceus Sáng Thế | 862/900 | 95,8% | 95,8% | 95,8% |
| 3 | Black Kyurem | 844/900 | 93,8% | 94,2% | 93,3% |
| 4 | Zygarde Flare | 840/900 | 93,3% | 93,3% | 93,3% |
| 5 | Koraidon | 836/900 | 92,9% | 92,9% | 92,9% |
| 6 | White Kyurem | 824/900 | 91,6% | 92,0% | 91,1% |
| 7 | Zamazenta Vua Khiên | 820/900 | 91,1% | 91,1% | 91,1% |
| 8 | MetalGarurumon X — | 818/900 | 90,9% | 90,9% | 90,9% |
| 9 | Zacian Vua Kiếm | 792/900 | 88,0% | 88,0% | 88,0% |
| 10 | Miraidon | 786/900 | 87,3% | 87,8% | 86,9% |
| 11 | Unova Kyurem | 766/900 | 85,1% | 85,1% | 85,1% |
| 12 | Archaludon | 722/900 | 80,2% | 82,2% | 78,2% |
| 13 | Overlord Dark Ho-Oh | 706/900 | 78,4% | 78,4% | 78,4% |
| 14 | Mega Necrozma | 690/900 | 76,7% | 76,7% | 76,7% |
| 15 | Stakataka | 685/900 | 76,1% | 76,0% | 76,2% |
| 16 | Overlord Armor Mewtwo | 665/900 | 73,9% | 74,2% | 73,6% |
| 17 | Palkia | 664/900 | 73,8% | 73,6% | 74,0% |
| 18 | Spell of the Unown | 662/900 | 73,6% | 73,6% | 73,6% |
| 19 | Heatran | 644/900 | 71,6% | 72,0% | 71,1% |
| 19 | Overlord Crystal Onix | 644/900 | 71,6% | 71,1% | 72,0% |
| 21 | Ho-Oh | 629/900 | 69,9% | 69,3% | 70,4% |
| 21 | Mewtwo X | 629/900 | 69,9% | 69,8% | 70,0% |
| 23 | Overlord Ocean Devil | 621/900 | 69,0% | 68,0% | 70,0% |
| 24 | Hoopa | 617/900 | 68,6% | 68,7% | 68,4% |
| 25 | Giratina | 599/900 | 66,6% | 65,8% | 67,3% |
| 25 | Overlord Kyogre | 599/900 | 66,6% | 65,1% | 68,0% |
| 27 | Overlord Master of Illusions | 594/900 | 66,0% | 66,0% | 66,0% |
| 28 | Ceruledge | 590/900 | 65,6% | 65,6% | 65,6% |
| 29 | Overlord Tornadus | 584/900 | 64,9% | 64,9% | 64,9% |
| 30 | Overlord Primal Dialga | 573/900 | 63,7% | 63,8% | 63,6% |
| 31 | Tapu Koko | 563/900 | 62,6% | 62,0% | 63,1% |
| 32 | Lugia | 560/900 | 62,2% | 62,2% | 62,2% |
| 33 | Armarouge | 548/900 | 60,9% | 60,9% | 60,9% |
| 33 | Diancie | 548/900 | 60,9% | 60,9% | 60,9% |
| 33 | Hồn Tâm | 548/900 | 60,9% | 60,4% | 61,3% |
| 36 | Overlord Groudon | 523/900 | 58,1% | 58,9% | 57,3% |
| 37 | Thundurus | 522/900 | 58,0% | 58,0% | 58,0% |
| 38 | Overlord Earth Devil | 519/900 | 57,7% | 58,4% | 56,9% |
| 39 | Dialga | 518/900 | 57,6% | 57,6% | 57,6% |
| 39 | Overlord Tapu Fini | 518/900 | 57,6% | 57,6% | 57,6% |
| 41 | Pummel urshifu | 510/900 | 56,7% | 56,7% | 56,7% |
| 42 | Tapu Lele | 506/900 | 56,2% | 56,4% | 56,0% |
| 43 | Nihilego | 504/900 | 56,0% | 55,8% | 56,2% |
| 44 | Zygarde | 501/900 | 55,7% | 54,9% | 56,4% |
| 45 | Overlord Aerodactyl | 500/900 | 55,6% | 55,6% | 55,6% |
| 46 | Mewtwo Y | 497/900 | 55,2% | 55,1% | 55,3% |
| 47 | Pikachu | 474/900 | 52,7% | 52,7% | 52,7% |
| 48 | Guzzlord | 464/900 | 51,6% | 51,1% | 52,0% |
| 49 | Yveltal | 460/900 | 51,1% | 51,1% | 51,1% |
| 50 | Corviknight | 454/900 | 50,4% | 50,2% | 50,7% |
| 51 | Overlord Genesect | 447/900 | 49,7% | 49,1% | 50,2% |
| 52 | Xurkitree | 434/900 | 48,2% | 48,2% | 48,2% |
| 53 | Celebi | 417/900 | 46,3% | 32,7% | 60,0% |
| 54 | WarGreymon X — | 411/900 | 45,7% | 45,3% | 46,0% |
| 55 | Overlord Zekrom | 406/900 | 45,1% | 45,1% | 45,1% |
| 56 | Melmetal | 403/900 | 44,8% | 44,4% | 45,1% |
| 57 | Dark Mewtwo X | 365/900 | 40,6% | 40,4% | 40,7% |
| 58 | Overlord Reshiram | 354/900 | 39,3% | 40,4% | 38,2% |
| 59 | Overlord Zoroark | 336/900 | 37,3% | 38,9% | 35,8% |
| 59 | Raikou | 336/900 | 37,3% | 37,3% | 37,3% |
| 61 | Overlord Latias | 308/900 | 34,2% | 32,7% | 35,8% |
| 62 | Overlord Latios | 290/900 | 32,2% | 32,9% | 31,6% |
| 63 | Victini | 286/900 | 31,8% | 31,8% | 31,8% |
| 64 | Necrozma Nhật thực | 281/900 | 31,2% | 30,9% | 31,6% |
| 65 | Overlord Volcanion | 279/900 | 31,0% | 31,1% | 30,9% |
| 66 | Overlord Keldeo | 274/900 | 30,4% | 33,8% | 27,1% |
| 67 | Lusamine Nihilego | 261/900 | 29,0% | 29,1% | 28,9% |
| 68 | Rayquaza | 258/900 | 28,7% | 28,7% | 28,7% |
| 69 | Blacephalon | 247/900 | 27,4% | 26,9% | 28,0% |
| 70 | Necrozma Nguyệt thực | 243/900 | 27,0% | 27,1% | 26,9% |
| 71 | Regigigas | 238/900 | 26,4% | 26,2% | 26,7% |
| 72 | Overlord Shadow Lugia | 224/900 | 24,9% | 24,9% | 24,9% |
| 73 | Marshadow | 222/900 | 24,7% | 24,7% | 24,7% |
| 74 | Zeraora | 213/900 | 23,7% | 23,1% | 24,2% |
| 75 | Pheromosa | 212/900 | 23,6% | 23,6% | 23,6% |
| 76 | Kartana | 209/900 | 23,2% | 22,7% | 23,8% |
| 77 | Overlord Lunala | 188/900 | 20,9% | 20,4% | 21,3% |
| 78 | Overlord Greninja | 184/900 | 20,4% | 20,4% | 20,4% |
| 79 | Magearna | 160/900 | 17,8% | 16,4% | 19,1% |
| 80 | Overlord Jirachi | 141/900 | 15,7% | 13,3% | 18,0% |
| 81 | Darkrai | 140/900 | 15,6% | 15,8% | 15,3% |
| 82 | Tapu Bulu | 127/900 | 14,1% | 13,6% | 14,7% |
| 83 | Overlord Xerneas | 122/900 | 13,6% | 11,6% | 15,6% |
| 84 | Overlord Solgaleo | 107/900 | 11,9% | 11,3% | 12,4% |
| 85 | Overlord Cresselia | 89/900 | 9,9% | 6,4% | 13,3% |
| 86 | Overlord Charizard X | 64/900 | 7,1% | 7,1% | 7,1% |
| 87 | Entei | 62/900 | 6,9% | 6,9% | 6,9% |
| 87 | Mesprit | 62/900 | 6,9% | 3,6% | 10,2% |
| 89 | Buzzwole | 57/900 | 6,3% | 6,7% | 6,0% |
| 90 | Deoxys | 37/900 | 4,1% | 3,6% | 4,7% |
| 91 | Suicune | 14/900 | 1,6% | 1,6% | 1,6% |

## 3v3 giữa các đội trong catalog

Mỗi cặp đội có thứ tự chạy 50 seed (0–49). Ô = số trận đội ở hàng (phe công) thắng đội ở cột (phe thủ). Hết giới hạn: 0 trận.

| Công \ Thủ | Tam Long Paldea | Tam Long Unova | Tam Vương Galar | Tam Thần Necrozma | Song Thần Zygarde | Arceus Sáng Thế | Tổng thắng |
|---|---:|---:|---:|---:|---:|---:|---:|
| Tam Long Paldea (Miraidon · Koraidon · Archaludon) | — | 0 | 0 | 50 | 50 | 34 | 268/500 |
| Tam Long Unova (Black Kyurem · White Kyurem · Unova Kyurem) | 50 | — | 50 | 50 | 50 | 50 | 499/500 |
| Tam Vương Galar (Zacian Vua Kiếm · Zamazenta Vua Khiên · Eternatus) | 50 | 1 | — | 50 | 50 | 50 | 401/500 |
| Tam Thần Necrozma (Mega Necrozma · Necrozma Nhật thực · Necrozma Nguyệt thực) | 0 | 0 | 0 | — | 0 | 0 | 0/500 |
| Song Thần Zygarde (Zygarde Flare · Zygarde · Archaludon) | 0 | 0 | 0 | 50 | — | 33 | 166/500 |
| Arceus Sáng Thế (Arceus Sáng Thế · Mesprit · Ho-Oh) | 16 | 0 | 0 | 50 | 17 | — | 166/500 |
