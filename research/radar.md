# 40 người đáng tìm hiểu tiếp cho Experz

Đối chiếu ngày 20/12/2026 với 16 hồ sơ hiện có. Mỗi câu in đậm là đề bài do Experz gợi ý. Mở nguồn bên dưới để xem điều tác giả hoặc nhóm thực sự công bố.

Đợt đầu ưu tiên những bài có thể tự thử, có nguồn gốc rõ và bổ sung chủ đề còn thiếu. Muốn học theo cặp, thử đọc **Huy và Phạm Kim Long** để phân biệt cách gõ với cách lưu chữ, **Daniel Stenberg và Katie Moussouris** để theo một báo cáo từ lúc tiếp nhận đến lúc công bố, hoặc **Keller Jordan và Tri Dao** để nối kết quả huấn luyện với những gì xảy ra trên GPU.

[Danh sách JSON cho Dot](radar.json) có 36 hồ sơ GitHub và 18 tài khoản X do chủ hồ sơ khai trên GitHub. Đây là đầu mối nghiên cứu. Với tài liệu của nhóm, hãy kiểm tra tên tác giả và phần đóng góp trước khi ghi công từng kỹ thuật cho một người. Các đề bài chưa qua bước biên tập và duyệt hồ sơ.

## Ưu tiên đợt đầu

### 1. Mario Zechner · Agent

**Một agent sửa mã thật sự cần bao nhiêu công cụ? Thử bỏ từng công cụ và ghi chỗ nó mắc kẹt.**

Nhật ký xây Pi, từ cách chọn công cụ đến việc kiểm soát ngữ cảnh.

