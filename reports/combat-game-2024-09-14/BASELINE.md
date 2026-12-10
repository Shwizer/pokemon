# Baseline 1v1 trên lõi trận theo game

Sinh bằng `node tools/game-core-baseline.mjs`; kiểm tra lại bằng `node tools/game-core-baseline.mjs --check`. Ma trận đầy đủ ở `baseline-1v1.json` (`win[a][d]` = số trận hồ sơ a làm phe công thắng hồ sơ d làm phe thủ).

| Mục | Giá trị |
|---|---|
| Lõi | `game-core-2024-09-14.1` |
| Hồ sơ | 91 (90 có dữ liệu game, Archaludon theo repo) |
| Trận | 40.950 = 91×90 cặp có thứ tự × 5 seed (0–4) |
| Phe công thắng | 20.336 (49,7%) |
| Hết giới hạn 1000 hành động (phe thủ thắng) | 396 |
| Trận kết thúc sau ≤ 2 hành động | 10.441 (25,5%) |
| Số hành động trung bình | 8,2423 |

Giới hạn: chỉ số là chỉ số nền PetConfig (cấp kỹ năng 50); trong PvP thật, máy chủ gửi chỉ số đã gồm cấp, sao, trang bị và tính cách, client không có công thức đó. Với chỉ số nền, Hit − Dodge ≥ 1000 nên hiệu ứng luôn trúng, CritX − Tness = 0 nên không bạo kích, và nhiều trận kết thúc bằng một đòn. Bảng này đo kit và AI của game trên chỉ số nền, không phải xếp hạng PvP thực tế.

