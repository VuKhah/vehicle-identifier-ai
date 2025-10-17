# Vehicle Identifier AI

Ứng dụng nhận diện xe hơi sử dụng Google Gemini AI.

## Cài đặt

1. **Clone repository:**
```bash
git clone <repository-url>
cd vehicle-identifier-ai
```

2. **Cài đặt dependencies:**
```bash
npm install
```

3. **Tạo file .env:**
```bash
# Tạo file .env trong thư mục gốc
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

4. **Lấy API key:**
- Truy cập: https://makersuite.google.com/app/apikey
- Tạo API key mới
- Copy và paste vào file .env

5. **Chạy ứng dụng:**
```bash
npm run dev
```

## Cách sử dụng

### 1. Nhận diện ảnh đơn lẻ
- Upload ảnh xe hoặc paste từ clipboard (Ctrl+V)
- Chụp vùng màn hình cụ thể
- App sẽ phân tích và hiển thị thông tin xe

### 2. Nhận diện trực tiếp (Live)
- Bấm "Bắt đầu nhận diện trực tiếp (Tab)"
- Chọn tab Chrome có ảnh xe
- App sẽ tự động chụp và nhận diện mỗi 2.5s
- Tick "Tự nhận diện liên tục" để tiếp tục liên tục

### 3. Nhận diện hàng loạt
- Chọn nhiều ảnh cùng lúc (tối ưu cho 80 ảnh)
- App sẽ xử lý theo batch để tránh rate limit
- Kết quả xuất ra file CSV

## Tính năng

- ✅ Nhận diện xe từ ảnh
- ✅ Paste ảnh từ clipboard (Shift+Win+S)
- ✅ Chụp vùng màn hình
- ✅ Nhận diện trực tiếp từ tab Chrome
- ✅ Nhận diện hàng loạt (batch processing)
- ✅ Lịch sử 5 kết quả gần nhất
- ✅ Xuất Excel/CSV
- ✅ Tự động lưu Google Sheets
- ✅ Auto-retry với rate limit handling

## Xử lý lỗi

### Lỗi API Key
```
Lỗi API key. Vui lòng kiểm tra VITE_GEMINI_API_KEY trong file .env
```
**Giải pháp:** Kiểm tra file .env có API key đúng

### Lỗi Rate Limit
```
Đã vượt quá giới hạn API. Vui lòng thử lại sau ít phút.
```
**Giải pháp:** Chờ vài phút rồi thử lại

### Lỗi Mạng
```
Lỗi kết nối mạng. Vui lòng kiểm tra internet và thử lại.
```
**Giải pháp:** Kiểm tra kết nối internet

## Cấu trúc dự án

```
├── components/          # React components
├── services/           # API services
├── utils/             # Utility functions
├── types.ts           # TypeScript types
└── App.tsx           # Main app component
```

## API Keys cần thiết

1. **Google Gemini API** (Bắt buộc)
   - URL: https://makersuite.google.com/app/apikey
   - Biến: `VITE_GEMINI_API_KEY`

2. **Google Custom Search API** (Tùy chọn)
   - URL: https://console.developers.google.com/
   - Biến: `VITE_GOOGLE_SEARCH_API_KEY`, `VITE_GOOGLE_SEARCH_ENGINE_ID`