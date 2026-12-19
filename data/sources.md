# Experz · Sổ kiểm nguồn

Đợt biên soạn ngày 18/12/2026 gồm 5 hồ sơ và 26 kỹ thuật. Mỗi kỹ thuật có một nguồn chính bằng tiếng Anh. Sáu bản đọc dùng chung ID và vị trí dẫn nguồn. Bản EN là bài biên soạn của Experz. Các bản VI, ZH, RU, FR và ES chuyển ngữ từ nội dung đó. Không bản nào là lời trích nguyên văn hay do nhân vật phê duyệt.

Các bước thực hành, giới hạn, bài tập và công cụ minh họa có thể do biên tập viên bổ sung. Khi dẫn lời một người, hãy mở mục nguồn của thẻ và kiểm tra phát biểu gốc. Ngày cập nhật bài và ngày xuất bản nguồn là hai mốc riêng. Giá trị `null` nghĩa là chưa xác định được ngày xuất bản.

## Elon Musk

Đối chiếu [ghi chú của Everyday Astronaut](https://everydayastronaut.com/starbase-tour-and-interview-with-elon-musk/) với [bản chép có phân vai](https://elonsfaq.org/i/t705r8ICkRw). Các mốc dẫn tới video Starbase phần 1 ngày 03/08/2021. Đây là quy trình Musk mô tả trong buổi phỏng vấn. Ví dụ về PDF, báo cáo và xuất bản là bài tập của Experz.

| Kỹ thuật | Đoạn kiểm |
| --- | --- |
| `question-requirements` | [15:56](https://www.youtube.com/watch?v=t705r8ICkRw&t=956s) · người chịu trách nhiệm cho yêu cầu, xem thêm [13:24](https://www.youtube.com/watch?v=t705r8ICkRw&t=804s) |
| `delete-before-optimizing` | [16:56](https://www.youtube.com/watch?v=t705r8ICkRw&t=1016s) · bỏ bước thừa rồi mới tối ưu |
| `shorten-cycle-time` | [21:22](https://www.youtube.com/watch?v=t705r8ICkRw&t=1282s) · rút ngắn chu kỳ sau ba bước trước |
| `automate-last` | [21:54](https://www.youtube.com/watch?v=t705r8ICkRw&t=1314s) · tự động hóa và kinh nghiệm từ Model 3 |
| `premium-first` | [Kế hoạch Tesla 02/08/2006](https://www.tesla.com/secret-master-plan) · đoạn giải thích giá thành ban đầu cao và chiến lược tiếp cận phân khúc cao cấp. Có thể đối chiếu [bản Tesla khu vực](https://www.tesla.com/fr_ma/secret-master-plan). |
| `factory-as-product` | [Kế hoạch Tesla 20/07/2016](https://www.tesla.com/master-plan-part-deux) · mục mở rộng các loại hình vận tải, đoạn về thiết kế nhà máy theo phiên bản. [Bản Tesla khu vực](https://www.tesla.com/en_sa/master-plan-part-deux) có cùng đoạn. Đây là định hướng được nêu năm 2016, chưa kiểm chứng mức tăng sản lượng. |

## Lauren Tan

Xác định người nói bằng [bản chép Latent Space](https://ulisten.ai/channels/latent-space/why-ai-agents-are-turning-into-bots-lauren-tan-matt-palmer_wyM8cSv85hk/transcript) và [bản chép OpenNash](https://podcasts.opennash.com/shows/latent-space/deep-dive-on-grok-bot-1-0-lauren-tan-matt-palmer-spacexsi-0a665d/). Mốc thời gian theo bản video, có thể lệch vài giây giữa các bản. Ngày 04/12/2026 là ngày phát hành tập podcast.

| Kỹ thuật | Đoạn kiểm |
| --- | --- |
| `decompose-and-track` | [Engineering Lead](https://grok.com/marketplace/bots/engineering-lead) ghi Lauren Tan là người tạo. Xem hai playbook decompose và chase cùng quy tắc thông báo. Trang không hiển thị ngày xuất bản. |
| `context-connectors` | [06:26](https://www.youtube.com/watch?v=wyM8cSv85hk&t=386s) · lấy ngữ cảnh qua kết nối dữ liệu. Quyền chỉ đọc và dữ liệu mẫu là giới hạn của bài thực hành. |
| `blind-skill-eval` | [25:53](https://www.youtube.com/watch?v=wyM8cSv85hk&t=1553s) · Tan bàn về thử loại bỏ kỹ năng để đo tác động. Việc giấu nhãn là gợi ý thực hành của Experz. |
| `cross-model-judge` | [26:58](https://www.youtube.com/watch?v=wyM8cSv85hk&t=1618s) · dùng giám khảo khác họ. Nhận xét về thiên vị là quan sát của Tan trong bối cảnh đó. |
| `lint-repeat-mistakes` | [AI Engineer CODE, 11/11/2026](https://ai.engineer/code/2026/talks/lauren-tan) · [01:16:41](https://www.youtube.com/watch?v=ZZ19zhYnDKY&t=4601s) trong bản phát trực tiếp ngày đầu. Tan đề xuất ngăn mẫu mã sai tái diễn rồi xử lý phần cũ. |

## Andrej Karpathy

Đọc [A Recipe for Training Neural Networks](https://karpathy.github.io/2019/04/25/recipe/) ngày 25/04/2019. Kiểm tra ID mục trong HTML. Khi trình duyệt không hỗ trợ đánh dấu đoạn chữ, hãy mở mục rồi tìm cụm từ ghi trong thẻ.

| Kỹ thuật | Đoạn kiểm |
| --- | --- |
| `inspect-training-data` | [Mục 1](https://karpathy.github.io/2019/04/25/recipe/#1-become-one-with-the-data) · quan sát mẫu và phân bố lớp |
| `check-initial-loss` | [Mục 2](https://karpathy.github.io/2019/04/25/recipe/#2-set-up-the-end-to-end-trainingevaluation-skeleton--get-dumb-baselines) · loss lúc khởi tạo. Kiểm tra tay với ba và mười lớp đồng xác suất. |
| `overfit-one-batch` | Mục 2 · huấn luyện lặp trên cùng một batch nhỏ, đối chiếu dự đoán với nhãn |
| `visualize-predictions` | Mục 2 · theo dõi dự đoán qua thời gian. Bài thực hành dùng tập kiểm định để dành tập kiểm tra cho lần đánh giá cuối. |
| `inspect-tokenization` | [Deep Dive into LLMs like ChatGPT, 05/02/2025](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=467s) · chương 07:47, [thao tác Tiktokenizer từ 12:19](https://www.youtube.com/watch?v=7xTGNNLPyMI&t=739s), thay khoảng trắng và chữ hoa ở 13:11–13:24. |

## Ryan Lopopolo

[Bài của Lopopolo trên OpenAI](https://openai.com/index/harness-engineering/) ngày 11/02/2026 kể lại kinh nghiệm của một đội phát triển. Đã kiểm tra các liên kết mục trong trang. Các công cụ bổ sung như ESLint minh họa cách áp dụng, không khẳng định đây là công cụ đội dùng.

| Kỹ thuật | Đoạn kiểm |
| --- | --- |
| `repo-map` | [Tài liệu trong repo](https://openai.com/index/harness-engineering/#we-made-repository-knowledge-the-system-of-record) · dùng AGENTS.md làm điểm vào |
| `browser-feedback` | [Khả năng quan sát ứng dụng](https://openai.com/index/harness-engineering/#increasing-application-legibility) · worktree, DOM, ảnh màn hình |
| `architecture-lints` | [Kiến trúc](https://openai.com/index/harness-engineering/#enforcing-architecture-and-taste) · hướng phụ thuộc, quy tắc lint và thông báo lỗi |
| `doc-gardening` | Cuối mục tài liệu trong repo · kiểm tra định kỳ và mở PR cập nhật |

## Boris Cherny

Đọc hai luồng qua Thread Reader và đối chiếu số thứ tự, tài khoản, thuộc tính HTML `data-tweet` và ngày UTC từ ID của từng bài. Thẻ trỏ tới từng bài X. Dùng bản đọc dưới đây nếu X yêu cầu đăng nhập.

| Kỹ thuật | Đoạn kiểm |
| --- | --- |
| `plan-first` | [02/01/2026 · ý 6](https://threadreaderapp.com/thread/2007179832300581177.html#tweet_7) · trao đổi trước khi sửa |
| `parallel-worktrees` | [31/01/2026 · ý 1](https://threadreaderapp.com/thread/2017742741636321619#tweet_2) · đa số đồng đội dùng worktree. Cherny nói bản thân dùng nhiều checkout. |
| `shared-claude-md` | [02/01/2026 · ý 4–5](https://threadreaderapp.com/thread/2007179832300581177.html#tweet_5) · quy ước chung trong Git và cập nhật lúc review |
| `verify-code` | [02/01/2026 · ý 13](https://threadreaderapp.com/thread/2007179832300581177.html#tweet_14) · cho Claude cách tự kiểm tra |
| `measure-agent-cost` | [Office Hours với Spotify](https://claude.com/customers/spotify-boris-office-hours#:~:text=how%20many%20tokens%20did%20it%20take) · lời Boris cuối phần ROI về đầu ra, token và thời gian. Cách tính trên từng kết quả được chấp nhận là bài tập của Experz. |
| `prototype-in-parallel` | [Office Hours với Spotify](https://claude.com/customers/spotify-boris-office-hours#:~:text=much%20more%20prototyping%20than%20I%20expected) · lời Boris ngay trước khi Niklas mô tả công cụ tạo mẫu nội bộ. Chỉ gán cho Boris kinh nghiệm dùng thời gian chạy nền để trao đổi với khách hàng và tạo mẫu. |

Hai thẻ Office Hours dùng bản chép có phân vai do Anthropic đăng. Trang không hiển thị ngày xuất bản nên trường ngày được để trống.

## Phạm vi kiểm tra

Đã đọc bài, mô tả sản phẩm, ghi chú và các đoạn chép có mốc thời gian. Chưa nghe lại toàn bộ video, chưa chạy thử quy trình của từng tác giả và chưa có người bản ngữ duyệt độc lập từng bản dịch. Bản chép bên thứ ba hỗ trợ định vị. Nếu nội dung khác nhau, ưu tiên đối chiếu bản ghi gốc trước khi cập nhật thẻ.
