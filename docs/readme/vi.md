[![Experz · Học cách chuyên gia giải quyết vấn đề](../media/experz.png)](https://dankezo.github.io/experz/vi/)

<p align="center"><a href="../../README.md">English</a> · <strong>Tiếng Việt</strong> · <a href="zh.md">中文</a> · <a href="fr.md">Français</a> · <a href="ru.md">Русский</a> · <a href="es.md">Español</a> · <a href="fil.md">Filipino</a> · <a href="th.md">ไทย</a> · <a href="ja.md">日本語</a> · <a href="ko.md">한국어</a></p>

# Experz

**Tìm theo bài toán. Xem chuyên gia đã xử lý thế nào. Đối chiếu với tài liệu gốc.**

Experz là wiki độc lập tập hợp các bài nói chuyện, bài viết và phương pháp làm việc trong công nghệ, tài chính, kinh doanh và y tế. Người đọc có thể mở đúng đoạn cần xem trong video. Agent có thể lấy cùng dẫn chứng ấy từ một tệp nhỏ có ghi phiên bản.

[Khám phá wiki](https://dankezo.github.io/experz/vi/) · [▶ Xem trailer 32 giây · EN](https://dankezo.github.io/experz/media/) · [Bài đăng mới](https://dankezo.github.io/experz/vi/#news) · [Hướng dẫn cho agent](https://dankezo.github.io/experz/llms.txt) · [Báo cáo độ phủ nguồn](../../research/video-backlog.md)

## Thử với một bài toán thực tế

| Câu hỏi | Bắt đầu từ đâu? |
| --- | --- |
| Vì sao mô hình hay nhầm hai lớp? | [Kiểm tra một mẫu trước khi huấn luyện](https://dankezo.github.io/experz/vi/#lesson/inspect-training-data) rồi đối chiếu nhãn với dữ liệu thực tế. |
| Kiểm thử theo kịch bản dễ bỏ sót lỗi giao diện nào? | [Nghe Lauren Tan ở 36:08](https://dankezo.github.io/experz/vi/#original/tan-palmer-factory/2168) rồi áp dụng kiểm thử dựa trên thuộc tính cho một ô tìm kiếm. |
| Lắp thêm GPU thứ hai có đáng tiền không? | [Thay đổi thời gian chờ](https://dankezo.github.io/experz/vi/#read/musk-tomorrowx-training) rồi so sánh số ảnh xử lý mỗi giây với chi phí cho mỗi ảnh. |

Mở hồ sơ để xem bài học, bài đăng, các mốc sự nghiệp và sự kiện. Chọn **Sao chép cho agent** để gửi kèm ngữ cảnh của nguồn đang đọc. Nếu video bị chặn phát trên trang, hãy dùng liên kết đến kênh đăng.

## Lấy một kỹ thuật

Mở [danh mục phiên bản](https://dankezo.github.io/experz/manifest.json), tìm trong [chỉ mục theo ngôn ngữ](https://dankezo.github.io/experz/index/en/search.json) rồi tải [kỹ thuật cần dùng](https://dankezo.github.io/experz/techniques/inspect-training-data.json). Kiểm tra phiên bản, nguồn gốc và giới hạn áp dụng trước khi sử dụng.

Sau khi dựng trang trên máy, chạy các lệnh này từ thư mục gốc của repo.

```sh
python tools/experz.py search "inspect training data" --lang en
python tools/experz.py get inspect-training-data --lang en
python tools/experz.py study --id tan-judges
```

Khi tra cứu video, hãy bắt đầu từ [chỉ mục bản chép lời của từng người](https://dankezo.github.io/experz/people/lauren-tan/transcript-sources.json). Chỉ biết video có phụ đề thì chưa đủ để xác nhận diễn giả đã nói gì. Nếu thiếu bằng chứng, hãy nêu rõ còn thiếu phần nào.

## Chạy trên máy

Dùng **Node.js 24** và **Python 3.12**.

```sh
npm ci
python -m pip install -r tools/requirements.txt
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

Mở [trang cục bộ](http://127.0.0.1:4321/vi/). Dùng `npm run dev` khi sửa giao diện. Bản dựng để xuất bản tạo thêm các tệp Markdown, JSON và RSS. Trước khi thử gửi đề xuất, đặt `PUBLIC_EXPERZ_API` thành URL của Worker chạy trên máy. Theo mặc định, biểu mẫu gửi yêu cầu đến hàng chờ thật.

<details>
<summary><strong>Kiểm tra trước khi mở pull request</strong></summary>

```sh
npm test
python -m unittest discover -s tests -v
python tools/experz.py validate --dist dist
python tools/experz.py eval
npx playwright install chromium
node scripts/browser.mjs
```

Đặt `BASE_PATH=/experz/` khi dựng trang và khi kiểm thử trên trình duyệt để dùng cùng đường dẫn với GitHub Pages.

</details>

## Ngôn ngữ và nguồn tư liệu

Giao diện hỗ trợ tiếng Anh, Việt, Trung, Pháp, Nga, Tây Ban Nha, Filipino, Thái, Nhật và Hàn. Các gói kỹ thuật có sáu ngôn ngữ đầu tiên. Bài phân tích dài chủ yếu được viết bằng tiếng Việt. Một số mục hiển thị bản gốc khi chưa có bản dịch.

Mỗi ngày, hệ thống quét các nguồn công khai và đưa mục mới vào hàng chờ duyệt. Muốn giới thiệu một người, hãy mở wiki và gửi một liên kết công khai. Một bài viết cũng đủ nếu có điều hữu ích để học. Biên tập viên kiểm tra tác giả và dẫn chứng trước khi xuất bản qua pull request.

Experz tự biên soạn từng hồ sơ. Việc một người có mặt ở đây không có nghĩa là họ xác nhận hay bảo trợ hồ sơ. Quyền đối với tác phẩm gốc thuộc về từng chủ sở hữu.

[Quy trình dữ liệu](../../tools/README.md) · [Đối chiếu bản chép lời](../../tools/TRANSCRIPTS.md) · [Quy trình với Dot](../../DOT.md) · [API đề xuất](../../worker/README.md) · [Khảo sát dự án](../../RESEARCH.md) · [Minh họa](../../ART.md)
