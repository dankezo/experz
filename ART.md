# Tư liệu hình ảnh

Năm chân dung pixel là minh họa tĩnh được tạo riêng với ImageGen theo ảnh tham chiếu công khai. Ảnh tham chiếu không được đóng gói trong repo. Hình minh họa có thể khác ngoại hình thực tế.

- [Elon Musk · Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Elon_Musk_-_54820081119_%283x4_cropped%2C_Rule_of_thirds%29.jpg)
- [Lauren Tan · AI Engineer](https://ai.engineer/speakers/lauren-tan)
- [Andrej Karpathy · GitHub](https://github.com/karpathy)
- [Ryan Lopopolo · GitHub](https://github.com/lopopolo)
- [Boris Cherny · GitHub](https://github.com/bcherny)

Các sprite động là linh vật hư cấu vẽ bằng mã. Mỗi sprite có khung cảnh và chuyển động riêng. Tái tạo bằng `node scripts/art/render.mjs`. Vẽ lại thành phố bằng `node scripts/sky.mjs`. Website tôn trọng prefers-reduced-motion và chỉ gắn sprite khi nằm trong viewport.

Bìa dùng hai lớp `city.png` và `sky.svg`. Chuyển động nằm trên bầu trời, robot, mèo và khung thẻ. Chân dung giữ tĩnh khi rê chuột.

Mỗi bài và kỹ thuật có cảnh pixel riêng. Sửa cảnh theo ID trong `scripts/art/stories.mjs` hoặc `scripts/art/lessons.mjs`, rồi chạy `node scripts/art/stories.mjs` để xuất cả hai bộ SVG. Kiểm thử phát hiện tệp bị thiếu, trùng hình và thiếu điều kiện giảm chuyển động.
