# 🔝 Cách giữ Tab luôn On Top

## ⚠️ **Giới hạn Browser:**
- **Browser không cho phép** tab tự động on top
- **Chỉ có thể** thông báo user để focus tab
- **Không thể** force tab lên trên cùng

## 🛠️ **Các giải pháp khả thi:**

### **1. Thông báo Focus Tab (Khả thi nhất)**
```javascript
// Thêm vào App.tsx
const requestFocus = () => {
  if (document.hidden) {
    // Tab đang bị ẩn, thông báo user
    if (Notification.permission === 'granted') {
      new Notification('Vehicle Identifier', {
        body: 'Tab cần focus để nhận diện liên tục',
        icon: '/favicon.ico'
      });
    }
    
    // Thử focus tab
    window.focus();
  }
};
```

### **2. Fullscreen Mode (Tốt nhất)**
```javascript
// Thêm button fullscreen
const toggleFullscreen = async () => {
  if (!document.fullscreenElement) {
    await document.documentElement.requestFullscreen();
  } else {
    await document.exitFullscreen();
  }
};
```

### **3. Picture-in-Picture (PIP)**
```javascript
// Tạo video element để PIP
const enablePIP = async () => {
  const video = document.createElement('video');
  video.srcObject = stream; // từ live recognition
  await video.requestPictureInPicture();
};
```

### **4. Desktop App (Tốt nhất)**
- **Electron**: Chuyển thành desktop app
- **Tauri**: Rust-based desktop app
- **PWA**: Progressive Web App

## 🎯 **Giải pháp thực tế:**

### **A. Thêm Fullscreen Button**
```jsx
<button onClick={toggleFullscreen} className="bg-purple-600 text-white px-4 py-2 rounded">
  {document.fullscreenElement ? 'Thoát Fullscreen' : 'Fullscreen'}
</button>
```

### **B. Thêm Focus Notification**
```jsx
const [needsFocus, setNeedsFocus] = useState(false);

useEffect(() => {
  const handleVisibilityChange = () => {
    if (document.hidden && autoContinue) {
      setNeedsFocus(true);
      // Thông báo user
    } else {
      setNeedsFocus(false);
    }
  };
  
  document.addEventListener('visibilitychange', handleVisibilityChange);
  return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
}, [autoContinue]);
```

### **C. Thêm PIP Mode**
```jsx
const [pipMode, setPipMode] = useState(false);

const togglePIP = async () => {
  if (pipMode) {
    await document.exitPictureInPicture();
  } else {
    // Tạo video element cho PIP
    const video = document.createElement('video');
    video.srcObject = liveStream;
    await video.requestPictureInPicture();
  }
  setPipMode(!pipMode);
};
```

## 📱 **Mobile Solutions:**

### **1. PWA (Progressive Web App)**
```json
// manifest.json
{
  "display": "standalone",
  "orientation": "portrait",
  "theme_color": "#000000"
}
```

### **2. Add to Home Screen**
- User có thể "Add to Home Screen"
- Chạy như native app
- Luôn on top khi mở

## 🖥️ **Desktop Solutions:**

### **1. Electron App**
```bash
npm install electron
# Tạo desktop app
```

### **2. Tauri App**
```bash
npm create tauri-app
# Rust-based, nhẹ hơn Electron
```

## ⚡ **Quick Implementation:**

### **Thêm vào App.tsx:**
```jsx
// Fullscreen button
const [isFullscreen, setIsFullscreen] = useState(false);

const toggleFullscreen = async () => {
  if (!document.fullscreenElement) {
    await document.documentElement.requestFullscreen();
    setIsFullscreen(true);
  } else {
    await document.exitFullscreen();
    setIsFullscreen(false);
  }
};

// Focus notification
useEffect(() => {
  const handleVisibilityChange = () => {
    if (document.hidden && autoContinue) {
      // Thông báo user focus tab
      alert('Tab cần focus để nhận diện liên tục!');
    }
  };
  
  document.addEventListener('visibilitychange', handleVisibilityChange);
  return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
}, [autoContinue]);
```

## 🎯 **Khuyến nghị:**

1. **Fullscreen Mode** - Dễ implement nhất
2. **PWA** - Tốt cho mobile
3. **Desktop App** - Tốt nhất cho desktop
4. **Focus Notification** - Backup solution

## 📋 **Implementation Priority:**

1. ✅ **Fullscreen button** (5 phút)
2. ✅ **Focus notification** (10 phút)  
3. ✅ **PWA manifest** (15 phút)
4. ✅ **Desktop app** (1-2 giờ)

Bạn muốn implement cái nào trước?
