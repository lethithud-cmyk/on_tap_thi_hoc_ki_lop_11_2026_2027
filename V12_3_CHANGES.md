# v12.3 – Bìa sách và hiệu ứng trang chủ

Bản cập nhật giao diện, không thay đổi dữ liệu học tập hay kết nối Google Sheets.

## Thay đổi
- Thêm bìa SGK Tin học 10 và Tin học 11 ở phần đầu trang chủ.
- Hai bìa sách có chuyển động nổi nhẹ và phóng to nhẹ khi rê chuột.
- Thêm slogan luân phiên mềm:
  - Học đúng phần cần học
  - Ôn đúng nội dung còn yếu
  - Luyện theo bài · theo chủ đề · theo mức độ
  - Theo dõi tiến bộ sau mỗi lần làm bài
- Có xử lí responsive cho máy tính, máy tính bảng và điện thoại.
- Tôn trọng thiết lập `prefers-reduced-motion` để giảm chuyển động khi người dùng yêu cầu.

## File cần cập nhật lên GitHub
1. `index.html`
2. `style.css`
3. `book-tin10.png`
4. `book-tin11.png`

Không cần cập nhật Apps Script, `config.js`, Google Sheets hay URL `/exec`.