| Hạng | Hồ sơ | Thắng | Tỉ lệ | Khi công | Khi thủ |
|---:|---|---:|---:|---:|---:|
| 1 | Tapu Lele | 892/900 | 99,1% | 99,1% | 99,1% |
| 2 | Eternatus | 886/900 | 98,4% | 98,4% | 98,4% |
| 3 | Pummel urshifu | 870/900 | 96,7% | 96,7% | 96,7% |
| 4 | Ceruledge | 868/900 | 96,4% | 96,4% | 96,4% |
| 5 | Armarouge | 860/900 | 95,6% | 95,6% | 95,6% |
| 6 | Darkrai | 826/900 | 91,8% | 91,8% | 91,8% |
| 7 | Arceus Sáng Thế | 798/900 | 88,7% | 88,7% | 88,7% |
| 8 | MetalGarurumon X — | 766/900 | 85,1% | 85,1% | 85,1% |
| 9 | Black Kyurem | 752/900 | 83,6% | 84,0% | 83,1% |
| 10 | Koraidon | 749/900 | 83,2% | 83,3% | 83,1% |
| 11 | Zygarde Flare | 746/900 | 82,9% | 83,6% | 82,2% |
| 12 | Zamazenta Vua Khiên | 742/900 | 82,4% | 82,4% | 82,4% |
| 13 | Unova Kyurem | 740/900 | 82,2% | 82,2% | 82,2% |
| 14 | Zacian Vua Kiếm | 739/900 | 82,1% | 82,7% | 81,6% |
| 15 | White Kyurem | 738/900 | 82,0% | 82,4% | 81,6% |
| 16 | Overlord Dark Ho-Oh | 734/900 | 81,6% | 81,6% | 81,6% |
| 17 | Archaludon | 703/900 | 78,1% | 80,0% | 76,2% |
| 18 | Palkia | 692/900 | 76,9% | 76,9% | 76,9% |
| 19 | Miraidon | 669/900 | 74,3% | 74,9% | 73,8% |
| 20 | Spell of the Unown | 668/900 | 74,2% | 74,2% | 74,2% |
| 21 | Mega Necrozma | 660/900 | 73,3% | 73,3% | 73,3% |
| 22 | Overlord Crystal Onix | 645/900 | 71,7% | 71,3% | 72,0% |
| 23 | Mewtwo X | 639/900 | 71,0% | 70,9% | 71,1% |
| 24 | Heatran | 634/900 | 70,4% | 70,9% | 70,0% |
| 25 | Hoopa | 629/900 | 69,9% | 70,0% | 69,8% |
| 26 | Stakataka | 616/900 | 68,4% | 68,4% | 68,4% |
| 27 | Overlord Ocean Devil | 609/900 | 67,7% | 66,4% | 68,9% |
| 28 | Overlord Tornadus | 598/900 | 66,4% | 66,4% | 66,4% |
| 29 | Tapu Koko | 588/900 | 65,3% | 65,3% | 65,3% |
| 30 | Overlord Master of Illusions | 582/900 | 64,7% | 64,7% | 64,7% |
| 31 | Overlord Primal Dialga | 571/900 | 63,4% | 63,6% | 63,3% |
| 32 | Lugia | 568/900 | 63,1% | 63,1% | 63,1% |
| 33 | Overlord Armor Mewtwo | 556/900 | 61,8% | 61,8% | 61,8% |
| 34 | Overlord Aerodactyl | 550/900 | 61,1% | 61,1% | 61,1% |
| 35 | Pikachu | 546/900 | 60,7% | 60,7% | 60,7% |
| 36 | Giratina | 545/900 | 60,6% | 60,0% | 61,1% |
| 37 | Hồn Tâm | 540/900 | 60,0% | 60,0% | 60,0% |
| 38 | Overlord Groudon | 526/900 | 58,4% | 58,9% | 58,0% |
| 39 | Overlord Kyogre | 521/900 | 57,9% | 56,2% | 59,6% |
| 40 | Dialga | 516/900 | 57,3% | 57,3% | 57,3% |
| 41 | Zygarde | 513/900 | 57,0% | 56,4% | 57,6% |
| 42 | Overlord Tapu Fini | 510/900 | 56,7% | 56,7% | 56,7% |
| 43 | Mewtwo Y | 496/900 | 55,1% | 54,9% | 55,3% |
| 44 | Overlord Earth Devil | 492/900 | 54,7% | 55,1% | 54,2% |
| 45 | Yveltal | 486/900 | 54,0% | 54,0% | 54,0% |
| 46 | Guzzlord | 479/900 | 53,2% | 53,1% | 53,3% |
| 47 | Xurkitree | 460/900 | 51,1% | 51,1% | 51,1% |
| 48 | Overlord Genesect | 456/900 | 50,7% | 50,7% | 50,7% |
| 49 | Ho-Oh | 450/900 | 50,0% | 50,2% | 49,8% |
| 50 | Overlord Zekrom | 430/900 | 47,8% | 47,8% | 47,8% |
| 51 | Overlord Reshiram | 412/900 | 45,8% | 46,9% | 44,7% |
| 52 | Diancie | 410/900 | 45,6% | 45,6% | 45,6% |
| 53 | Dark Mewtwo X | 378/900 | 42,0% | 41,8% | 42,2% |
| 54 | Raikou | 372/900 | 41,3% | 41,3% | 41,3% |
| 55 | Overlord Latias | 371/900 | 41,2% | 39,6% | 42,9% |
| 56 | Thundurus | 356/900 | 39,6% | 39,6% | 39,6% |
| 57 | Overlord Zoroark | 354/900 | 39,3% | 39,3% | 39,3% |
| 58 | Overlord Keldeo | 346/900 | 38,4% | 40,2% | 36,7% |
| 59 | Overlord Latios | 324/900 | 36,0% | 36,7% | 35,3% |
| 60 | Overlord Volcanion | 323/900 | 35,9% | 36,0% | 35,8% |
| 61 | Celebi | 320/900 | 35,6% | 22,4% | 48,7% |
| 62 | WarGreymon X — | 310/900 | 34,4% | 33,3% | 35,6% |
| 63 | Pheromosa | 306/900 | 34,0% | 34,0% | 34,0% |
| 64 | Regigigas | 289/900 | 32,1% | 31,3% | 32,9% |
| 65 | Kartana | 283/900 | 31,4% | 30,9% | 32,0% |
| 66 | Melmetal | 278/900 | 30,9% | 29,8% | 32,0% |
| 67 | Zeraora | 275/900 | 30,6% | 30,0% | 31,1% |
| 68 | Blacephalon | 267/900 | 29,7% | 29,1% | 30,2% |
| 69 | Overlord Shadow Lugia | 261/900 | 29,0% | 28,4% | 29,6% |
| 70 | Overlord Greninja | 250/900 | 27,8% | 27,8% | 27,8% |
| 71 | Lusamine Nihilego | 228/900 | 25,3% | 25,1% | 25,6% |
| 72 | Overlord Lunala | 220/900 | 24,4% | 24,0% | 24,9% |
| 72 | Victini | 220/900 | 24,4% | 24,4% | 24,4% |
| 74 | Magearna | 203/900 | 22,6% | 22,0% | 23,1% |
| 75 | Overlord Jirachi | 182/900 | 20,2% | 17,6% | 22,9% |
| 76 | Corviknight | 177/900 | 19,7% | 18,2% | 21,1% |
| 77 | Overlord Solgaleo | 175/900 | 19,4% | 18,9% | 20,0% |
| 78 | Marshadow | 168/900 | 18,7% | 18,7% | 18,7% |
| 79 | Necrozma Nguyệt thực | 153/900 | 17,0% | 16,7% | 17,3% |
| 80 | Necrozma Nhật thực | 139/900 | 15,4% | 15,1% | 15,8% |
| 81 | Nihilego | 132/900 | 14,7% | 14,4% | 14,9% |
| 82 | Overlord Charizard X | 130/900 | 14,4% | 14,4% | 14,4% |
| 83 | Overlord Cresselia | 113/900 | 12,6% | 7,6% | 17,6% |
| 84 | Buzzwole | 99/900 | 11,0% | 11,1% | 10,9% |
| 85 | Rayquaza | 90/900 | 10,0% | 10,0% | 10,0% |
| 86 | Tapu Bulu | 67/900 | 7,4% | 6,4% | 8,4% |
| 87 | Overlord Xerneas | 45/900 | 5,0% | 3,3% | 6,7% |
| 88 | Mesprit | 35/900 | 3,9% | 2,2% | 5,6% |
| 89 | Deoxys | 30/900 | 3,3% | 3,3% | 3,3% |
| 90 | Suicune | 10/900 | 1,1% | 1,1% | 1,1% |
| 91 | Entei | 0/900 | 0,0% | 0,0% | 0,0% |

