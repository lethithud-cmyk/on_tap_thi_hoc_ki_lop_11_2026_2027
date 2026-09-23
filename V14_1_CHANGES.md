# v14.1 – Xác thực học sinh và khóa lượt kiểm tra

- Thêm mã truy cập 6 số riêng cho học sinh khối 10; mã được lưu phía Google Sheets/Apps Script, không lưu trong GitHub.
- Thêm token xác thực có chữ ký để Apps Script kiểm tra đúng học sinh/lớp khi nhận kết quả.
- Các bài có tính giờ của khối 10 được quản lý một lượt chính thức theo máy chủ.
- Thời hạn bài làm do Apps Script cấp; tải lại trang không cấp thêm thời gian.
- Có cơ chế tiếp tục lượt đang làm và khôi phục đáp án trên cùng thiết bị.
- Bài luyện tập không tính giờ vẫn được làm lại tự do.
- Thêm 3 sheet quản trị: `Hoc_sinh`, `Kiem_tra`, `Luot_kiem_tra`.
- Giáo viên có thể MỞ/KHÓA bài theo lớp và đặt thời gian bắt đầu/kết thúc trong Google Sheet.
- Có cơ chế `RESET` để mở lại riêng một lượt khi học sinh gặp sự cố.
- Không thay ngân hàng câu hỏi, bài học, cấu trúc dữ liệu câu hỏi hay URL Apps Script hiện tại.
