# Kiểm tra trải nghiệm đọc và tìm lại bài

Ngày 20/12/2026 · Nhánh `codex/posts-studio` · Chrome trên Windows

## Đối chiếu theo việc người đọc muốn làm

| Người đọc muốn làm gì? | Trang tham khảo | Thay đổi trên Experz | Phần còn thiếu |
| --- | --- | --- | --- |
| Tìm lại một bài cũ giữa hàng trăm liên kết | [Elsewhere](https://simonwillison.net/elsewhere/) và [kho năm 2025](https://simonwillison.net/2025/) của Simon Willison cho phép duyệt theo thời gian và nhìn số lượng mục. | Posts giữ năm, nền tảng, từ khóa và số mục đã mở khi quay về. Lọc xong có số kết quả trên tổng trong kỳ. | Tìm trong Posts chỉ xét kỳ đang mở. Chia sẻ URL hiện chưa chuyển bộ lọc cho người khác. |
| Xem đúng lúc người nói đề cập một ý | [Bản chép của Lex Fridman](https://lexfridman.com/elon-musk-4-transcript/) đặt mốc bấm được ngay cạnh lời nói. | Tìm trên trang chủ hiện tên đoạn và mốc bấm được. Nếu chỉ có một đoạn khớp trong bài, ảnh bìa, tiêu đề, nút đọc và sao chép cho agent đều trỏ tới đoạn đó. | Độ phủ chỉ đến các chương đã biên tập. Tìm kiếm chưa đi qua mọi câu trong video. |
| Chọn nhanh bài đáng đọc | [DEV theo chủ đề AI](https://dev.to/t/ai) đưa tác giả, ngày đăng, nhãn và thời gian đọc ra danh sách. | Giữ tác giả và ngày trên thẻ. Thêm mốc và tên chương vào kết quả khớp để người xem biết vì sao thấy bài này. | Chưa ước tính thời gian đọc riêng cho phần phân tích. |
| So sánh nhiều quan điểm về một chủ đề | [AI KOL Wiki về đánh giá mô hình](https://nolimitkun.github.io/ai-kol-wiki/wiki/topics/evaluation-and-benchmarks/) tập hợp nhiều góc nhìn trong cùng một trang. | Có thể tìm theo chủ đề rồi mở đúng đoạn của từng người. | Nên thêm trang đối chiếu khi có ít nhất hai nguồn cùng giải quyết một câu hỏi với điều kiện so sánh rõ ràng. |

## Các lỗi đã tái hiện và kiểm tra sau sửa

| Thao tác | Trước | Sau |
| --- | --- | --- |
| Tibo → Learn → tài liệu gốc → xem thêm → mục 18 → Back ở 390 × 844 | Mất bộ lọc, còn 12 mục, cuộn từ 2754 về 589 px | Giữ bộ lọc, đủ 32 mục và trở lại 2754 px trên cùng bản dữ liệu. Kiểm thử tự động kiểm tra vị trí thẻ, cho phép sai số dưới 3 px. |
| Tibo → Posts → 2025 → mở bài → bấm tên Tibo | Chuyển sang Learn | Trở về Posts và mở đúng kho 2025. |
| Tìm “chuỗi cung ứng từ một đồ vật” → bấm 04:59 → Back | Phải tự tìm lại mốc trong video | Trình phát nhận giây 299. Quay về giữ được từ khóa. |
| Mở Posts của Mark trên điện thoại | Thẻ đầu tiên tụt sâu do trình duyệt cuộn khi đang tải | Ở chiều rộng 390 px, hàng tab nằm cách mép trên khoảng 12 px sau khi tải. |
| Lọc nền tảng ở 980 px | Nút cuối bị khuất bên phải | Bộ lọc xuống dòng trên máy tính. Điện thoại vẫn vuốt ngang được. |
| Mở X của Lauren và Facebook của Mark ở 375 px | X cao 360 px. Facebook yêu cầu 500 px trong vùng 313 px. | X tự điều chỉnh đến 656 px với bài đã thử. Khung Facebook rộng tối thiểu 350 px và cuộn ngang bên trong thẻ. Trang vẫn rộng 375 px. |
| Mở hồ sơ tiếng Pháp và tiếng Nga ở 320 px | Chữ cuối của Événements rơi xuống hàng riêng. Hai nút hồ sơ cao lệch nhau trong bản tiếng Nga. | Tên tab vừa một hàng và hai nút cao bằng nhau. |

## Phạm vi và cách kiểm tra lại

- Chạy `npm run build`, `npm test`, `python -m unittest discover -s tests`, `python tools/experz.py validate --dist dist`, `python tools/experz.py eval` và `node scripts/browser.mjs`.
- Kiểm tra trang chủ ở 6 ngôn ngữ × 6 độ rộng. Kiểm tra thêm hồ sơ Mark ở 320, 375, 768, 980 và 1440 px cho từng ngôn ngữ. Các ca đi sâu vào hành trình đọc dùng tiếng Việt.
- Kiểm tra thủ công bài nhúng X và Facebook với mạng thật trên Chrome. Trong kiểm thử tự động, dùng nội dung giả lập cho thông báo đổi chiều cao X và URL phát YouTube để kết quả không phụ thuộc mạng ngoài.
- Đây là kiểm tra kỹ thuật và đối chiếu giao diện. Chưa thử trên Safari iOS, Firefox hay thiết bị cảm ứng thật. Chưa đo thời gian hoàn thành nhiệm vụ với độc giả độc lập.
