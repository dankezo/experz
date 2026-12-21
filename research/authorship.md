# Ai đã viết bài trong Posts?

Đối chiếu ngày 20/12/2026 theo UTC trên 16 hồ sơ. Posts có **1.544 mục riêng biệt**, trong đó 367 mục từ 20/12/2025 đến hết 20/12/2026. Các năm lưu trữ có 1.177 mục. Đây là số liên kết đã chọn, bao gồm bản ghi chỉ có tên chủ đề. Không dùng con số này để suy ra số bài toàn văn, số bài đã dịch hoặc toàn bộ lịch sử đăng của từng người.

| Tập dữ liệu | Số mục | Cách xử lý |
| --- | ---: | --- |
| Sáu tệp `data/posts-*.json` | 1.193 | 85 social, 190 open, 28 refresh, 819 X, 53 LKML và 18 GitHub |
| Bài viết đủ ngày tháng trong thư viện, đã loại các mục sự kiện | 316 | 315 đạt điều kiện tác giả và loại bài |
| Hoạt động loại post có ngày và không gắn video | 44 | 39 đạt điều kiện |
| Bài đã xuất hiện ở cả nguồn trực tiếp và Learn | 3 | Giữ một thẻ, bổ sung đích đọc trong Experz |

Tổng theo nền tảng gồm 898 X, 350 Blog, 194 Bluesky, 53 LKML, 24 GitHub, 15 Facebook, 6 Threads, 3 Instagram và 1 YouTube. Ngày đăng cho biết lúc phát hành tài liệu. Bài có nhiều tác giả chỉ chứng minh người trong hồ sơ có tham gia, không xác lập người đó là tác giả duy nhất.

