# Khảo sát nền tảng cho Experz

Các liên kết dưới đây cố định phiên bản. Ba nhánh kiểm tra độc lập phần thu thập, trải nghiệm và giấy phép. Đã đọc mã và chạy kiểm tra trên dữ liệu mẫu trong bộ nhớ. Chưa thực thi mã hay bộ test của các dự án gốc. Các mô-đun Experz được viết riêng.

| Repo / commit | Kỹ thuật hay | Bằng chứng đã xem hoặc chạy | Giấy phép | Quyết định | Lý do |
|---|---|---|---|---|---|
| [AI KOL Wiki · ec1300d](https://github.com/nolimitkun/ai-kol-wiki/tree/ec1300dc05691bff508b38bcfaeebd931787ae0e) | Watchlist, người–video–chủ đề, lưu lý do bỏ qua | watchlist.yaml, CLAUDE.md, scripts/discover.py, fetch.py, lint.py, pages.yml, bảng bất đồng. 41/41 mốc khác nhau ở bài Deep Dive của Karpathy trùng mốc dòng transcript. Không thấy bộ test | Chưa thấy LICENSE | Tự triển khai | Lint gốc chỉ trả lỗi khi gãy link. Mốc hợp lệ chưa chứng minh đúng người nói |
| [PeopleREADMEs · c37df5a](https://github.com/muratcankoylan/peoplereadmes/tree/c37df5aabd9560b2d35da9cc4d868f1bde11f9fa) | Nguồn, evidence map, manifest, gói ngắn, đánh giá | persona.schema.json, evidence.py, exports/bundle.py, tests cho ingest, schema, exports, harness và [CI](https://github.com/muratcankoylan/peoplereadmes/actions/runs/29508596108). 12/12 đường dẫn manifest tồn tại, 9 heuristic mẫu chỉ có ID, tên và mô tả | MIT | Tự viết cơ chế đóng gói, bỏ giả giọng | Từng kỹ thuật cần liên kết thẳng đến bằng chứng |
| [Nuwa · f6bd92f](https://github.com/alchaincyf/nuwa-skill/tree/f6bd92f972c79cf40b967551170be16c8b2b0e51) | Nghiên cứu chia nhánh, phương pháp và giới hạn, kiểm tra độc lập | SKILL.md, research-playbook, quality_check.py, merge_research.py, srt_to_transcript.py, community-pr-check.yml, FIDELITY.md. Không thấy JSON Schema hay unit test riêng | MIT | Tự triển khai, bỏ mô phỏng con người | Regex gốc có thể coi năm là nguồn. Công cụ phụ đề bỏ timestamp |
| [askgraham · d3c7713](https://github.com/balewgize/askgraham/tree/d3c7713d427ae72e11c3c5c308f1c28e3b3936e1) | Lưu tiến độ, đọc theo lộ trình, dẫn đoạn, đánh giá truy xuất | essay-reader.tsx, path-view.tsx, citation-panel.tsx, models.py, retrieval.py, eval/runner.py, tests/test_retrieval.py. 10/40 câu qa.jsonl có nhãn đoạn. Không thấy CI | Chưa thấy LICENSE | Tự triển khai | Tìm kiếm tĩnh và dẫn đúng vị trí phù hợp với Pages |
| [ExpertLM · 1113510](https://github.com/techygarry/ExpertLM/tree/1113510522c597b5cc8a3f708a7781d5272c16ec) | Ánh xạ câu hỏi sang đoạn phát biểu | resolve_citations.py, extract_passages.py, workflows/ask.md, experts/huberman/videos.json. 395 ID riêng với URL trùng ID. Không thấy bộ test | MIT | Tự triển khai, bỏ ghép gần đúng và NotebookLM | Không bắt người dùng có tài khoản bên ngoài, tránh gán nhầm nguồn |

Không phân phối lại transcript hoặc corpus của các dự án. Nếu thêm mã MIT trong tương lai, giữ nguyên thông báo giấy phép và bản quyền. Xem [hướng dẫn GitHub về repo chưa cấp phép](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository).

## Quét ngược kho bài và video

Đối chiếu ngày 19/12/2026. Đã đọc mã, bài kiểm thử và workflow ở từng revision dưới đây. Cột bằng chứng phân biệt phần đã đọc với phần chạy trên máy Experz.

| Repo / commit | Kỹ thuật hay | Bằng chứng đã xem hoặc chạy | Giấy phép | Quyết định | Lý do |
|---|---|---|---|---|---|
| [Trafilatura · a127766](https://github.com/adbar/trafilatura/tree/a127766501e450eafaccfffdd8561ba577428d0c) | Tách nội dung chính và bảng, đọc sitemap và feed | trafilatura/sitemaps.py xử lý URL, feeds.py tìm liên kết, tests/feeds_tests.py kiểm RSS, Atom và loại gốc XML sai. CI tests.yml chạy pytest. Đã chạy gói PyPI 2.4.0 trên 112 bài, thu được 112 hash khác nhau và 532 đoạn | Apache-2.0 | Dùng extract cục bộ, tự viết bộ quét danh mục | Giữ quyền kiểm soát robots.txt, chuyển hướng, dung lượng và nguồn hợp lệ. Phiên bản PyPI dùng để chạy được ghi riêng với commit khảo sát |
| [yt-dlp · c5fa3f2](https://github.com/yt-dlp/yt-dlp/tree/c5fa3f291456b4ee6a4c04f002787515bd657630) | Tách danh mục video khỏi nội dung từng video | yt_dlp/extractor/youtube/_tab.py đọc grid và shelf, options.py có --flat-playlist, test/test_youtube_misc.py kiểm thời gian tương đối và trích xuất. core.yml gọi devscripts.run_tests. Không chạy yt-dlp | Unlicense cho mã chính | Tự triển khai nhận diện liên kết và video nhúng | Giữ ID chính tắc, nguồn phát hiện và hàng chờ transcript. Không tải phương tiện hay yêu cầu tài khoản |
| [feedparser · a22c552](https://github.com/kurtmckee/feedparser/tree/a22c5521cbb109871f1a2318948581901bd47e26) | Đọc feed có khai báo mã hóa bất nhất, dùng Last-Modified | feedparser/api.py parse, feedparser/http.py, fixture tests/encoding/http_application_atom_xml_charset_overrides_encoding.xml kiểm ưu tiên charset HTTP. test.yaml dùng tox. Không chạy feedparser | BSD-2-Clause cho mã và test | Giữ bộ đọc RSS/Atom nội bộ và HTTP có điều kiện | Tập nguồn hiện tại dùng XML UTF-8. Nguồn khác bảng mã cần xử lý riêng, tránh tự đoán văn bản |

### Đo độ phủ

Lần quét cục bộ ghi nhận 6.908 cặp hồ sơ và URL sau chuẩn hóa. Trong đó có 6.325 PR, 364 trang phỏng vấn từ kho bên thứ ba, 114 liên kết bài viết, 48 video, 23 tài liệu nghiên cứu, 18 liên kết slide và 16 trang nói chuyện. Một buổi có thể tạo nhiều loại URL. Một liên kết xuất hiện trên trang của tác giả chưa chứng minh họ là người nói. Riêng lịch sử PR của Ryan Lopopolo còn thiếu phần cũ hơn mốc 29/08/2019 vì không kiểm tra được robots.txt (HTTP 403). Con số này không bao gồm toàn bộ mạng xã hội.

Danh sách trên là đầu mối. [Thư viện](data/library.json) chỉ nhận liên kết đã đối chiếu để đọc, còn [sổ kiểm hoạt động](data/activity/NOTES.md) theo dõi phần đã có phân tích. Đếm bài, mốc và khoảng trống theo hồ sơ tại `coverage.json` sau khi build.
