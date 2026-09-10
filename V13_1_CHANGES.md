# v13.1 — Polish release UI/UX

- Đồng bộ metadata và phần hiển thị phiên bản về `v13.1`.
- Tăng độ đọc: cỡ chữ, line-height, độ tương phản và khoảng cách, ưu tiên viewport `1024×768`.
- Chuẩn hóa icon điều hướng chính bằng SVG cùng hệ nét và kích thước.
- Tối ưu sidebar: gọn hơn bản desktop lớn, đủ rộng ở 1024px để nhãn không xuống dòng, trạng thái chọn rõ hơn.
- Tìm kiếm ở khoảng 1024px thu gọn thành nút kính lúp; khi focus/click mới mở ô “Tìm bài học, chủ đề...”.
- Tinh chỉnh tỷ lệ hero, gradient chuyển ảnh, CTA và khoảng trắng; không thay ảnh.
- Đồng nhất card Tin học 10/11 về chiều cao, nhịp nội dung, thanh tiến độ và nút.
- Rà lại responsive cho desktop lớn, laptop 1024px, tablet và điện thoại.

## Phạm vi khóa

Không thay đổi chức năng, ngân hàng câu hỏi, cấu trúc dữ liệu, khóa localStorage, Apps Script, Đánh giá năng lực, Luyện theo gợi ý, hồ sơ học tập, NB–TH–VD–VDC, cơ chế câu sai 0/2→1/2→2/2, Thi thử, Teacher Dashboard hoặc dữ liệu Tin 10/Tin 11.

## Dashboard hotfix
- Sửa xung đột tên `status` với thuộc tính có sẵn của trình duyệt, để trạng thái tải/lỗi hiển thị đúng.
- Bổ sung thông báo kiểm tra triển khai Apps Script khi endpoint không trả `mode=summary`.
- Khi chọn một lớp cụ thể mà không có dữ liệu theo cột `Khối`, Dashboard tự thử đọc theo `Lớp` để tương thích các dòng dữ liệu lịch sử chưa có cột Khối.
- Không thay `app.js`, `storage.js`, ngân hàng câu hỏi, cấu trúc dữ liệu hoặc Apps Script.
