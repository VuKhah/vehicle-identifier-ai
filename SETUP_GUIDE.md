# 🚨 LỖI API KEY - HƯỚNG DẪN SỬA

## ❌ **Nguyên nhân lỗi:**
- **Không có file `.env`** trong dự án
- **API key chưa được cấu hình**
- **Biến môi trường không được load**

## ✅ **Cách sửa lỗi:**

### **Bước 1: Tạo file .env**
1. Tạo file mới tên `.env` trong thư mục gốc dự án
2. Copy nội dung sau vào file `.env`:

```bash
# Google Gemini API Key
VITE_GEMINI_API_KEY=your_actual_api_key_here
```

### **Bước 2: Lấy API Key mới**
1. Truy cập: https://makersuite.google.com/app/apikey
2. Đăng nhập Google account
3. Bấm **"Create API Key"**
4. Copy API key (dạng: `AIzaSy...`)
5. Thay thế `your_actual_api_key_here` bằng API key thật

### **Bước 3: Cập nhật file .env**
```bash
# Ví dụ:
VITE_GEMINI_API_KEY=AIzaSyBxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### **Bước 4: Restart ứng dụng**
```bash
# Dừng server hiện tại (Ctrl+C)
# Chạy lại
npm run dev
```

## 🔍 **Kiểm tra cấu hình:**

### **File .env phải có:**
- ✅ Tên file: `.env` (có dấu chấm)
- ✅ Nội dung: `VITE_GEMINI_API_KEY=your_key`
- ✅ Không có khoảng trắng thừa
- ✅ Không có dấu ngoặc kép

### **Vị trí file:**
```
vehicle-identifier-ai/
├── .env          ← File này phải có
├── App.tsx
├── package.json
└── ...
```

## ⚠️ **Lưu ý quan trọng:**

1. **File .env phải ở thư mục gốc** (cùng cấp với package.json)
2. **Không commit file .env** lên Git
3. **API key phải đúng format** (bắt đầu bằng AIzaSy)
4. **Restart server** sau khi thay đổi

## 🛠️ **Troubleshooting:**

### **Lỗi "API key not found":**
- Kiểm tra file `.env` có tồn tại
- Kiểm tra tên biến `VITE_GEMINI_API_KEY`
- Restart server

### **Lỗi "Invalid API key":**
- Kiểm tra API key có đúng format
- Thử tạo API key mới
- Đảm bảo API key chưa bị xóa

### **Lỗi "Quota exceeded":**
- API key đã hết quota
- Tạo API key mới
- Hoặc chờ đến ngày mai

## 🎯 **Kết quả mong đợi:**

Sau khi cấu hình đúng:
- ✅ App chạy không lỗi
- ✅ Có thể nhận diện xe
- ✅ Hiển thị kết quả bình thường

## 📞 **Cần hỗ trợ?**

Nếu vẫn lỗi, hãy:
1. Kiểm tra console log để xem lỗi chi tiết
2. Đảm bảo API key mới chưa hết quota
3. Thử tạo API key khác
