# EXPERZ

Kho kỹ thuật có thể đọc trên điện thoại hoặc tra cứu từ một agent. Mỗi thẻ có bài toán, ba bước, giới hạn, bài tập và liên kết đến đoạn nguồn. Hồ sơ do Experz biên soạn độc lập.

[Đọc trên GitHub Pages](https://dankezo.github.io/experz/) · [Sổ kiểm nguồn](data/sources.md) · [CLI và pipeline](tools/README.md) · [Hướng dẫn Dot](DOT.md) · [Khảo sát repo gốc](RESEARCH.md)

## Khám phá

- Duyệt tối đa ba hàng chuyên gia trên trang chủ. Vuốt ngang, bấm mũi tên hoặc dùng phím trái/phải khi vùng thẻ có tiêu điểm. Lọc theo chủ đề để thu gọn kết quả.
- Bài [GPU](https://dankezo.github.io/experz/#read/musk-tomorrowx-training) có biểu đồ thử thời gian chờ đồng bộ. Bản Markdown ghi cả cách tính và giả định. Mục đọc tiếp nối các bài cùng vấn đề, kể cả của tác giả khác.
- [Tin nóng](https://dankezo.github.io/experz/#news) xếp riêng điểm Hacker News và lượt xem YouTube. Chọn 90 ngày, một năm hoặc toàn bộ theo ngày đăng. Điểm và lượt xem là số tích lũy tại ngày đo. Mở **Mới đăng** để xem cả các mục chưa có số liệu.
- Hồ sơ có ba mục **Learn**, **Tiểu sử** và **Sự kiện**. Trong Learn, tìm theo vấn đề hoặc lọc bài đăng, phát biểu, video và slide. Tài liệu chưa có ghi chú nằm cuối danh sách. Sự kiện cho phép chọn năm và lọc bản ghi. Trang chủ và hồ sơ làm nổi sự kiện gần nhất. Lịch dùng tuần từ thứ Hai đến Chủ nhật tại nơi tổ chức. Chỉ hiện “Đang diễn ra” khi có cả giờ bắt đầu và kết thúc đã xác nhận. Nếu thiếu giờ kết thúc, sự kiện hiện đến hết ngày tại địa điểm tổ chức. Bấm robot ở trang chủ để mở một thông tin theo ngôn ngữ đang dùng. Nút loa đọc “Wow!” khi trình duyệt hỗ trợ. [Sổ kiểm hoạt động](data/activity/NOTES.md) ghi phạm vi và những mốc còn thiếu.
- Nút **Sao chép cho agent** chép hướng dẫn, ngữ cảnh và liên kết nguồn của thẻ đang đọc. Lấy dữ liệu trực tiếp qua `activity.json`, `people/{id}/activity.json` hoặc theo dõi `activity.xml`.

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
python tools/experz.py study "đạo hàm" --person andrej-karpathy --top 3
python tools/experz.py study --id tan-judges
```

Tra cứu theo từng ngôn ngữ qua `llms.txt`, `manifest.json` và `index/{lang}/search.json`. Bản phát hành kèm hash SHA-256 cho mỗi kỹ thuật. Các gói ngắn trong `people/{id}/context.{lang}.md` trỏ về bài đầy đủ. Tải `techniques/{id}.json` để xem trạng thái bản dịch, hash phiên bản và bằng chứng. Mỗi phiên bản Git tái tạo được bộ tài liệu tương ứng.

Tách ngày nguồn và ngày biên tập. Bản EN đầu tiên là diễn giải có kiểm nguồn. Những bản dịch lỗi thời tự chuyển về ngôn ngữ gốc. Xem nguồn trước khi viện dẫn hoặc đưa ra khuyến nghị.

## Từ video đến bài học

[Một mốc trong cuộc trò chuyện của Lauren Tan](https://dankezo.github.io/experz/#read/tan-judges/1618) mở thẳng bài đọc kèm trình phát. Thử chuyển mốc để đổi ghi chú và liên kết. Nút sao chép kèm đoạn đang chọn. [Tiểu sử theo giai đoạn](https://dankezo.github.io/experz/#person/lauren-tan/8) cho phép tra từng mốc kèm nguồn. YouTube có thể yêu cầu đăng nhập hoặc chặn nhúng. Khi ấy dùng liên kết YouTube ngay dưới khung phát.

Mỗi hồ sơ chia theo những lần đổi hướng học tập, công việc hoặc công nghệ. Trong `people/{id}/profile.json`, `life.phases[].from` là chỉ số của mốc đầu tiên trong `life.events`, bắt đầu từ 0 và kết thúc trước giai đoạn kế. Mỗi mốc ghi sự kiện, hệ quả và nguồn. Bài đăng và bản sửa nhỏ nằm trong thư viện bài đọc.

Trang đọc ưu tiên nội dung của nhà xuất bản. Trình duyệt tải phần mô tả PR, README, Gist hoặc phần văn bản của bài khi nguồn hỗ trợ. Hình trong Markdown mở qua liên kết. Một số nguồn dùng trình phát hoặc chuyển sang trang gốc. Nút dịch ngoài chỉ mở dịch vụ khi người đọc bấm. Khi trình duyệt hỗ trợ dịch trên thiết bị, gói ngôn ngữ có thể cần tải lần đầu.

Bốn bản dịch VI cho phần mô tả PR có phiên bản riêng trong `data/editions.json`. Trước khi hiển thị, đối chiếu SHA-256 của nội dung gốc UTF-8 đã bỏ bình luận HTML, ký tự CR và khoảng trắng hai đầu. Khi nguồn đổi, giao diện ẩn bản dịch cũ. Agent tra trường `translation` trong `studies/index.json` và cần kiểm tra lại hash trước khi dùng.

Phần phân tích, ví dụ, tiểu sử dài và ghi chú theo mốc có bản gốc VI, được đánh dấu trong cả sáu giao diện. Ghi chú ngắn của mỗi nguồn có sáu bản. Tìm theo đoạn trong `studies/index.json`, lấy `studies/{id}.md` hoặc truyền `--id ID --version VERSION` để kiểm SHA-256 và phiên bản. Xem danh sách công trình và nguồn nghề nghiệp ở `people/{id}/profile.json`. `coverage.json` chỉ thống kê nội dung đã xuất bản.

Lệnh `python tools/video_queue.py` đối chiếu danh sách đã phát hiện với ID từng video và tiến độ đọc cục bộ. Xem `.experz/video-queue.json` hoặc artifact discovery-review. Trạng thái verify_identity cần kiểm tra đúng người xuất hiện trong video trước khi trích. Dùng [công cụ đọc transcript](tools/TRANSCRIPTS.md) để kiểm từng gói, gắn người nói và phát hiện đoạn thay đổi. Một video đã có ghi chú vẫn có thể còn nhiều đoạn chưa đọc.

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

GitHub Actions quét watchlist lúc 06:17 giờ Bangkok hằng ngày. Quét bổ sung 27 danh mục lịch sử theo [hướng dẫn](tools/README.md). Tải artifact discovery-review để kiểm tra ứng viên mới và health.json. Cache chứa dấu vân tay công khai và có thể hết hạn. Thay đổi hash chỉ là tín hiệu cần đọc lại. Trang chặn bot được ghi là chưa kiểm chứng. Quét không sử dụng API mô hình. Agent hiện có thực hiện nghiên cứu, dịch và mở PR khi được giao việc.

Sau khi merge, workflow Pages chạy thêm lúc 06:35 giờ Bangkok để cập nhật số đo của những liên kết đã duyệt. Nội dung mới vẫn qua PR. Xem [cách đo](tools/README.md#số-đo-công-khai).

## Hạ tầng

Website tĩnh chạy trên Pages. Cloudflare Worker giữ riêng hàng chờ D1. Bí mật chỉ có trong Worker và máy biên tập, không chuyển vào GitHub Actions. Tài khoản D1 không cần cho thao tác đọc. Cấu hình cài đặt và đổi khóa nằm ở [worker/README.md](worker/README.md).

Hồ sơ dùng [ảnh minh họa pixel và linh vật](ART.md). Các tác giả và tổ chức được nhắc tới giữ quyền đối với nguồn của họ.
