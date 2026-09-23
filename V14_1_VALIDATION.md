# Kiểm định v14.1

## Phạm vi không thay đổi

- `tin10-data.js`: giữ nguyên.
- `tin11-questions.js`: giữ nguyên.
- `tin11-lessons.js`: giữ nguyên.
- `courses.js`: giữ nguyên.
- `config.js`: giữ nguyên URL endpoint.
- Danh sách 159 học sinh trong `student-roster.js`: giữ nguyên.

## Kiểm tra kỹ thuật

- `app.js` qua kiểm tra cú pháp JavaScript bằng `node --check`.
- Mã Apps Script qua kiểm tra cú pháp V8/JavaScript cơ bản bằng `node --check` sau khi đổi đuôi tạm sang `.js`.
- Mã truy cập không được nhúng trong HTML/JS của website; được sinh trong `setupV141()` và lưu tại sheet `Hoc_sinh`.
- `setupV141()` chỉ tạo/đồng bộ các sheet hỗ trợ và bảo toàn `Ket_qua_hoc_tap`.
- Lượt kiểm tra chính thức có trạng thái máy chủ và không dựa riêng vào localStorage.
