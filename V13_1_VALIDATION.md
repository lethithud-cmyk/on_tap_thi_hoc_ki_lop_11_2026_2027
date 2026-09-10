# Kiểm định phát hành v13.1

## Phạm vi thay đổi
- `index.html`: SVG icon điều hướng, metadata v13.1, tìm kiếm thu gọn theo CSS, footer v13.1.
- `style.css`: lớp polish UI/UX v13.1, ưu tiên viewport 1024×768 và responsive.
- `teacher-dashboard.html`: metadata v13.1 và tinh chỉnh hiển thị responsive, không đổi logic Dashboard.
- `index-preview.html`: đồng bộ nhãn phiên bản hiển thị.
- `README.md`, `V13_1_CHANGES.md`: tài liệu phát hành.

## Bất biến đã kiểm tra bằng SHA-256
Các tệp sau giữ nguyên byte so với ZIP v13.0:
- `app.js`
- `storage.js`
- `config.js`
- `courses.js`
- `school-classes.js`
- `capture-tin11.js`
- `tin10-data.js`
- `tin11-lessons.js`
- `tin11-questions.js`
- `GOOGLE_APPS_SCRIPT_Code.gs.txt`

## Khóa lưu tiến độ giữ nguyên
- `review_active_grade`
- `tin_review_profile_v2`
- `tin_review_device_id`
- `tin10_review_v2` / `tin11_review_v2` (theo `stateKey` hiện hữu)

## Kiểm tra cú pháp
- `style.css`: tinycss2 parse, 0 lỗi.
- `app.js`: `node --check`, đạt.
- HTML chính: parse cấu trúc đạt.

Kết luận: v13.1 là polish release UI/UX; không thay đổi ngân hàng câu hỏi, cấu trúc dữ liệu, logic học tập hoặc Apps Script.
