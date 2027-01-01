# Phân tích kiến trúc Portfolio: `shubhadeepsec.github.io`

- **URL live:** https://shubhadeepsec.github.io/
- **Repository nguồn:** https://github.com/shubhadeepsec/shubhadeepsec.github.io
- **Phong cách:** Neo-brutalist / Black Ops Cybersecurity (`#0a0a0a` · `#141414` · `#ff7a1a` · `#ffb020`)
- **Kiểu triển khai:** Zero-build static site (HTML/CSS/JS thuần, không framework, không bundler), deploy trực tiếp từ nhánh `main` qua GitHub Pages.

---

## 1. Tổng quan Stack & Cấu trúc file

| Thành phần | Kích thước | Vai trò |
|---|---|---|
| `index.html` | ~26 KB (332 dòng) | Cấu trúc SPA semantic gồm 7 section (`#top`, `#about`, `#skills`, `#stats`, `#work`, `#writeups`, `#contact`) + JSON-LD `Person` + Open Graph |
| `style.css` | ~32 KB (1.708 dòng) | Design tokens, layout responsive, flip card 3D, preloader, custom cursor, marquee, film grain, `prefers-reduced-motion` |
| `script.js` | ~20 KB (527 dòng) | Class `TextSplitter` tự viết, đồng bộ Lenis + GSAP/ScrollTrigger, preloader, 3D flip touch/keyboard, mini terminal CLI, scroll-spy, magnetic buttons, dual cursor |
| `bg3d.js` | ~9 KB (291 dòng) | Raw WebGL fragment shader (không dùng Three.js) tạo nền plasma/nebula cam tương tác chuột, scroll và click |
| `images/breakbot-cover.svg` | ~2,5 KB | SVG cover art tự vẽ cho dự án `BREAKBOT` |
| `images/alert-correlate-cover.svg` | ~2,4 KB | SVG cover art tự vẽ kèm animation radar SMIL `<animate>` cho dự án `ALERT-CORRELATE` |

### Thư viện ngoài (CDN)

- **Motion:** `gsap@3.12.5` + `ScrollTrigger` (jsDelivr)
- **Smooth scroll:** `lenis@1.1.18` (jsDelivr)
- **Typography:** Google Fonts — `Space Grotesk` (500–800, display/heading) & `JetBrains Mono` (400–700, body/UI/terminal)
- **Icons:** 8 SVG từ `cdn.simpleicons.org` nhuộm màu `#ff7a1a` (`portswigger`, `metasploit`, `wireshark`, `linux`, `python`, `javascript`, `docker`, `ollama`)

---

## 2. Kiến trúc xếp lớp (Z-index Stack)

Chiều sâu thị giác của trang đến từ việc chồng **8 lớp giao diện** lên nhau:

```mermaid
flowchart TB
    L9["z:9999 — .cursor-reticle (tâm ngắm crosshair)"]
    L8["z:9998 — .noise (SVG feTurbulence film grain 3.5%)"]
    L7["z:2000 — .preloader (terminal boot giả)"]
    L6["z:101  — .scroll-progress (thanh tiến trình scaleX)"]
    L5["z:100  — .header (blur 12px khi main-active)"]
    L4["z:90   — .social-dock (icon cố định góc dưới trái)"]
    L3["z:50   — .nav-fade (gradient tối phủ đỉnh)"]
    L2["z:1    — main & footer (nội dung chính)"]
    L1["z:0    — canvas#bg3d (WebGL) + .cursor-glow (400px)"]
    L0["z:-1   — .grid-bg (lưới CSS 48px + radial mask)"]
    L9 --> L8 --> L7 --> L6 --> L5 --> L4 --> L3 --> L2 --> L1 --> L0
```

> [!TIP]
> `.cursor-glow` được `appendChild` cuối `<body>` với cùng `z-index: 0` như `#bg3d`, nên nó nằm **trên** nền plasma WebGL nhưng **dưới** `<main>` (`z-index: 1`) — tạo cảm giác quầng sáng hắt ra từ nền phía sau văn bản mà không làm mờ chữ.