[Nguồn](https://mariozechner.at/posts/2025-11-30-pi-coding-agent/) · [GitHub @badlogic](https://github.com/badlogic) · [X @badlogicgames](https://x.com/badlogicgames)

### 2. Daniel Stenberg · Bảo mật

**Vì sao nhận nhiều báo cáo hơn lại làm đội bảo trì chậm hơn? Đếm giờ xác minh trên mỗi lỗi có thật.**

Tác giả curl kể lại quyết định dừng chương trình thưởng báo lỗi.

[Nguồn](https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/) · [GitHub @bagder](https://github.com/bagder)

### 3. Keller Jordan · AI

**Kỷ lục huấn luyện nhanh hơn có so được với lượt chạy của bạn? Kiểm tra ngưỡng loss và số GPU trước khi so giây.**

Bảng kết quả huấn luyện của nhiều người, có phần cứng, mục tiêu và mã để đối chiếu.

[Nguồn](https://github.com/KellerJordan/modded-nanogpt) · [Đối chiếu](https://kellerjordan.github.io/posts/muon/) · [GitHub @KellerJordan](https://github.com/KellerJordan)

### 4. Huy (huytd) · Tiếng Việt

**Sau khi gõ sai dấu rồi xóa một phím, bộ gõ cần khôi phục những gì?**

GõKey là bộ gõ tiếng Việt cho macOS. Có thể lần từ một chữ đến mã xử lý phím.

[Nguồn](https://github.com/huytd/goxkey) · [Đối chiếu](https://huy.rocks/) · [GitHub @huytd](https://github.com/huytd)

### 5. Emil Kowalski · Giao diện

**Vì sao cùng một menu mà một bản có vẻ phản hồi nhanh hơn? So điểm xuất phát, độ trễ và quãng di chuyển.**

Các cặp tương tác đặt cạnh nhau giúp người học tự thấy khác biệt.

[Nguồn](https://emilkowal.ski/ui/train-your-judgement) · [Đối chiếu](https://emilkowal.ski/ui/7-practical-animation-tips) · [GitHub @emilkowalski](https://github.com/emilkowalski) · [X @emilkowalski](https://x.com/emilkowalski)

### 6. William Woodruff · Bảo mật

**Làm sao cho phép một quy trình CI phát hành đúng gói mà không phải giữ mã truy cập dài hạn?**

Bài giới thiệu Trusted Publishing của PyPI giải thích cách kho gói xác nhận danh tính dịch vụ phát hành.

[Nguồn](https://blog.pypi.org/posts/2023-04-20-introducing-trusted-publishers/) · [GitHub @woodruffw](https://github.com/woodruffw)

### 7. Dhravya Shah · AI

**Nếu hôm qua người dùng đổi ý, hệ thống nhớ được sở thích mới hay chỉ lặp lại câu cũ?**

Từ Supermemory đến MemoryBench của nhóm. Cần phân biệt vai trò sáng lập với tác giả từng thử nghiệm.

[Nguồn](https://supermemory.ai/about/) · [Đối chiếu](https://github.com/supermemoryai/memorybench) · [GitHub @Dhravya](https://github.com/Dhravya) · [X @dhravyashah](https://x.com/dhravyashah)

### 8. Tri Dao · AI

**Một phép tính chưa xong thì có thể chuẩn bị dữ liệu cho phép kế tiếp ở đâu? Vẽ lại một vòng làm việc của GPU.**

Bài của nhóm FlashAttention-3 cho thấy cách xếp chồng các công đoạn trên GPU Hopper.

[Nguồn](https://tridao.me/blog/2024/flash3/) · [GitHub @tridao](https://github.com/tridao)

## AI và agent

### 9. Simon Willison · Agent

**Làm sao biết bài kiểm thử vừa viết thật sự bắt được lỗi ban đầu?**

Hướng dẫn dùng chu trình kiểm thử đỏ rồi xanh khi giao việc cho agent.

[Nguồn](https://simonwillison.net/guides/agentic-engineering-patterns/red-green-tdd/) · [GitHub @simonw](https://github.com/simonw) · [X @simonw](https://x.com/simonw)

### 10. Hamel Husain · AI

**Hai người chấm còn chưa đồng ý thì sửa lời nhắc của máy có ích gì? Thử phân loại một tập ca bất đồng.**

Bài xử lý bất đồng giữa người đánh giá và mô hình chấm điểm.

[Nguồn](https://hamel.dev/blog/posts/evals-faq/what-should-i-do-when-i-cant-get-my-llm-judge-to-agree-with-human-reviewers.html) · [GitHub @hamelsmu](https://github.com/hamelsmu) · [X @HamelHusain](https://x.com/HamelHusain)

### 11. Chip Huyen · AI

**Đầu vào đổi theo mùa có đồng nghĩa dự đoán tệ đi? Chọn phép đo khi chưa có nhãn mới.**

Bài phân biệt các dạng thay đổi dữ liệu sau triển khai.

[Nguồn](https://huyenchip.com/2022/02/07/data-distribution-shifts-and-monitoring.html) · [GitHub @chiphuyen](https://github.com/chiphuyen) · [X @chipro](https://x.com/chipro)

### 12. Shunyu Yao · Agent

**Nếu một lượt tra cứu trả về kết quả trống, bước sau của agent phải thay đổi thế nào?**

Đồng tác giả ReAct, có ví dụ nối hành động với quan sát mới.

[Nguồn](https://ysymyth.github.io/papers/react_llm.pdf) · [GitHub @ysymyth](https://github.com/ysymyth)

### 13. Peter Steinberger · Agent

**Khi chạy nhiều việc song song, ở đâu người viết phần mềm phải tự đọc lại thay đổi?**

Nhật ký cá nhân về cách làm việc với công cụ lập trình AI.

[Nguồn](https://steipete.me/posts/2025/shipping-at-inference-speed) · [GitHub @steipete](https://github.com/steipete) · [X @steipete](https://x.com/steipete)

### 14. Mitchell Hashimoto · Agent

**Nếu agent không tự chạy được ứng dụng, làm sao nó tự biết bản sửa có hiệu quả?**

Từng giai đoạn thử dùng AI trong công việc kỹ thuật và cách tạo vòng phản hồi.

[Nguồn](https://mitchellh.com/writing/my-ai-adoption-journey) · [Đối chiếu](https://mitchellh.com/writing/libghostty-1-0) · [GitHub @mitchellh](https://github.com/mitchellh) · [X @mitchellh](https://x.com/mitchellh)

### 15. Matt Pocock · Agent

**Yêu cầu “lưu bản nháp” đang bỏ ngỏ những quyết định nào về xung đột và mất dữ liệu?**

Kho hướng dẫn tái sử dụng cho các công việc lập trình, có phần chất vấn yêu cầu.

[Nguồn](https://github.com/mattpocock/skills) · [GitHub @mattpocock](https://github.com/mattpocock) · [X @mattpocockuk](https://x.com/mattpocockuk)

### 16. Jesse Vincent · Agent

**Một bản sửa có mã sạch nhưng sai yêu cầu sẽ bị phát hiện ở lượt duyệt nào?**

Bài giới thiệu Superpowers 4 và cách tách việc thực hiện khỏi việc kiểm tra.

[Nguồn](https://blog.fsck.com/2025/12/18/superpowers-4/) · [GitHub @obra](https://github.com/obra)

### 17. Georgi Gerganov · AI

**Vì sao thời gian đợi từ đầu tiên và tốc độ sinh các từ sau lại khác nhau?**

Kho chung llama.cpp có ví dụ chạy mô hình cục bộ và công cụ đo hiệu năng.

[Nguồn](https://github.com/ggml-org/llama.cpp) · [GitHub @ggerganov](https://github.com/ggerganov) · [X @ggerganov](https://x.com/ggerganov)

## Bảo mật

### 18. Seth Larson · Bảo mật

**Nếu người duy nhất có quyền phát hành nghỉ dài ngày, dự án còn chuyển giao an toàn được không?**

Góc nhìn về những người duy trì các gói phần mềm ta dùng hàng ngày.

[Nguồn](https://sethmlarson.dev/people-in-your-software-supply-chain) · [GitHub @sethmlarson](https://github.com/sethmlarson)

### 19. Troy Hunt · Bảo mật

**Một lượt truy vấn nào có thể được trả lời từ bộ nhớ đệm? Lần theo đường đi của yêu cầu.**

Bài kiến trúc Have I Been Pwned dùng bộ nhớ đệm và Cloudflare Workers.

[Nguồn](https://www.troyhunt.com/closer-to-the-edge-hyperscaling-have-i-been-pwned-with-cloudflare-workers-and-caching/) · [GitHub @troyhunt](https://github.com/troyhunt)

### 20. Liz Rice · Bảo mật

**Vì sao hai tiến trình có thể cùng thấy mình mang số 1? Vẽ hai góc nhìn về danh sách tiến trình.**

Minh họa container bằng một chương trình Go và các cơ chế của Linux.

[Nguồn](https://github.com/lizrice/containers-from-scratch) · [GitHub @lizrice](https://github.com/lizrice)

### 21. Feross Aboukhadijeh · Bảo mật

**Khi một thư viện cập nhật, người duyệt cần xem quyền truy cập nào đã thay đổi?**

Từ các dự án JavaScript cá nhân đến Socket, công cụ theo dõi rủi ro trong thư viện phụ thuộc.

[Nguồn](https://feross.org/) · [GitHub @feross](https://github.com/feross) · [X @feross](https://x.com/feross)

### 22. Katie Moussouris · Bảo mật

**Ai có trách nhiệm phản hồi khi có báo cáo lỗi và khi nào nên thông báo cho người dùng?**

Bài của Katie về việc các nhóm phát hành bản sửa vào những thời điểm khác nhau.

[Nguồn](https://www.lutasecurity.com/post/php2shell-multiparty-disclosure-same-as-it-ever-was) · [Đối chiếu](https://www.lutasecurity.com/team/katie-moussouris)

## Hệ thống

### 23. Russ Cox · Hệ thống

**Hai thư viện yêu cầu hai phiên bản khác nhau của cùng một gói. Go chọn bản nào?**

Ví dụ đồ thị phụ thuộc trong bài về Minimal Version Selection.

[Nguồn](https://research.swtch.com/vgo-mvs) · [GitHub @rsc](https://github.com/rsc)

### 24. Brendan Gregg · Hệ thống

**CPU trung bình 40% nhưng máy vẫn chậm. Hàng đợi nào cần nhìn tiếp?**

Phương pháp USE để lần lượt kiểm tra mức sử dụng, hàng đợi và lỗi ở mỗi tài nguyên.

[Nguồn](https://www.brendangregg.com/usemethod.html) · [GitHub @brendangregg](https://github.com/brendangregg)

### 25. Martin Kleppmann · Hệ thống

**Hai người cùng sửa một ghi chú khi mất mạng. Dữ liệu nào cần giữ để ghép lại?**

Công trình đồng tác giả về phần mềm ưu tiên bản dữ liệu cục bộ.

[Nguồn](https://martin.kleppmann.com/2019/10/23/local-first-at-onward.html) · [GitHub @ept](https://github.com/ept)

### 26. D. Richard Hipp · Hệ thống

**Nếu mất điện giữa lúc ghi, làm sao xác nhận cơ sở dữ liệu chỉ giữ trạng thái hợp lệ?**

Tài liệu kiểm thử của nhóm SQLite mô tả cách mô phỏng sự cố lưu trữ.

[Nguồn](https://www.sqlite.org/testing.html) · [Đối chiếu](https://sqlite.org/crew.html) · [GitHub @drhsqlite](https://github.com/drhsqlite)

### 27. Fabrice Bellard · Hệ thống

**Một chương trình nhỏ cần thực thi đoạn JavaScript của người dùng. Ai giới hạn thời gian và bộ nhớ?**

Tài liệu QuickJS về việc nhúng trình chạy JavaScript vào chương trình C.

[Nguồn](https://bellard.org/quickjs/quickjs.html)

### 28. Andreas Kling · Hệ thống

**Bộ phận nào của trình duyệt phải tách khỏi hệ điều hành để chạy trên máy khác?**

Bài ra mắt Ladybird ghi lại quá trình đưa trình duyệt sang nhiều hệ điều hành.

[Nguồn](https://awesomekling.github.io/Ladybird-a-new-cross-platform-browser-project/) · [GitHub @awesomekling](https://github.com/awesomekling) · [X @awesomekling](https://x.com/awesomekling)

### 40. Sam Rose · Hệ thống

**Chia đều số lượt gửi đến từng máy có còn công bằng khi một máy chậm gấp đôi?**

Mô phỏng các thuật toán cân bằng tải, cho phép nhìn từng yêu cầu đến và rời máy chủ.

[Nguồn](https://samwho.dev/load-balancing/) · [GitHub @samwho](https://github.com/samwho) · [X @samwhoo](https://x.com/samwhoo)

## Công cụ

### 29. Charlie Marsh · Công cụ

**Vì sao hai người cùng cài một dự án Python lại nhận hai bộ phụ thuộc khác nhau?**

Bài của Astral về uv và cách quản lý dự án Python.

[Nguồn](https://astral.sh/blog/uv-unified-python-packaging) · [GitHub @charliermarsh](https://github.com/charliermarsh) · [X @charliermarsh](https://x.com/charliermarsh)

### 30. Jarred Sumner · Công cụ

**Khi đổi ngôn ngữ của một dự án lớn, làm sao phát hiện hành vi cũ bị thay đổi?**

Nhật ký của đội Bun về quá trình chuyển mã sang Rust.

[Nguồn](https://bun.com/blog/bun-in-rust) · [GitHub @Jarred-Sumner](https://github.com/Jarred-Sumner) · [X @jarredsumner](https://x.com/jarredsumner)

### 38. Alex Kladov · Công cụ

**Một lượt đọc mã để tìm lỗi khác gì một lượt đọc để hiểu ý tác giả?**

Bài viết về việc chủ động tìm lỗi trong mã.

[Nguồn](https://matklad.github.io/2025/09/04/look-for-bugs.html) · [GitHub @matklad](https://github.com/matklad)

### 39. Will McGugan · Công cụ

**Khi cửa sổ thu hẹp còn 60 cột, bảng kết quả nên giữ lại những thông tin nào?**

Rich hỗ trợ bảng, tiến độ và thông báo lỗi ngay trong terminal.

[Nguồn](https://github.com/Textualize/rich) · [GitHub @willmcgugan](https://github.com/willmcgugan) · [X @willmcgugan](https://x.com/willmcgugan)

## Phần cứng

### 31. Ken Shirriff · Phần cứng

**Một lệnh nhân biến thành những lượt cộng và dịch bit nào?**

Phân tích vi mã nhân số trên Intel 8086 bằng sơ đồ và thao tác từng bước.

[Nguồn](https://www.righto.com/2023/03/8086-multiplication-microcode.html) · [GitHub @shirriff](https://github.com/shirriff)

### 32. Andrew “bunnie” Huang · Phần cứng

**Một bo mạch trượt kiểm thử. Làm sao phân biệt lỗi sản phẩm với lỗi tiếp xúc ở bộ gá?**

Exclave và câu chuyện làm đồ gá kiểm tra bo mạch trong sản xuất hàng loạt.

[Nguồn](https://www.bunniestudios.com/blog/2018/exclave-hardware-testing-in-mass-production-made-easier/) · [GitHub @bunnie](https://github.com/bunnie)

### 33. Ben Eater · Phần cứng

**Giá trị đang nằm trên đường truyền được chốt vào thanh ghi đúng lúc nào?**

Chuỗi video dựng máy tính 8 bit, có bài riêng về thanh ghi.

[Nguồn](https://eater.net/8bit/registers) · [GitHub @beneater](https://github.com/beneater)

## Giao diện

### 34. Aiden Bai · Giao diện

**Gõ một chữ mà cả danh sách sáng lên. Phần nào thực sự khiến thao tác bị chậm?**

React Scan trực quan hóa vị trí React vẽ lại thành phần giao diện.

[Nguồn](https://github.com/aidenybai/react-scan) · [GitHub @aidenybai](https://github.com/aidenybai) · [X @aidenybai](https://x.com/aidenybai)

### 35. Nic Barker · Giao diện

**Khi một dòng vừa có nhãn dài vừa có nút cố định, ai được nhường chỗ trước?**

Clay tính bố cục giao diện tách khỏi bước vẽ.

[Nguồn](https://github.com/nicbarker/clay) · [Đối chiếu](https://www.youtube.com/watch?v=by9lQvpvMIc) · [GitHub @nicbarker](https://github.com/nicbarker) · [X @nicbarkeragain](https://x.com/nicbarkeragain)

### 36. Bartosz Ciechanowski · Giao diện

**Làm sao giúp người đọc tự nhận ra tỉ số truyền trước khi đưa công thức?**

Bài giảng cho phép điều khiển trực tiếp các bánh răng.

[Nguồn](https://ciechanow.ski/gears/)

## Tiếng Việt

### 37. Phạm Kim Long · Tiếng Việt

**Vì sao một đoạn văn tiếng Việt cũ vẫn sai chữ sau khi đổi phông? Cần phân biệt bảng mã với kiểu gõ.**

Trang tác giả và lịch sử UniKey, đầu mối đối chiếu với các bộ gõ hiện đại.

[Nguồn](https://www.unikey.org/about.html)
