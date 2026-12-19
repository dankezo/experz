# Sổ kiểm hoạt động công khai

Đợt kiểm tra ngày 19/12/2026 tập trung vào 12 hồ sơ dưới đây. Ưu tiên nguồn do chính tác giả, ban tổ chức hoặc đơn vị phát hành đăng. Đây là tuyển tập từ các nguồn tìm thấy công khai. Không có quyền truy cập toàn bộ lịch sử mạng xã hội của từng người.

| Hồ sơ | Bài viết | Phát biểu | Video | Mốc trong các bài đã phân tích |
| --- | ---: | ---: | ---: | --- |
| Lauren Tan | 11 | 3 | 4 | [04/12/2026 · pstack](https://github.com/cursor/plugins/pull/1422) |
| Ryan Lopopolo | 4 | 4 | 3 | [25/09/2026 · The Agent Factory](https://cloud.google.com/blog/topics/developers-practitioners/agent-factory-recap-agent-harnesses-shifting-left-and-autonomous-coding) |
| Boris Cherny | 4 | 3 | 3 | [15/12/2026 · CI](https://github.com/anthropics/sandbox-runtime/pull/902) |
| Elon Musk | 4 | 3 | 4 | [14/12/2026 · X](https://x.com/elonmusk/status/2132602904376680898) |
| Andrej Karpathy | 5 | 3 | 12 | [31/10/2026 · HackerTube](https://karpathy.bearblog.dev/hacker-tube/) |
| Bill Gates | 0 | 2 | 0 | [07/06/2007 · Harvard](https://news.harvard.edu/gazette/story/2007/06/remarks-of-bill-gates-harvard-commencement-2007/) |
| Mark Zuckerberg | 2 | 0 | 0 | [23/07/2024 · Meta](https://about.fb.com/news/2024/07/open-source-ai-is-the-path-forward/) |
| Alexandr Wang | 2 | 0 | 0 | [03/02/2020 · Scale](https://scale.com/blog/open-source-dataset-for-wintry-conditions) |
| Matt Deitke | 2 | 0 | 0 | [25/09/2024 · Molmo](https://arxiv.org/abs/2409.17146) |
| Tibo Louis-Lucas | 1 | 1 | 0 | [SaaS Club · chưa rõ ngày](https://saasclub.io/podcast/saas-distribution-channel-tibo-louis-lucas-tmaker/) |
| Linus Torvalds | 1 | 1 | 0 | [03/05/2016 · TED](https://www.youtube.com/watch?v=o8NPllzkFhE&t=902s) |
| Tim Berners-Lee | 2 | 0 | 0 | [07/2006 · Linked Data](https://www.w3.org/DesignIssues/LinkedData.html) |

## Cách đọc

Các cột trên chỉ đếm mục có phân tích theo loại nguồn. Bản ghi của một bài nói thuộc cột Phát biểu. Xem thêm [thư viện chưa ghi chú](../library.json) và [mục lục sự kiện](../appearances.json). Một sự kiện có thể dẫn đến nhiều phiên và một phiên có thể có nhiều diễn giả. Chỉ đếm từng lượt xuất hiện gắn với một nguồn của một người.

- Bài viết gồm bài chuyên môn, bài mạng xã hội, thuyết minh PR và tài liệu do tác giả công bố. Với bài X thiếu tiêu đề, dùng một đoạn ngắn trong bài để nhận diện. Ngày PR là ngày mở, chưa đủ để kết luận thay đổi đã phát hành.
- Phát biểu gồm phần hỏi đáp, phỏng vấn, thảo luận và tham luận, kể cả khi nguồn là bản ghi hội nghị. Mỗi nguồn chỉ được đếm một lần trong bảng trên. Bộ lọc Video còn cho phép xem các phát biểu đã xác nhận được bản ghi tương ứng.
- Mỗi bản ghi trong bảng có trang phân tích. Ghi chú theo mốc là diễn giải chọn lọc, có cả ví dụ biên tập. Mốc có thể là đầu chương. Không coi mọi câu trong cuộc phỏng vấn là lời nhân vật. Chỉ mục ghi rõ bản chép hoặc bản tóm lược được dùng. Một số trang chép lời tự động có thể gán nhầm người nói.
- Sáu bản ghi chú là gợi ý thực hành do Experz biên soạn. Khi có giá trị, trường `lesson` trỏ đến kỹ thuật cùng người gần nhất về chủ đề. Mỗi mục có nguồn riêng, có thể khác nguồn của bài học. Không suy ra tác giả đã dùng mọi ví dụ, công cụ hay quy tắc của bài học.
- Dùng ngày xuất bản trên trang liên kết, ngày buổi nói chuyện hoặc mốc UTC từ ID bài X. Giữ `null` khi không xác nhận được. Ngày của bản video có thể khác bản podcast. Số liệu tương tác, nếu có, thuộc đợt đo riêng.

## Phạm vi ghi chú ngày 18/12/2026

| Người | Bài phân tích | Bản ghi có thể mở trong bài | Ghi chú theo mốc |
| --- | ---: | ---: | ---: |
| Elon Musk | 11 | 7 | 39 |
| Lauren Tan | 13 | 5 | 36 |
| Andrej Karpathy | 20 | 15 | 102 |
| Ryan Lopopolo | 11 | 6 | 42 |
| Boris Cherny | 10 | 5 | 32 |

Đối chiếu từng phần với bản chép của 37 bản ghi, một bản ghi dựa trên tóm lược của Google Cloud. Ghi chú theo mốc là một phần của bài phân tích, không cộng vào số bài. Không coi số mốc là tỷ lệ thời lượng đã kiểm. Số liệu hiện hành do lệnh build xuất trong `coverage.json`.

Đợt quét [kênh Karpathy](https://www.youtube.com/@AndrejKarpathy/videos) tìm thấy 17 mục. Đã đưa 12 bài giảng và hướng dẫn vào kho, gồm cả 5 phần makemore. Năm video thử nghiệm hình ảnh Stable Diffusion chưa có bài học được trích. Ba bản ghi khác trong hồ sơ là phỏng vấn bên ngoài. Với video của các kênh tổ chức, cần xác nhận từng người nói trước khi thêm. Các bản ghi tìm được qua trang phỏng vấn nằm ở [recordings.json](../recordings.json).

## Lượt xuất hiện

- Danh sách lịch sử ghi cả hội nghị, tọa đàm, podcast và phiên hỏi đáp. Khi chỉ biết ngày phát hành, giao diện ghi rõ ngày đăng. Không biến sự kiện tương lai thành lịch sử nếu chưa có bằng chứng tham gia.
- Ngày diễn ra ở Harvard của Bill Gates lấy từ [bản phát biểu của trường](https://news.harvard.edu/gazette/story/2007/06/remarks-of-bill-gates-harvard-commencement-2007/). [Video của Harvard](https://www.youtube.com/watch?v=zPx5N6Lh3sw) được đăng lại năm 2013. Chưa ghép từng câu của bản viết với mốc video.
- Dùng [trang diễn giả của Lauren](https://www.no.lol/speaking/) và [lịch của Matt](https://mattdeitke.com/) để đối chiếu. Với các workshop chưa tìm thấy bản ghi đủ căn cứ, giữ đường dẫn chương trình hoặc công trình liên quan.
- Hai trang tổ chức công bố lịch sắp tới là [The Pragmatic Summit](https://www.pragmaticsummit.com/) và [Davos AI Summit](https://imaginationinaction.co/2701davos/speakers/sir-tim-berners-lee).

## Lưu ý kiểm chứng

**Elon Musk.** Đối chiếu bài X qua [bản lưu công khai](https://elonmuskarchive.org/posts/2132602904376680898). Với [thông báo của SpaceX](https://www.spacex.com/updates#xai-joins-spacex), giữ liên kết tới mục cụ thể vì trang chứa nhiều thông báo.

**Andrej Karpathy.** Với repo GitHub dùng ngày tạo kho. Nội dung README có thể được sửa sau ngày đó. Ghi chú là diễn giải của Experz.

**Lauren Tan.** Đối chiếu PR với tài khoản GitHub `poteto`. Bài React Compiler ghi cả ba tác giả. Nguồn X ngày 19/08 được đối chiếu qua [bản lưu bài viết](https://pstack.ganhai.cloud/en/from-poteto/shipped-1000-prs-zh/). Mốc bài nói ngày 21/09 dựa vào [bản chép lại](https://www.textpurr.com/transcript/how-i-shipped-2000-prs-last-month-trusting-ai-agentsgrok-botlauren-tan) và [mục lục phỏng vấn](https://poteto.fyi/en/interviews/). Tiêu đề bản đăng lại có con số khác bài X nên không dùng con số này làm bằng chứng năng suất. Video Latent Space đăng 03/12, bản podcast ghi 04/12. Trang Engineering Lead không ghi ngày.

**Ryan Lopopolo.** Bài OpenAI tháng 2 và buổi phỏng vấn Google Cloud tháng 9 mô tả hai giai đoạn công việc khác nhau. Ba bài cá nhân lấy từ [blog tác giả](https://hyperbo.la/w/). Mốc 03:19 của [ghi chú Berkeley](https://berkeley-agentic-ai-summit-2026.peteraim.com/talk/sat-plenary/panel--future-of-software-engineering.html) vượt thời lượng 03:05:30 của bản YouTube tìm thấy. Đã bỏ mốc và bản nhúng không khớp. Video AI Engineer đã đối chiếu [dữ liệu chép lời của ban tổ chức](https://ai.engineer/api/data/transcript?format=json&slug=harness-engineering). Buổi AI Native Dev có [bản chép tại Tessl](https://tessl.io/registry/ainativedev/latest-aidevcon-speakers-london-2026/files/talk-lopopolo-harness-engineering-humans-steer-agents-execute/transcript.md). Tập Agent Factory dùng bài tổng kết có mốc của Google Cloud.

**Boris Cherny.** Đối chiếu hai luồng X với [bản ngày 02/01](https://threadreaderapp.com/thread/2007179832300581177.html) và [bản ngày 31/01](https://threadreaderapp.com/thread/2017742741636321619). Tách quy trình của nhóm khỏi thói quen cá nhân. Hai trang Office Hours không ghi ngày phát hành. Chỉ lấy nội dung từ lượt nói của Boris trong bản chép.

Đã kiểm tra cấu trúc và liên kết nội bộ bằng mã. Chưa phát lại toàn bộ video hoặc kiểm định độc lập tất cả các bản dịch. Các mốc do nền tảng hoặc bên chép lại cung cấp có thể lệch vài giây.

**Đợt 19/12/2026.** Các bài mới của [Jacky Zhao](https://jzhao.xyz/thoughts/craft), [Anthony Fu](https://antfu.me/talks), [Julia Evans](https://jvns.ca/talks/) và [George Hotz](https://geohot.github.io/blog/) có bài viết của tác giả làm nguồn. Các bản ghi bổ sung nằm trong thư viện chờ đối chiếu lời thoại. Bài của Zhao về tự kiểm thử ghi công đồng tác giả. Chỉ xếp vào danh sách sự kiện khi có bằng chứng cho buổi nói chuyện hoặc phỏng vấn.

**Bài về cụm GPU.** Phần liên hệ Starlink với phần mềm mạng lấy từ đoạn 16:22 tại [TomorrowX](https://www.elonmuskarchive.org/video/tomorrowx-summit-2026-11). Experz minh họa bằng [DDP trong PyTorch](https://docs.pytorch.org/docs/2.16/notes/ddp.html). Giả định tổng số mẫu cố định, thời gian tính giảm một nửa trên hai GPU, cùng đơn giá và chỉ tính thời gian chờ chưa trùng với tính toán.