Khi kiểm tra 142 liên kết X trong Bản tin, một thẻ có tài khoản chia sẻ ở phần thông tin chung nhưng chữ ký dưới nội dung thuộc về [Sawyer Merritt](https://x.com/SawyerMerritt/status/2134040401988227159). Đã loại thẻ này khỏi hồ sơ Musk. Khi nhập bài X và đọc lại nguyên văn, kiểm tra cả tài khoản lẫn mã bài ở chữ ký.

## Sáu mục không chuyển từ Learn sang Posts

| Nguồn | Quyết định |
| --- | --- |
| [autoresearch](https://github.com/karpathy/autoresearch) và [nanochat](https://github.com/karpathy/nanochat) | Trang chủ dự án có thể thay đổi sau khi đăng. Không lấy thời điểm tạo kho làm ngày đăng của README hiện tại. |
| [Commit Git đầu tiên](https://github.com/git/git/commit/e83c5163316f89bfbde7d9ab23ca2e25604af290) | Giữ làm bằng chứng kỹ thuật. Commit là bản ghi thay đổi mã. |
| [ProcTHOR](https://arxiv.org/abs/2206.06994) và [Molmo and PixMo](https://arxiv.org/abs/2409.17146) | Cả hai danh sách tác giả có Matt Deitke. Đây là công trình nghiên cứu, không suy ra Matt đã đăng bài giới thiệu chúng. |
| [The Digital Spaces We Want](https://campfire.we-b.site/) | [Jacky Zhao ghi đây là cuộc trò chuyện với Spencer Chang](https://jzhao.xyz/thoughts/craft). Giữ liên kết trải nghiệm tương tác trong thư viện. |

Các nguồn trên vẫn có trong Learn. Một bài phỏng vấn trên trang bên thứ ba như [Toolshed về Tibo](https://reflect.app/blog/tool_sheds_tibo_louis-lucas) cũng không đủ điều kiện chỉ vì tên người có trong tiêu đề. Mục này đã bị loại từ bước kiểm ngày, không tính thêm vào sáu mục vừa nêu.

## Căn cứ ghi tác giả

- **GitHub**. Kiểm tra `pull_request.user.login` trên GitHub cho cả 18 PR mới và bốn PR có bài học. Đối chiếu với đúng tài khoản trong hồ sơ. Ví dụ [oxc #31662](https://github.com/oxc-project/oxc/pull/31662) và [cursor/plugins #1422](https://github.com/cursor/plugins/pull/1422) do `poteto` mở. [sandbox-runtime #902](https://github.com/anthropics/sandbox-runtime/pull/902) do `bcherny` mở. Tên tổ chức sở hữu kho không xác định tác giả. Hai gist của Karpathy dùng đường dẫn tài khoản.
- **X**. Đối chiếu tài khoản trong URL với hồ sơ. Ba tài khoản ngoài menu ngắn là [Matt Deitke](https://x.com/mattdeitke), [Anthony Fu](https://x.com/antfu7) và [Tim Berners-Lee](https://x.com/timberners_lee). Khi thu thập, [công cụ X](../tools/post_x.py) kiểm tra cả tác giả và mã bài mà oEmbed trả về. URL chứa đúng tên tài khoản chưa đủ chứng minh tác giả nếu chưa kiểm tra nhà phát hành. Khi xuất, cùng mã bài qua twitter.com và x.com chỉ có một thẻ. Nếu hai người cùng được gán một mã, quy trình dừng để kiểm tra.
- **Bluesky**. Với bản ghi AT Protocol, đối chiếu tên miền tài khoản, DID và mã bài với [danh sách đã kiểm](../tools/post_feeds.py). Bốn liên kết công khai trên [tài khoản của Julia Evans](https://bsky.app/profile/b0rk.jvns.ca) chỉ có chủ đề và URL.
- **Meta**. Facebook và Threads dùng đường dẫn bài cụ thể của `zuck`. Với Instagram, kiểm tra tài khoản hiện trên trang nhúng của từng mã bài vì URL không có tên tác giả. [Bài tháng 5](https://www.instagram.com/p/DYPptLhkcRM/embed/captioned/) và [bài tháng 9](https://www.instagram.com/p/DPCWz1SEepM/embed/captioned/) ghi `zuck`. [Reel về sách](https://www.instagram.com/reel/DhEeVZJPtGQ/embed/captioned/) ghi `thisisbillgates`.
- **LKML**. [Công cụ đọc chỉ mục](../tools/post_indexes.py) kiểm cả tiêu đề bản phát hành lẫn dòng người gửi trên [trang tổng hợp của danh sách thư](https://lkml.iu.edu/hypermail/linux/kernel/2612.1/subject.html). Chỉ lấy thông báo phát hành của Linus Torvalds.
- **Blog**. Với tên miền cá nhân, kiểm người sở hữu và đường dẫn chuyên mục. Tên miền dùng chung cần duyệt từng liên kết bên dưới. Không dùng bài nói về một người hoặc bài đăng bất kỳ của công ty họ để thay cho bài họ viết.

## Nguồn chung đã đối chiếu

| Người | Dòng tác giả, chữ ký hoặc kênh phát hành |
| --- | --- |
| Lauren Tan | [React Compiler v1.0](https://react.dev/blog/2025/10/07/react-compiler-1) ghi Lauren Tan cùng Joe Savona và Mofei Zhang. |
| Ryan Lopopolo | [Bài về Codex của OpenAI](https://openai.com/index/harness-engineering/) có dòng tác giả Ryan Lopopolo. |
| Jacky Zhao | Bài đồng tác giả của Replit về [mô hình mở](https://frontier.replit.com/free-the-models/), [Shell](https://frontier.replit.com/shell2/) và [agent tự kiểm thử](https://frontier.replit.com/automated-self-testing/). |
| Anthony Fu | [ESLint Config Inspector](https://eslint.org/blog/2024/04/eslint-config-inspector/), [Nuxt Icon](https://nuxt.com/blog/nuxt-icon-v1-0), [ESLint Module](https://nuxt.com/blog/eslint-module), [Shiki](https://nuxt.com/blog/shiki-v1), [DevTools](https://nuxt.com/blog/introducing-nuxt-devtools) và [DevTools v1.0](https://nuxt.com/blog/nuxt-devtools-v1-0). |
| Mark Zuckerberg | [Thư người sáng lập năm 2021](https://about.fb.com/news/2021/10/founders-letter/) có chữ ký và [bài AI nguồn mở năm 2024](https://about.fb.com/news/2024/07/open-source-ai-is-the-path-forward/) có dòng tác giả. |
| Alexandr Wang | [Dữ liệu mùa đông](https://scale.com/blog/open-source-dataset-for-wintry-conditions) và [phân đoạn đám mây điểm](https://scale.com/blog/point-cloud-segmentation) đều có tên Wang ở đầu bài. |
| Elon Musk | [Kế hoạch năm 2006](https://www.tesla.com/secret-master-plan) và [phần hai](https://www.tesla.com/master-plan-part-deux) có tên Musk. [Thông báo xAI của SpaceX](https://www.spacex.com/updates#xai-joins-spacex) kết thúc bằng chữ ký Elon. Chỉ dùng đúng mục trong trang cập nhật. |
| Bill Gates | [Danh sách đọc cuối năm](https://www.gatesnotes.com/home/home-page-topic/reader/holiday-books-2026) và [video của kênh Bill Gates](https://www.youtube.com/watch?v=8dbshqz1P1c) là hai bản phát hành riêng. |

Chạy `node --test scripts/posts.test.mjs scripts/byline.test.mjs` để kiểm lại nguồn, tài khoản, cửa sổ ngày và lỗi gán trùng. Đây là kiểm tra dữ liệu đã lưu. Muốn kiểm tra một tài khoản đổi tên, bài bị xóa hoặc nội dung sửa sau lần duyệt, phải đối chiếu lại với nhà phát hành.
