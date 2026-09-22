# v14.0 – Quản lý học sinh theo lớp

## Mục tiêu
Bổ sung luồng nhận diện học sinh theo **Khối → Lớp → Họ và tên**, đồng thời giữ nguyên ngân hàng câu hỏi và logic học tập cốt lõi.

## Thay đổi chính
- Khối 10 chỉ còn 4 lớp: `10CB1`, `10CB2`, `10CB3`, `10CB4`.
- Thêm `student-roster.js` với 159 họ tên do giáo viên cung cấp:
  - 10CB1: 36 học sinh
  - 10CB2: 30 học sinh
  - 10CB3: 46 học sinh
  - 10CB4: 47 học sinh
- Học sinh khối 10 chọn trực tiếp tên từ danh sách của lớp, không tự gõ tên.
- Mỗi học sinh có `studentId` nội bộ riêng; dữ liệu tiến độ localStorage được tách theo học sinh để nhiều học sinh dùng cùng một máy không ghi đè tiến độ của nhau.
- Giữ cơ chế chuyển dữ liệu v13.1 cũ sang hồ sơ mới khi tên và lớp khớp.
- Trường hợp lớp 10CB2 có hai học sinh cùng tên `Nguyễn Đăng Khôi`, giao diện phân biệt bằng STT theo vị trí danh sách; hai hồ sơ có mã nội bộ khác nhau.
- Dashboard hiển thị `Học sinh tham gia / sĩ số danh sách` khi chọn lớp khối 10.
- Apps Script chỉ chỉnh cách đếm học sinh duy nhất trong Dashboard: ưu tiên `Mã học sinh / STT`, nếu dữ liệu cũ chưa có mã thì quay về `Họ và tên + Lớp`.

## Không thay đổi
- Ngân hàng câu hỏi Tin 10 và Tin 11.
- Cấu trúc câu hỏi và dữ liệu bài học.
- URL endpoint trong `config.js`.
- Các chức năng Đánh giá năng lực, Luyện theo gợi ý, NB–TH–VD–VDC, câu sai 0/2→1/2→2/2, Thi thử.
