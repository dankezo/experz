# Hàng chờ đề xuất

Worker **experz-inbox** dùng D1 **experz-requests**. Endpoint công khai là https://experz-inbox.dannyphan190.workers.dev/requests. Không gửi token vào mã phía trình duyệt.

- POST chứa url HTTPS và name, reason tùy chọn. Khách gửi proof theo proof.js hoặc turnstileToken khi cấu hình Turnstile. Mỗi IP được gửi tối đa 6 lần mỗi giờ. Worker chỉ giữ mã băm theo giờ để giới hạn tần suất. Yêu cầu trùng URL cũng nhận 202.
- GET danh sách và PATCH /requests/{id} cập nhật status yêu cầu Authorization Bearer với EXPERZ_TOKEN. Biên tập viên có thể POST bằng cùng token.
- Hàng chờ không tự mở URL. Kiểm tra robots.txt và DNS khi lấy nguồn bằng CLI.

## Vận hành

Chạy các lệnh ở thư mục gốc với CLOUDFLARE_ACCOUNT_ID đã chọn trong môi trường của Wrangler. Tài khoản phải có quyền với đúng Worker và D1. Lệnh schema chỉ tạo bảng và chỉ mục còn thiếu.

```sh
npx wrangler d1 execute experz-requests -c worker/wrangler.jsonc --local --file worker/schema.sql
npx wrangler dev -c worker/wrangler.jsonc
```

Khi triển khai, dùng --remote thay cho --local để khởi tạo schema. Đặt một khóa ngẫu nhiên dài 32 byte trong tệp riêng .experz/queue.env theo định dạng EXPERZ_TOKEN=giá_trị. Không đưa tệp này vào Git. Dùng lệnh sau để đồng bộ secret sau khi đổi khóa.

```sh
npx wrangler deploy -c worker/wrangler.jsonc --secrets-file .experz/queue.env
```

Để bật Turnstile, cấu hình PUBLIC_TURNSTILE_KEY khi build Pages và TURNSTILE_SECRET trên Worker cùng lúc. Mặc định dùng proof of work trong trình duyệt và rate limit. Khóa quản trị không có trong CI. Khi chuyển tên miền, cập nhật danh sách origin cho phép trong Worker và kiểm lại CORS.
