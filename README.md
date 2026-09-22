# Ôn tập Tin học 10 & 11 – v14.0

Phiên bản v14.0 phát triển từ v13.1 theo hướng **quản lý học sinh theo lớp và cá nhân hóa dựa trên dữ liệu học tập**.

## Luồng vào học mới

**Khối → Lớp → Họ và tên → Vào học**

Khối 10 đã có danh sách 4 lớp do giáo viên cung cấp:
- 10CB1: 36 học sinh
- 10CB2: 30 học sinh
- 10CB3: 46 học sinh
- 10CB4: 47 học sinh
- Tổng: 159 học sinh

Học sinh khối 10 không tự nhập tên; chỉ chọn đúng tên trong danh sách lớp. Mỗi học sinh có mã nội bộ riêng để tách tiến độ trên cùng một thiết bị.

## Tệp mới / thay đổi chính

- `student-roster.js`: danh sách học sinh khối 10.
- `school-classes.js`: chuẩn hóa 4 lớp khối 10.
- `storage.js`: tách localStorage theo từng học sinh; vẫn giữ khóa v13.1 để hỗ trợ chuyển dữ liệu cũ.
- `app.js`: luồng chọn Khối → Lớp → Họ tên và nạp tiến độ đúng học sinh.
- `teacher-dashboard.html`: hiển thị số học sinh tham gia trên sĩ số danh sách khi có roster.
- `GOOGLE_APPS_SCRIPT_Code.gs.txt`: doPost và cột dữ liệu giữ nguyên; phần summary ưu tiên mã học sinh để đếm đúng trường hợp trùng tên.

## Dữ liệu học tập giữ nguyên

- Tin học 10: 30 bài, 772 câu.
- Tin học 11: 31 bài, 992 câu.
- Không thay ngân hàng câu hỏi, cấu trúc câu hỏi, `config.js`, URL endpoint hay các chức năng học tập cốt lõi.

## Ghi chú

Lớp 10CB2 có hai học sinh cùng tên **Nguyễn Đăng Khôi**. Hai hồ sơ được tách bằng ID nội bộ; trong danh sách chọn tên có thêm STT theo vị trí để phân biệt.
