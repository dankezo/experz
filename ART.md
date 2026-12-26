# Tư liệu hình ảnh

Đợt mở rộng sang tám lĩnh vực có 12 chân dung pixel tĩnh do ImageGen tạo riêng. Đây là tranh minh họa độc lập. Chạy `node scripts/art/fields.mjs` để dựng lại các vật dụng chuyển động, ảnh bài học và bìa bài viết dạng SVG.

Các chân dung pixel trong đợt đầu là minh họa tĩnh được tạo riêng bằng ImageGen. Chân dung gốc của Lauren Tan được dùng để căn phong cách cho bảy hình mới. Danh sách dưới đây ghi nguồn các ảnh chân dung tham chiếu công khai. Ảnh tham chiếu không được đóng gói trong repo. Hình minh họa có thể khác ngoại hình thực tế.

- [Elon Musk · Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Elon_Musk_-_54820081119_%283x4_cropped%2C_Rule_of_thirds%29.jpg)
- [Lauren Tan · AI Engineer](https://ai.engineer/speakers/lauren-tan)
- [Andrej Karpathy · GitHub](https://github.com/karpathy)
- [Ryan Lopopolo · GitHub](https://github.com/lopopolo)
- [Boris Cherny · GitHub](https://github.com/bcherny)

- [Matt Deitke · trang tác giả](https://mattdeitke.com/)
- [Tibo Louis-Lucas · YesPress](https://yespress.io/tibo)

- [Jacky Zhao · GitHub](https://github.com/jackyzha0)
- [Anthony Fu · avatar do tác giả chọn](https://antfu.me/giving-talks)
- [Julia Evans · Strange Loop](https://www.thestrangeloop.com/2016/systems-programming-as-a-swiss-army-knife.html)
- [George Hotz · GitHub](https://github.com/geohot)

Các sprite động là linh vật hư cấu vẽ bằng mã. Mỗi sprite có khung cảnh và chuyển động riêng. Tái tạo bằng `node scripts/art/render.mjs`. Mười một linh vật mới được vẽ cùng các thẻ bài trong scripts/art/stories.mjs. Vẽ lại thành phố bằng `node scripts/sky.mjs`. Website tôn trọng prefers-reduced-motion và chỉ gắn sprite khi nằm trong viewport.

Robot dùng phone.svg và surprise.svg. Lời thoại tiếng Anh phát theo yêu cầu bằng giọng có sẵn của trình duyệt. Nội dung từ data/facts.json liên kết tới tiểu sử có nguồn. Bìa dùng hai lớp `city.png` và `sky.svg`. Chuyển động nằm trên bầu trời, robot, mèo và khung thẻ. Chân dung giữ tĩnh khi rê chuột.

Mỗi bài và kỹ thuật có cảnh pixel riêng. Sửa cảnh theo ID trong `scripts/art/stories.mjs` hoặc `scripts/art/lessons.mjs`, rồi chạy `node scripts/art/stories.mjs` để xuất cả hai bộ SVG. Kiểm thử phát hiện tệp bị thiếu, trùng hình và thiếu điều kiện giảm chuyển động.

Six static pixel portraits in the 26 December set depict Esther Duflo, Robert Shiller, Jim Simons, Jay Gambetta, Philip Kotler and Don Norman. They are original AI-generated illustrations for the wiki. The separate fictional companions and topic scenes are drawn by `scripts/art/fields.mjs`.
