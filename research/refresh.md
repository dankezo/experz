# Kiểm tra bài công khai ngày 20/12/2026

[Đợt bổ sung ngoài GitHub](../data/posts-refresh.json) có 28 bài của 7 người trong khoảng 20/11–20/12. Theo ngày ghi trên thẻ, 12 bài thuộc tuần 14–20/12. Đây là số bài mới đưa vào kho sau khi đối chiếu, không phải tổng lượng bài các tài khoản đã đăng. Ngày bài X tính theo UTC từ ID bài. Bài blog dùng ngày do nơi phát hành ghi.

Có 5 bài giữ đủ phần chữ, 16 đoạn mở đầu cắt tại dấu … và 7 tiêu đề hoặc nhãn chủ đề. Mỗi mục có bản dịch VI, ZH, ES, FR và RU cho đúng phần chữ đang hiển thị. Bài dài và phương tiện nhúng xem tại URL gốc. Bài [Grok Bot](https://x.com/elonmusk/status/2134430783687499789) được đối chiếu với ảnh chụp do chủ kho cung cấp. Bản gốc và năm bản dịch giữ cả hai đoạn, bao gồm cả điều kiện hòa vốn và quyền dùng dữ liệu huấn luyện.

## Nguồn và giới hạn

| Hồ sơ | Mục mới | Kiểm tra lần này |
| --- | ---: | --- |
| Alexandr Wang | 10 | Các bản phát hành Muse, gồm [mô hình mở Glimmer](https://x.com/alexandr_wang/status/2134033542409601057). Đối chiếu tác giả và từng ID với X. |
| George Hotz | 5 | [Mục lục](https://geohot.github.io/blog/) và [Atom](https://geohot.github.io/blog/feed.xml) khớp tiêu đề và ngày. Đã có bài ngày 01/12 nên không nhập lại. |
| Elon Musk | 4 | X và các đầu mối Hacker News. Một lần truy vấn chỉ mục hết thời gian. Giữ các permalink kiểm được, loại bài lặp và những phản hồi ngắn thiếu ngữ cảnh. |
| Lauren Tan | 3 | [Tài liệu dành cho agent](https://x.com/poteto/status/2128595523787431957), cách đánh giá và thuật ngữ về phát triển phần mềm. |
| Tibo Louis-Lucas | 3 | X, gồm [phỏng vấn khách hàng](https://x.com/tibo_maker/status/2127753359369162965). Loại quảng cáo bản tin lặp lại. [Bài blog ngày 17/12](https://www.tmaker.io/blog/tibo-s-blog) đã có trong kho. |
| Bill Gates | 2 | [Danh sách sách](https://www.gatesnotes.com/home/home-page-topic/reader/holiday-books-2026) có tên tác giả và ngày tương đối ba ngày trước khi kiểm. [Video cùng chủ đề](https://www.youtube.com/watch?v=8dbshqz1P1c) trên kênh đã xác minh ghi ngày 17/12. Hai liên kết là hai định dạng của cùng một danh sách. |
| Andrej Karpathy | 1 | [Mô phỏng bản đồ](https://x.com/karpathy/status/2125779541952246039). Mục mới nhất trên [Atom](https://karpathy.bearblog.dev/feed/) vẫn là HackerTube. |
| Anthony Fu | 0 | [Bluesky](https://bsky.app/profile/antfu.me) đã có bản phát hành skills ngày 15/12. |
| Jacky Zhao | 0 | [Bluesky](https://bsky.app/profile/jzhao.xyz) và [RSS](https://jzhao.xyz/index.xml) chưa cho thêm bài có ngày trong khoảng này. |
| Tim Berners-Lee | 0 | [Bluesky](https://bsky.app/profile/timbl.bsky.social) và [W3C](https://www.w3.org/People/Berners-Lee/) chưa cho thêm bài phù hợp. |
| Boris Cherny | 0 | Kiểm tra [Bluesky](https://bsky.app/profile/bcherny.bsky.social) và các URL X có trong Hacker News. |
| Linus Torvalds | 0 | Kiểm tra mục lục [LKML](https://lkml.iu.edu/hypermail/linux/kernel/) của 10 ngày gần nhất cho các thông báo phát hành Linux. |
| Mark Zuckerberg | 0 | [Zuckerberg Files](https://epublications.marquette.edu/zuckerberg_files_transcripts/) có đầu mối chưa đối chiếu được ngày và permalink gốc. Không suy từ ngày lưu vào thư viện. |
| Ryan Lopopolo | 0 | [Trang tác giả](https://hyperbo.la/) và tìm kiếm bài X chưa cho thêm URL đủ căn cứ. |
| Matt Deitke | 0 | [Trang cá nhân](https://mattdeitke.com/) và tìm kiếm bài X chưa xác nhận thêm bài mới. |
| Julia Evans | 0 | Giữ giới hạn [không nhập toàn văn tự động](../tools/README.md) của jvns.ca. Không quét tài khoản Bluesky này trong đợt quét năm tài khoản. |

## Cách đối chiếu

- [post_feeds.py](../tools/post_feeds.py) đọc đến hết phân trang của năm tài khoản Bluesky, tổng cộng 243 bài sau bộ lọc. Trong số này, 53 mục ngoài tuyển tập cũ đều nằm ngoài khoảng ngày cần bổ sung. [post_indexes.py](../tools/post_indexes.py) chỉ cung cấp đầu mối. Hai lượt quét chạy trong bộ nhớ để giữ hàng chờ hiện có.
- Với X, tìm URL từ chỉ mục web và [truy vấn Hacker News](../tools/post_x.py). Sau đó kiểm riêng qua oEmbed công khai của X. Chỉ nhận khi URL, ID bài, tài khoản tác giả và nội dung cùng khớp. Bản dịch giữ nguyên đích liên kết. Không dùng nội dung trang tổng hợp làm lời tác giả.
- Đã so URL với các tệp posts khác và kiểm cấu trúc bằng [validatePost](../scripts/posts.mjs). PR kỹ thuật trên GitHub được xử lý riêng. Số 0 ở bảng trên chỉ có nghĩa chưa thêm bài ngoài GitHub trong lần này. Không có quyền truy cập toàn bộ lịch sử hoặc bài không công khai.

## Bản tin sau khi gộp cả GitHub

Đã kiểm tra 11 tài khoản GitHub qua trường tác giả của PR. [18 PR được chọn](../data/posts-github.json) giữ tiêu đề gốc, bản dịch tiếng Việt, tác giả và ngày mở. Các cập nhật ghim phiên bản phụ thuộc và đổi máy chạy CI định kỳ của Ryan Lopopolo chưa được đưa vào đợt này. Những đề xuất gần nhau được chọn theo vấn đề kỹ thuật riêng.

Tính đến 20/12/2026 UTC, kho có 34 bài đăng từ 14/12 và 84 bài từ 21/11. Các số này chỉ tính Posts. Bản tin còn ghép thêm video và phát biểu có ngày. Tám người có bài đăng trong 7 ngày. Bốn hồ sơ dưới đây thiếu bài đăng mới trong 30 ngày. Chưa đủ bằng chứng kết luận họ ngừng đăng.

| Hồ sơ | Ngày bài gần nhất trong Posts |
| --- | --- |
| Mark Zuckerberg | 23/06/2026 |
| Ryan Lopopolo | 12/09/2026 |
| Matt Deitke | 15/10/2026 |
| Jacky Zhao | 25/10/2026 |

Workflow quét nguồn hằng ngày tạo bảng độ mới và danh sách chờ cho Dot. Sau khi biên tập và duyệt từng đợt qua PR, GitHub Pages mới có thêm nội dung. Thời điểm build, ngày đo lượt xem và ngày biên tập không thay thế ngày đăng gốc.
