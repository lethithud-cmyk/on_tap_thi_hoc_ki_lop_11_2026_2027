# TEST REPORT – v12

## Kiểm tra dữ liệu

- Tin học 10: 30 bài, 772 câu.
- Tin học 11: 31 bài, 992 câu.
- Không thay đổi ngân hàng câu hỏi so với v11 trong quá trình nâng cấp giao diện/logic.

## Kiểm tra mã nguồn

- `app.js`: `node --check` đạt.
- `storage.js`: cấu trúc tương thích dữ liệu v11; các trường v12 có giá trị mặc định khi dữ liệu cũ chưa có.

## Kiểm tra giao diện bằng Chromium headless

Đã dựng toàn bộ trang với dữ liệu thật và kiểm tra:
- Trang chủ Tin 10: không có lỗi JavaScript.
- Mở bài học và làm bài 10 câu: hoạt động.
- Trang kết quả: có 4 thẻ phân tích mức độ với Tin 10.
- Trang tiến độ: hiển thị đủ 30 bài Tin 10.
- Tin 11: hiển thị đủ 31 bài; bài đánh giá 15 câu phân bố theo 4 mức Nhận biết, Thông hiểu, Vận dụng, Vận dụng cao.
- Giao diện desktop và mobile đã được render kiểm tra.

## Kiểm tra logic v12

- Câu sai trả lời đúng lần 1: vẫn còn trong sổ, phục hồi 1/2.
- Câu sai trả lời đúng lần 2: được xoá khỏi sổ, phục hồi 2/2.
- Đánh giá đầu vào: không hiển thị giải thích trong lúc làm; lưu lịch sử với giai đoạn `pre` sau khi nộp.
- Kết quả bài học dưới 60%: trạng thái Cần ôn lại.
- Ngưỡng Thành thạo: từ 80%.

## Google Sheets

Cơ chế POST của v11 được giữ. Script v12 là nâng cấp tùy chọn để nhận thêm trường và phục vụ dashboard tổng hợp.

## Kiểm thử bổ sung v12.1
- JavaScript vượt kiểm tra cú pháp (`node --check`).
- Đánh giá đầu vào/đánh giá lại được cấu hình 15 phút.
- Thi thử đọc cấu hình 30 câu / 45 phút ở cả Tin 10 và Tin 11.
- Phản hồi đúng/sai trong lúc chọn đã được loại bỏ; đáp án chỉ phân tích sau khi nộp.
- Có cảnh báo câu chưa trả lời, điều hướng câu và tự nộp khi hết giờ.
