# EXPERZ

Kho kỹ thuật có thể đọc trên điện thoại hoặc tra cứu từ một agent. Mỗi thẻ có bài toán, ba bước, giới hạn, bài tập và liên kết đến đoạn nguồn. Hồ sơ do Experz biên soạn độc lập.

[Đọc trên GitHub Pages](https://dankezo.github.io/experz/) · [Sổ kiểm nguồn](data/sources.md) · [CLI và pipeline](tools/README.md) · [Hướng dẫn Dot](DOT.md) · [Khảo sát repo gốc](RESEARCH.md)

## Khám phá

- [Tin nóng](https://dankezo.github.io/experz/#news) xếp riêng điểm Hacker News và lượt xem YouTube. Chọn 90 ngày, một năm hoặc toàn bộ theo ngày đăng. Điểm và lượt xem là số tích lũy tại ngày đo. Mở **Mới đăng** để xem cả các mục chưa có số liệu.
- Trong hồ sơ, chọn **Bài đăng**, **Phát biểu** hoặc **Video** để đọc ghi chú, mở nguồn gốc và tìm kỹ thuật của cùng tác giả. [Sổ kiểm hoạt động](data/activity/NOTES.md) ghi phạm vi và những mốc còn thiếu.
- Nút **Agent** chép hướng dẫn, ngữ cảnh và liên kết nguồn của thẻ đang đọc. Lấy dữ liệu trực tiếp qua `activity.json`, `people/{id}/activity.json` hoặc theo dõi `activity.xml`.

## Chạy trên máy

Dùng Node 24 và Python 3.12.

```sh
npm ci
python -m pip install -r tools/requirements.txt
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

Mở http://127.0.0.1:4321/. Dùng `npm run dev` khi sửa UI. Chạy preview để có đầy đủ tệp Markdown, JSON và RSS. Form mặc định gửi đến hàng chờ thật. Đặt `PUBLIC_EXPERZ_API` thành URL Worker cục bộ để thử form.

## Dùng với agent

```sh
python tools/experz.py search "nhãn sai trước khi huấn luyện" --lang vi
python tools/experz.py get inspect-training-data --lang en
python tools/experz.py sync --lang zh
```

Tra cứu theo từng ngôn ngữ qua `llms.txt`, `manifest.json` và `index/{lang}/search.json`. Bản phát hành kèm hash SHA-256 cho mỗi kỹ thuật. Các gói ngắn trong `people/{id}/context.{lang}.md` trỏ về bài đầy đủ. Tải `techniques/{id}.json` để xem trạng thái bản dịch, hash phiên bản và bằng chứng. Mỗi phiên bản Git tái tạo được bộ tài liệu tương ứng.

Tách ngày nguồn và ngày biên tập. Bản EN đầu tiên là diễn giải có kiểm nguồn. Những bản dịch lỗi thời tự chuyển về ngôn ngữ gốc. Xem nguồn trước khi viện dẫn hoặc đưa ra khuyến nghị.

## Kiểm tra trước khi merge

```sh
npm test
python -m unittest discover -s tests -v
python tools/experz.py validate --dist dist
python tools/experz.py eval
npx playwright install chromium
node scripts/browser.mjs
```

Đặt cùng `BASE_PATH=/experz/` khi build và kiểm tra trình duyệt để mô phỏng Pages. Mỗi PR chạy lại kiểm định. Merge vào main kích hoạt xuất bản. Dùng revert PR để khôi phục phiên bản trước.

GitHub Actions quét watchlist lúc 06:17 giờ Bangkok hằng ngày. Tải artifact discovery-review để kiểm tra ứng viên mới và health.json. Cache chứa dấu vân tay công khai và có thể hết hạn. Thay đổi hash chỉ là tín hiệu cần đọc lại. Trang chặn bot được ghi là chưa kiểm chứng. Quét không sử dụng API mô hình. Agent hiện có thực hiện nghiên cứu, dịch và mở PR khi được giao việc.

Sau khi merge, workflow Pages chạy thêm lúc 06:35 giờ Bangkok để cập nhật số đo của những liên kết đã duyệt. Nội dung mới vẫn qua PR. Xem [cách đo](tools/README.md#số-đo-công-khai).

## Hạ tầng

Website tĩnh chạy trên Pages. Cloudflare Worker giữ riêng hàng chờ D1. Bí mật chỉ có trong Worker và máy biên tập, không chuyển vào GitHub Actions. Tài khoản D1 không cần cho thao tác đọc. Cấu hình cài đặt và đổi khóa nằm ở [worker/README.md](worker/README.md).

Hồ sơ dùng [ảnh minh họa pixel và linh vật](ART.md). Các tác giả và tổ chức được nhắc tới giữ quyền đối với nguồn của họ.