## 3v3 giữa các đội trong catalog

Mỗi cặp đội có thứ tự chạy 50 seed (0–49). Ô = số trận đội ở hàng (phe công) thắng đội ở cột (phe thủ). Hết giới hạn: 0 trận.

| Công \ Thủ | Tam Long Paldea | Tam Long Unova | Tam Vương Galar | Tam Thần Necrozma | Song Thần Zygarde | Arceus Sáng Thế | Tổng thắng |
|---|---:|---:|---:|---:|---:|---:|---:|
| Tam Long Paldea (Miraidon · Koraidon · Archaludon) | — | 3 | 0 | 50 | 27 | 0 | 158/500 |
| Tam Long Unova (Black Kyurem · White Kyurem · Unova Kyurem) | 47 | — | 0 | 50 | 50 | 50 | 394/500 |
| Tam Vương Galar (Zacian Vua Kiếm · Zamazenta Vua Khiên · Eternatus) | 50 | 50 | — | 50 | 50 | 50 | 500/500 |
| Tam Thần Necrozma (Mega Necrozma · Necrozma Nhật thực · Necrozma Nguyệt thực) | 0 | 0 | 0 | — | 0 | 35 | 62/500 |
| Song Thần Zygarde (Zygarde Flare · Zygarde · Archaludon) | 25 | 0 | 0 | 50 | — | 40 | 235/500 |
| Arceus Sáng Thế (Arceus Sáng Thế · Mesprit · Ho-Oh) | 50 | 0 | 0 | 23 | 3 | — | 151/500 |