---

## 3. Phân tích chi tiết từng hiệu ứng

### 3.1. Nền WebGL Plasma Shader (`bg3d.js`)

- **Geometry tối giản:** chỉ dùng **1 fullscreen triangle** (`[-1, -1, 3, -1, -1, 3]`) thay vì quad 2 tam giác để giảm overhead nội suy cạnh giữa.
- **Thuật toán:** **Domain-Warped fBM** với 5 octaves value noise, bẻ cong tọa độ 2 tầng:
  ```glsl
  vec2 p = uv * 1.7;
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t * 0.8));
  vec2 r = vec2(fbm(p + 2.2 * q + vec2(1.7, 9.2) + 0.12 * t),
                fbm(p + 2.2 * q + vec2(8.3, 2.8) - 0.09 * t));
  float f = fbm(p + 2.4 * r);
  ```
- **Bảng màu ember:** đen ấm `(0.016, 0.010, 0.006)` → cam đậm → cam sáng → lõi hổ phách nóng (`smoothstep` + `pow`).
- **7 uniforms tương tác real-time:**

| Uniform | Nguồn dữ liệu | Hiệu ứng tạo ra |
|---|---|---|
| `u_res` | Kích thước canvas (theo DPR cap) | Chuẩn hóa tọa độ theo tỷ lệ màn hình |
| `u_time` | `now / 1000` | Dòng chảy nền liên tục |
| `u_scroll` | Tiến độ cuộn `0..1` | Cuộn sâu làm shader chảy nhanh hơn |
| `u_vel` | Vận tốc cuộn đã lerp (`0.08`) | Cuộn nhanh tạo turbulence & tăng năng lượng |
| `u_mouse` | Tọa độ chuột `-1..1` lerp (`0.05`) | Vùng sáng ấm bám trễ theo chuột (`exp(-md² * 5.0)`) |
| `u_energy` | Click vào canvas → `1.0`, giảm `dt * 1.2` | Xung năng lượng bùng sáng khi click |
| `u_intensity` | Section đang ở giữa viewport | Tự điều chỉnh độ rực theo từng khu vực |

- **Hệ thống vùng cường độ (`zones`):**
  - `#top`: `0.55` · `#about`: `0.70` · `#skills`: `0.85` · `#stats`: `1.00` · **`#work`: `1.35` (rực nhất)** · `#writeups`: `0.90` · `#contact`: `0.55`
- **Hậu kỳ trực tiếp trong fragment shader:**
  - Tia sáng nóng (`filament`).
  - Lưới procedural mờ (`0.018` intensity).
  - Vignette tối 4 góc (`1.0 - dot(uv, uv) * 0.6`) giúp tăng độ tương phản cho chữ.
  - CRT scanlines (`0.96 + 0.04 * sin(gl_FragCoord.y * 1.2)`).

### 3.2. Preloader & Entrance Choreography (`script.js`)

1. Preloader full-screen (`#0a0a0a`) gõ lần lượt 5 dòng boot (`$ ./voidsec --init`, `> mounting kernel modules ... ok`, ...).
2. Sau `250ms` chờ, chuyển class `.preloader--done`, fade out `650ms` rồi gọi `pre.remove()` để dọn DOM.
3. Gọi `runInitialFX()`:
   - Chữ `Hello! I'm` tách thành từng ký tự, animate từ `y: 70, blur(6px)` → `y: 0, blur(0px)`.
   - Tên 2 dòng stagger `0.12s`.
   - Role switcher (`Cybersecurity Researcher` ↔ `Bug Bounty Hunter`) chạy vòng lặp vô hạn bằng `gsap.timeline({ repeat: -1, repeatDelay: 1.2 })`.
   - Hiện đồng bộ `.header`, `.social-dock`, `.nav-fade`.

### 3.3. Smooth Scroll & Scroll Choreography

