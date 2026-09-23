# Google Sheets – cấu hình v14.1

## 1. Giữ nguyên Google Sheet và URL Web App hiện tại

Website tiếp tục dùng cùng Google Sheet và cùng URL `/exec` trong `config.js`. Không tạo Google Sheet mới và không xóa sheet `Ket_qua_hoc_tap`.

## 2. Cập nhật Apps Script

1. Mở Google Sheet đang nhận kết quả.
2. `Extensions` → `Apps Script`.
3. Sao lưu mã cũ.
4. Thay bằng nội dung `GOOGLE_APPS_SCRIPT_Code.gs.txt`.
5. Save.
6. Chọn hàm `setupV141` → `Run` một lần → cấp quyền nếu được hỏi.
7. `Deploy` → `Manage deployments` → `Edit` → `New version` → `Deploy`.

Giữ nguyên deployment cũ để URL `/exec` không thay đổi.

## 3. Các sheet được tạo thêm

### `Hoc_sinh`
Lưu danh sách 4 lớp 10 và mã truy cập 6 số riêng cho từng học sinh. Mã được sinh khi chạy `setupV141()` và không nằm trong GitHub.

### `Kiem_tra`
Cấu hình theo lớp:
- Mã bài kiểm tra;
- Thời lượng;
- Trạng thái `MỞ` / `KHÓA`;
- Thời điểm `Mở từ` / `Đóng lúc`;
- Số lượt tối đa (mặc định 1).

### `Luot_kiem_tra`
Theo dõi lượt kiểm tra chính thức:
- thời điểm bắt đầu;
- hạn nộp;
- trạng thái `ĐANG LÀM`, `ĐÃ NỘP`, `HẾT GIỜ`;
- mã câu hỏi của lượt làm.

Nếu học sinh gặp sự cố chính đáng, giáo viên có thể đổi trạng thái lượt cũ thành `RESET` để cho phép một lượt mới mà không xóa lịch sử.

## 4. Bài luyện tập

Các chức năng luyện tập không tính giờ vẫn được làm lại nhiều lần. Chỉ các bài kiểm tra có tính giờ của lớp đã được cấu hình mới áp dụng cơ chế một lượt chính thức.

## 5. Dashboard giáo viên

`teacher-dashboard.html` tiếp tục đọc dữ liệu tổng hợp từ `Ket_qua_hoc_tap`; không hiển thị danh sách hoặc họ tên học sinh.
