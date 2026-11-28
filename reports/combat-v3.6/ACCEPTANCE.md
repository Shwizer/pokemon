# Nghiệm thu v3.6

**Diagnostic, chưa nghiệm thu.** Ranking và Global Sweep bị khóa. Battle Simulator 3v3 chạy chẩn đoán với 17 hồ sơ.

| Điều kiện | Kết quả |
| --- | --- |
| Node, Python, build tĩnh, Playwright | Đạt theo lần chạy ghi trong báo cáo hồi quy |
| Hồi quy 270 và 27.000 | Đạt về thực thi và tái lập, 0 timeout và 0 crash quan sát được |
| Alpha 2 ở hai quy mô | Khớp byte với checkpoint tại 270 và 27.000 trận |
| Đồng nhất Worker và engine trực tiếp | Đạt trong phép chạy Playwright với cùng hồ sơ, cấu hình và seed |
| Coverage xác nhận | 47/68 Full. 171/195 quy tắc Verified, 15 Model, 9 Blocked |
| Wipe và trận ngắn | Tái lập đủ 24 first-wipe và 186 cặp thay đổi diễn biến v3.4–v3.5. Xác định và kiểm thử nguyên nhân của 18 ca chuyển thành trận ngắn. Thời điểm đổi dấu chưa có bằng chứng game |
| Ngưỡng điều tra trận ngắn | Chưa đạt. Smoke 51,11%, hồi quy 41,56% |
| Công thức và tác động đến Ranking | Chưa đạt. Công thức F₀/r/k và hệ số công–thủ là mô hình. Thiếu quy tắc làm tròn, xác suất Chính xác/Né mặc định và cách gộp Bền/Né của Resonant |

Các phần còn Blocked gồm mức bạo kích “cao” theo chiêu, tương tác cướp/chuyển stat với phản, các ngoại lệ chính xác theo nội tại và một số nguồn kế thừa/trang bị thiếu dữ liệu. Các khoản Model gồm thời hạn Cosmic Power, thành phần Flash Cannon tự nhận, và thời điểm ưu tiên khi nhiều phản ứng đồng thời. [Coverage đầy đủ](COVERAGE.md) · [Ma trận nguồn và test](RULE_MATRIX.csv)