- **Lenis + GSAP đồng bộ:** chỉ bật trên desktop không reduced-motion (`duration: 1.6`, `wheelMultiplier: 1.5`), gắn vào `gsap.ticker` với `gsap.ticker.lagSmoothing(0)` để `ScrollTrigger` khớp từng frame.
- **Scroll progress bar:** `.scroll-progress` cao `3px` trên cùng màn hình, `scaleX: 0 → 1` scrub `0.3`.
- **Parallax hero:** `.grid-bg` trượt `yPercent: 14`, đồng thời `.hero__content` mờ dần và trượt `y: 80`.
- **Custom `TextSplitter` (~35 dòng):** thay thế plugin trả phí GSAP SplitText — tách `.para` thành `.split-word` và `.title` thành `.split-char` trượt lên kèm xoay `rotate: 8° → 0°`.
- **Nav scroll-spy:** cập nhật `.header__link--active` khi đỉnh section vượt mốc `140px`.

### 3.4. Dual Custom Cursor (Desktop fine-pointer)

- **`.cursor-reticle`:** tâm ngắm chữ thập `18×18px`, bám trực tiếp tọa độ chuột (`translate`), phình lên `30×30px` khi hover vào `a, button, .work-box, input, .header__link, .skills__card`.
- **`.cursor-glow`:** quầng sáng `400×400px` đuổi theo bằng lerp `0.12` mỗi frame → tạo quán tính mượt.
- Tự ẩn trên màn hình cảm ứng (`pointer: coarse`) và khi bật `prefers-reduced-motion`.

### 3.5. Micro-interactions & Thành phần tương tác

| Thành phần | Kỹ thuật triển khai |
|---|---|
| **3D Flip Cards (`.work-box`)** | `perspective: 1200px`, `preserve-3d`, `backface-visibility: hidden`, lật `rotateY(180deg)`. Hỗ trợ hover (desktop), tap (mobile), `Enter`/`Space` (keyboard) |
| **Magnetic Buttons** | Dịch chuyển `.btn` theo vector lệch tâm chuột với hệ số `0.2` |
| **Skills Bento Cards** | Grid 2×2 viền `1px` bằng `gap: 1px` trên nền `--border`; khi hover đổi nền sang `#ff7a1a`, chữ/icon chuyển đen `#000` (transition `0.2s`) |
| **Achievements Card** | Lớp giả `::before` chứa `radial-gradient` xoay chậm `animation: rotate 30s linear infinite` |
| **Dual Marquee** | Hai dải ticker ngược chiều thuần CSS `@keyframes marquee` (`translateX(-50%)`) |
| **Interactive Terminal (`secure_comms.exe`)** | Hỗ trợ `help`, `whoami`, `projects`, `skills`, `writeups`, `github`, `thm`, `linkedin`, `email`, `resume`, `clear` + lịch sử lệnh bằng phím `↑`/`↓` |
| **Film Grain (`.noise`)** | Overlay SVG `<feTurbulence>` inline data URI ở `opacity: 0.035`, `pointer-events: none` |
| **Cover Art SVG** | Vẽ tay siêu nhẹ; `alert-correlate-cover.svg` có vòng radar nhấp nháy bằng SMIL `<animate>` |

---

## 4. Tối ưu hiệu năng & Accessibility

- **WebGL DPR cap:** `1` trên mobile, `Math.min(devicePixelRatio, 1.5)` trên desktop.
- **Tab visibility pause:** tự động dừng/chạy lại `requestAnimationFrame` khi `document.hidden` đổi trạng thái.
- **Reduced motion:** xử lý nhất quán ở cả 3 tầng — CSS (`@media (prefers-reduced-motion: reduce)`), JS (bỏ qua preloader, Lenis, SplitText, cursor), và WebGL (chỉ gọi `renderOnce()` 1 frame tĩnh).
- **Graceful fallback:** nếu CDN GSAP/Lenis lỗi hoặc bị chặn, preloader tự gỡ và UI tĩnh vẫn hiển thị đầy đủ.

---

## 5. Kết quả kiểm tra thực tế (Live)

Đã kiểm tra trực tiếp trên `1440×900` (desktop) và `390×844` (mobile):

