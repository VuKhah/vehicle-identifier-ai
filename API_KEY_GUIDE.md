# Hướng dẫn tạo API Key mới cho Google Gemini

## 🔑 **Cách tạo API Key mới:**

### **Bước 1: Truy cập Google AI Studio**
1. Mở trình duyệt và vào: https://makersuite.google.com/app/apikey
2. Đăng nhập bằng tài khoản Google của bạn

### **Bước 2: Tạo API Key mới**
1. Bấm nút **"Create API Key"** (Tạo API Key)
2. Chọn **"Create API key in new project"** (Tạo trong dự án mới)
3. Đặt tên dự án: `vehicle-identifier-ai-v2`
4. Bấm **"Create API key"**

### **Bước 3: Copy API Key**
1. Copy API key mới (dạng: `AIzaSy...`)
2. **Lưu ý**: API key chỉ hiển thị 1 lần, hãy copy ngay!

### **Bước 4: Cập nhật file .env**
1. Mở file `.env` trong thư mục dự án
2. Thay thế API key cũ:
```bash
# Thay thế API key cũ
VITE_GEMINI_API_KEY=your_new_api_key_here
```

### **Bước 5: Restart ứng dụng**
```bash
# Dừng server hiện tại (Ctrl+C)
# Chạy lại
npm run dev
```

## 📊 **Giới hạn API Key:**

### **Free Tier (Miễn phí):**
- **15 requests/phút**
- **1,500 requests/ngày**
- **1 request/giây**

### **Paid Tier (Trả phí):**
- **60 requests/phút**
- **15,000 requests/ngày**
- **15 requests/giây**

## 🔄 **Cách quản lý nhiều API Key:**

### **Phương pháp 1: Luân phiên API Key**
```bash
# API Key 1 (sáng)
VITE_GEMINI_API_KEY=AIzaSy...key1

# API Key 2 (chiều) - thay đổi khi hết quota
VITE_GEMINI_API_KEY=AIzaSy...key2
```

### **Phương pháp 2: Tạo nhiều tài khoản Google**
1. Tạo tài khoản Google mới
2. Đăng nhập và tạo API key
3. Sử dụng API key mới

### **Phương pháp 3: Upgrade lên Paid Tier**
1. Vào Google Cloud Console
2. Bật billing
3. Tăng quota lên 60 req/min

## ⚠️ **Lưu ý quan trọng:**

1. **Không chia sẻ API Key** với người khác
2. **Không commit API Key** lên Git
3. **Backup API Key** ở nơi an toàn
4. **Monitor usage** để tránh vượt quota

## 🛠️ **Troubleshooting:**

### **Lỗi "API key not found":**
- Kiểm tra file `.env` có đúng tên biến
- Restart server sau khi thay đổi

### **Lỗi "Quota exceeded":**
- Chờ đến ngày mai (reset quota)
- Hoặc tạo API key mới
- Hoặc upgrade lên paid tier

### **Lỗi "Invalid API key":**
- Kiểm tra API key có đúng format
- Đảm bảo API key chưa bị xóa
- Thử tạo API key mới

## 📈 **Tối ưu sử dụng:**

1. **Giảm tần suất gọi API:**
   - Tăng interval lên 4-5s
   - Chỉ dùng khi cần thiết

2. **Sử dụng cache:**
   - Lưu kết quả đã nhận diện
   - Tránh nhận diện lại ảnh cũ

3. **Batch processing:**
   - Xử lý nhiều ảnh cùng lúc
   - Giảm số lần gọi API

## 🎯 **Kết luận:**

- **Tạo API key mới** khi hết quota
- **Upgrade paid tier** nếu dùng nhiều
- **Tối ưu code** để giảm API calls
- **Monitor usage** thường xuyên
