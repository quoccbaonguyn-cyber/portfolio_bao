# quoccbaonguyn / V2.3

Portfolio tĩnh bằng Vite, HTML, CSS và Canvas. Dùng Node 22.12+ và npm.

- Cài thư viện bằng `npm ci`, chạy bản phát triển bằng `npm run dev`.
- Tạo bản phát hành bằng `npm run build`. Xem thư mục `dist` qua `npm run preview`.
- Khi triển khai Vercel, dùng preset Vite và đầu ra `dist`. Đường dẫn `/nfc` dùng chung trang chủ và thay lời mở đầu ở lần truy cập đầu phiên. Chỉ ghi URL HTTPS ổn định vào thẻ sau khi kiểm tra trên thiết bị thật.

## Chỉnh sửa

- `index.html` chứa sáu cảnh. `style.css` xử lý bố cục dọc, ngang và giao diện sáng.
- `motion.js` điều khiển chuyển cảnh. Các mốc cuộn trong `stops` được quy đổi từ tiến trình cuộn tự nhiên của trang. `fields.js` vẽ các hiệu ứng cho ba cảnh CTF.
- `main.js` chứa nội dung, âm thanh giao diện, mục lục, terminal mô phỏng và biểu đồ minh họa NEXORA. Không có kết nối đến dữ liệu SOC thật.
- Ảnh WebP trong `public/art` đã sẵn sàng. Chỉ chạy `npm run assets` khi muốn xuất lại từ concept trên máy. Các thư mục concept không nằm trong bản build.
- Kiểm tra sau khi chỉnh bằng cách cuộn cả hai chiều, thử menu, đổi giao diện và mở từng mục CTF. Bật tùy chọn giảm chuyển động của hệ điều hành để xem phiên bản đơn giản.
