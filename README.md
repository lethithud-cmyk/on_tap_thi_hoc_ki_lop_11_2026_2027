# Ôn tập Tin học 10 & 11 – v14.1

Phiên bản v14.1 phát triển từ v14.0 theo hướng **xác thực học sinh và kiểm soát bài kiểm tra có tính giờ**. Không thay ngân hàng câu hỏi Tin 10/Tin 11 và không xóa dữ liệu kết quả cũ.

## Luồng vào học khối 10

**Khối → Lớp → Họ và tên → Mã truy cập 6 số → Vào học**

Khối 10 có sẵn 4 lớp: 10CB1 (36 HS), 10CB2 (30 HS), 10CB3 (46 HS), 10CB4 (47 HS), tổng 159 học sinh. Mã truy cập được tạo ở Google Sheets khi giáo viên chạy `setupV141()`; mã không nằm trong GitHub.

## Kiểm soát bài có tính giờ

- Đánh giá đầu vào: 15 phút, 1 lượt chính thức.
- Đánh giá sau ôn: 15 phút, 1 lượt chính thức.
- Thi thử: 45 phút, 1 lượt chính thức.
- Thời gian bắt đầu và hạn nộp do Apps Script kiểm soát.
- Đóng/mở trình duyệt không tạo thêm thời gian; nếu quay lại trên cùng thiết bị, hệ thống tiếp tục lượt đang làm và khôi phục đáp án đã lưu cục bộ.
- Luyện tập theo bài, luyện theo gợi ý, câu cần củng cố và luyện ngẫu nhiên vẫn được làm lại nhiều lần.

## Chống chia sẻ link

GitHub Pages không thể giấu URL. v14.1 khóa **quyền truy cập** thay vì khóa URL: học sinh phải có đúng lớp, đúng hồ sơ và mã truy cập cá nhân. Apps Script kiểm tra lại mã học sinh/lớp trước khi ghi kết quả. Vì vậy việc gửi link sang lớp khác không tự động cấp quyền làm bài.

## Các sheet hỗ trợ mới

Chạy `setupV141()` một lần trong Apps Script để tạo/đồng bộ:

- `Hoc_sinh`: khối, lớp, mã học sinh, họ tên, mã truy cập, trạng thái kích hoạt.
- `Kiem_tra`: cấu hình MỞ/KHÓA, thời lượng và khoảng thời gian được phép bắt đầu theo lớp.
- `Luot_kiem_tra`: lưu lượt bắt đầu, hạn nộp, trạng thái ĐANG LÀM / ĐÃ NỘP / HẾT GIỜ.

Hàm setup không xóa sheet `Ket_qua_hoc_tap` và không xóa dữ liệu cũ.

## Mở lại lượt làm trong trường hợp sự cố

Trong sheet `Luot_kiem_tra`, tìm đúng học sinh và đúng mã bài, đổi cột **Trạng thái** của lượt cũ thành `RESET`. Lần kế tiếp học sinh sẽ được tạo lượt mới; lịch sử cũ vẫn được giữ lại.