- **Tài nguyên mạng:** 20 request đều trả về `HTTP 200 OK`, không có request lỗi.
- **Preloader & Hero:** màn boot terminal hiển thị và gỡ đúng nhịp; chữ tách ký tự, hiệu ứng mờ → rõ và vòng lặp đổi role chạy mượt.
- **Flip Card `BREAKBOT`:** xác nhận chuyển động `rotateY` 3D giữa mặt trước và mặt sau khi click/focus.
- **Terminal `secure_comms.exe`:** xác nhận đầy đủ lệnh (`help`, `whoami`, `projects`, `skills`, `writeups`, lệnh lỗi `foo` → `not found: foo`, `clear` xóa sạch).
- **Responsive Mobile (`390×844`):** nút hamburger mở drawer menu mờ, chuyển 3 gạch thành dấu `X`, grid `Capabilities` tự xếp thành 1 cột.
- **Quan sát CSS `border-radius: 0 !important`:** xác nhận bằng mắt thường chấm trạng thái trong badge `Available for work` và mục `Status` của `About` hiển thị **hình vuông cam** thay vì chấm tròn.

---

## 6. Lỗi nhỏ, nợ kỹ thuật & hướng cải thiện

| Mức độ | Vấn đề phát hiện | Cách khắc phục đề xuất |
|---|---|---|
| **Cao (Bảo mật)** | **Self-XSS ở `initTerminal()`:** dùng `innerHTML` chèn trực tiếp chuỗi `cmd` người dùng nhập (`<img src=x onerror=...>`) | Đổi sang `document.createElement` + `textContent` |
| **Trung bình (UX)** | **Click xung WebGL bị che:** listener `click` gắn trên `#bg3d` (`z-index: 0`), bị `<main>` (`z-index: 1`) chặn ở phần lớn màn hình | Gắn listener lên `window` (hoặc `document`) và bỏ qua khi click vào link/button/input |
| **Trung bình (Hiệu năng)** | **Shader tốn GPU trên màn hình lớn:** 5 octaves fBM gọi nhiều lần (~30 vòng noise/pixel/frame) | Render canvas ở scale `0.5–0.75x` rồi phóng to bằng CSS; hiệu ứng nebula mờ gần như không khác biệt |
| **Nhỏ (UI)** | **Reset `border-radius: 0 !important` quá rộng:** ghi đè cả `.hero__status`, `.hero__badge-dot` và `.cursor-glow` (`50%`) | Gỡ `!important` hoặc loại trừ các class chấm tròn/glow |
| **Nhỏ (Bảo trì)** | **Tên biến màu legacy:** biến màu cam vẫn tên `--cyan`, `--purple`, `--red` | Đổi sang tên ngữ nghĩa (`--accent`, `--accent-soft`) |
| **Nhỏ (Tài liệu)** | **`README.md` lệch code thật:** còn liệt kê dự án cũ (`IRIS`, `ORIGAMI`, `SMAUG`, `PHANTOM`) và "horizontal work carousel" | Cập nhật lại theo 2 card lật hiện tại (`BREAKBOT`, `ALERT-CORRELATE`) |

---

## 7. Công thức 5 bước để tái tạo kiến trúc tương tự

1. **Nền WebGL fullscreen-triangle** dùng domain-warped fBM + uniform `u_mouse`, `u_scroll`, `u_vel`, `u_intensity`.
2. **Hậu kỳ điện ảnh:** inline SVG film grain (`opacity ~0.035`) + vignette tối viền + scanlines nhẹ.
3. **Scroll choreography:** `Lenis` gắn vào `gsap.ticker` (`lagSmoothing(0)`) + `ScrollTrigger` + helper tách chữ ~35 dòng.
4. **Dual cursor:** 1 crosshair bám trực tiếp + 1 spotlight radial lerp trễ (`0.12`).
5. **Kỷ luật chất lượng:** hỗ trợ `prefers-reduced-motion`, tắt hiệu ứng chuột trên `pointer: coarse`, pause loop khi ẩn tab, và dùng `textContent` cho mọi input hiển thị lại.
