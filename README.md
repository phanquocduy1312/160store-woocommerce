# 160Store - Website Thương mại điện tử

Website bán quần áo nam với đầy đủ tính năng quản lý sản phẩm, đơn hàng, voucher và người dùng.

## 🚀 Công nghệ

### Frontend
- TypeScript
- Tailwind CSS
- MVC Pattern
- SPA (Single Page Application)

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Cloudinary (Image Storage)
- Nodemailer (Email Service)

## 📦 Cài đặt

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Cập nhật .env với thông tin của bạn
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run build
# Mở index.html với Live Server (port 5500)
```

## 🔧 Environment Variables

### Backend (.env)
```
PORT=5001
MONGODB_URL=your_mongodb_uri
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
FRONTEND_URL=http://localhost:5501
```

## 📚 Tài liệu

- [Hướng dẫn Deploy](HUONG_DAN_DEPLOY.md) - Deploy lên GitHub & Vercel
- [Checklist Deploy](DEPLOY_CHECKLIST.md) - Checklist nhanh
- [Tổng quan dự án](TONG_QUAN_DU_AN.md) - Kiến trúc và tính năng
- [Database ERD](DATABASE_ERD.md) - Thiết kế database
- [Chức năng](CHUC_NANG.md) - Danh sách chức năng
- [Test Plan](TEST_PLAN.md) - Kế hoạch kiểm thử

## 🎯 Tính năng chính

### Khách hàng
- Xem sản phẩm, tìm kiếm, lọc theo danh mục
- Thêm vào giỏ hàng, áp dụng voucher
- Đặt hàng, tra cứu đơn hàng
- Đăng ký, đăng nhập, quản lý tài khoản
- Đánh giá sản phẩm

### Quản trị viên
- Quản lý sản phẩm (CRUD)
- Quản lý đơn hàng (cập nhật trạng thái)
- Quản lý voucher (CRUD)
- Quản lý người dùng
- Quản lý danh mục
- Dashboard thống kê

## 🔗 Links

- **Live Demo:** [https://160store.vercel.app](https://160store.vercel.app)
- **API Backend:** [https://160store-backend.vercel.app](https://160store-backend.vercel.app)
- **GitHub:** [https://github.com/YOUR_USERNAME/160store](https://github.com/YOUR_USERNAME/160store)

## 📄 License

Private - Dự án học tập

## 👨‍💻 Author

Dự án được phát triển bởi [Phan Quooc Duy]

---

**Chúc bạn sử dụng vui vẻ! 🎉**
