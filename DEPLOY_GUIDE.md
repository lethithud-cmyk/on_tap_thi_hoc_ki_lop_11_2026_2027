# Hướng dẫn triển khai v14.0

## 1. Cập nhật GitHub Pages

Repository hiện tại tiếp tục sử dụng, không cần tạo repository mới.

1. Giải nén gói `github-flat`.
2. Vào repository GitHub đang dùng.
3. Chọn `Add file` → `Upload files`.
4. Tải toàn bộ tệp trong gói lên thư mục gốc và cho phép ghi đè các tệp cũ.
5. Commit, chờ GitHub Pages triển khai rồi mở website và nhấn `Ctrl + F5`.

Các tệp quan trọng của v14.0 gồm `index.html`, `app.js`, `storage.js`, `style.css`, `school-classes.js`, `student-roster.js` và `teacher-dashboard.html`.

## 2. Google Apps Script

Website vẫn gửi kết quả về cùng Google Sheet và giữ nguyên URL `/exec` trong `config.js`.

Để Dashboard đếm chính xác trường hợp hai học sinh trùng họ tên, nên cập nhật Apps Script bằng `GOOGLE_APPS_SCRIPT_Code.gs.txt` rồi:

`Extensions → Apps Script → Deploy → Manage deployments → Edit → New version → Deploy`.

Không tạo deployment mới và không đổi URL `/exec`. Dữ liệu Google Sheets hiện có không bị xóa.

## 3. Kiểm tra nhanh

- Chọn Tin 10 → 10CB1/10CB2/10CB3/10CB4 → kiểm tra danh sách tên.
- Chọn một học sinh, làm thử 1 bài và kiểm tra tiến độ.
- Đổi sang học sinh khác trên cùng máy để xác nhận tiến độ được tách riêng.
- Mở Dashboard → chọn lớp → kiểm tra `Học sinh tham gia / danh sách`.
