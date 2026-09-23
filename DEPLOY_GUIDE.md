# Hướng dẫn triển khai v14.1

## 1. GitHub Pages

1. Giải nén gói v14.1 `github-flat`.
2. Trong repository hiện tại, chọn `Add file` → `Upload files`.
3. Tải toàn bộ tệp trong gói lên thư mục gốc và ghi đè tệp cũ.
4. Commit, chờ GitHub Pages cập nhật và tải lại trang bằng `Ctrl + F5`.

Không tạo repository mới.

## 2. Cập nhật Apps Script mà không mất dữ liệu

1. Mở Google Sheet đang nhận kết quả → `Extensions` → `Apps Script`.
2. Sao lưu mã `Code.gs` hiện tại.
3. Thay nội dung `Code.gs` bằng tệp `GOOGLE_APPS_SCRIPT_Code.gs.txt` của v14.1 và Save.
4. Chọn hàm `setupV141` ở thanh chọn hàm → bấm `Run` một lần → cấp quyền nếu Google yêu cầu.
5. Quay lại Google Sheet để kiểm tra 3 sheet mới: `Hoc_sinh`, `Kiem_tra`, `Luot_kiem_tra`.
6. Chọn `Deploy` → `Manage deployments` → bút chì `Edit` → `New version` → `Deploy`.

Giữ nguyên deployment hiện tại và URL `/exec` trong `config.js`. Không chọn `New deployment`. Dữ liệu trong `Ket_qua_hoc_tap` không bị xóa.

## 3. Cấp mã học sinh

Mở sheet `Hoc_sinh`. Mỗi học sinh đã có một mã truy cập 6 số riêng. Giáo viên phát riêng mã cho từng em. Không tải sheet này lên GitHub.

## 4. Mở/khóa bài kiểm tra theo lớp

Mở sheet `Kiem_tra`:

- `Trạng thái`: nhập `MỞ` hoặc `KHÓA`.
- `Mở từ`, `Đóng lúc`: có thể để trống hoặc nhập ngày giờ để giới hạn thời điểm bắt đầu.
- `Số lượt tối đa`: mặc định 1.

Các bài được tạo sẵn cho 10CB1–10CB4: đánh giá đầu vào, đánh giá sau ôn và thi thử.

## 5. Kiểm tra sau triển khai

Dùng một học sinh thử: chọn lớp → chọn tên → nhập mã 6 số → vào học. Bắt đầu một bài có tính giờ, thoát rồi vào lại để kiểm tra thời gian không được đặt lại. Sau khi nộp, thử mở lại bài để xác nhận hệ thống từ chối lượt thứ hai.
