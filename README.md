# Góc Nhìn Dữ Liệu – bản đã sửa

## Đã sửa
- Đóng gói dữ liệu CSV vào `data.js`, nên website có thể đọc dữ liệu ngay cả khi mở `index.html` trực tiếp bằng `file://`.
- Đổi tên CSV GDP và lạm phát về tên thống nhất.
- Đổi tên PDF thành `bao-cao-python-nang-cao.pdf` đúng đường dẫn trong HTML.
- Tách xử lý lỗi giữa dashboard ABC-27 và biểu đồ kinh tế.
- Giữ lại các file CSV gốc trong thư mục `data/`.

## Cách chạy
- Có thể mở `index.html` trực tiếp để xem dữ liệu (cần Internet để tải Chart.js từ CDN và Google Fonts).
- Khuyến nghị dùng VS Code + Live Server.
- Đưa toàn bộ nội dung thư mục lên GitHub Pages nếu muốn xuất bản.

## Cấu trúc
- `index.html`, `style.css`, `script.js`, `data.js`
- `data/`: các CSV gốc
- `videos/`: video Brownian
- `documents/`: báo cáo PDF
