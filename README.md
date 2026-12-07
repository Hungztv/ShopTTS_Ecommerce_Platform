<div align="center">

# ShopTTS — Multi-Vendor E-Commerce Platform

**Nền tảng thương mại điện tử đa gian hàng tích hợp AI tư vấn mua sắm (RAG), thanh toán MoMo, ví người bán (Escrow), xử lý khiếu nại và nhắn tin thời gian thực.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://shop-tts-ecommerce-platform.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js%2016-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React%2019-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![.NET](https://img.shields.io/badge/.NET%2010-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![PostgreSQL](https://img.shields.io/badge/Supabase%20PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript%205-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

[Truy cập ứng dụng](https://shop-tts-ecommerce-platform.vercel.app) • [Tính năng chính](#-tính-năng-chính) • [Ảnh giao diện](#-ảnh-giao-diện) • [Kiến trúc hệ thống](#-kiến-trúc-hệ-thống) • [Cài đặt local](#-cài-đặt--chạy-local)

</div>

---

## 🌐 Truy cập trực tuyến (Live Demo)

| Thành phần | Đường dẫn | Nền tảng |
| :--- | :--- | :--- |
| **Storefront (Web App)** | https://shop-tts-ecommerce-platform.vercel.app | Vercel (Next.js 16) |
| **Backend API** | Triển khai qua Docker (`backend/render.yaml`) | Render (ASP.NET Core 10) |
| **Database & Storage** | PostgreSQL 17 + `pgvector` + Auth + Storage | Supabase |

> **Lưu ý về tài khoản trải nghiệm & bảo mật:**
> - Khách tham quan có thể tự do duyệt sản phẩm, tìm kiếm nhanh (`Ctrl/Cmd + K`), so sánh sản phẩm, xem hệ thống gian hàng, trải nghiệm Trợ lý AI và đăng ký tài khoản Khách hàng / gửi yêu cầu mở Shop mới trực tiếp trên ứng dụng.
> - **Không công khai tài khoản Quản trị viên (Admin)** trong repository để đảm bảo an toàn dữ liệu production. Chi tiết đầy đủ các phân hệ Quản trị (Admin) và Kênh Người Bán (Seller) được trình bày ở mục [Ảnh giao diện](#-ảnh-giao-diện) và [Phân hệ quản trị & người bán](#-quản-trị-viên-admin-portal).

---

## ✨ Tính năng chính

### 🛒 Khách hàng (Customer Storefront)
- **Khám phá & tìm kiếm thông minh:** Trang chủ nổi bật với sân khấu sản phẩm 3D, Flash Sale đếm ngược, kho Voucher, danh mục, tìm kiếm tức thì (`Cmd+K`), bộ lọc đa tiêu chí theo danh mục, thương hiệu và khoảng giá.
- **Chi tiết & so sánh sản phẩm:** Xem ảnh tương tác 3D + phóng to, ước tính trả góp 0%, đánh giá/xếp hạng sao sản phẩm & gian hàng, so sánh song song nhiều sản phẩm, danh sách yêu thích (Wishlist).
- **Giỏ hàng & thanh toán:** Slide-over Cart Drawer, áp dụng mã giảm giá (Coupon), thanh toán trực tuyến qua **MoMo Payment Gateway (v2)** và theo dõi trạng thái đơn hàng theo thời gian thực.
- **Trợ lý AI mua sắm (RAG Chatbot):** Kết hợp **pgvector** + **Google Gemini Embeddings** + **Groq LLM** để nhận diện ý định, tư vấn sản phẩm theo ngân sách, so sánh ưu/nhược điểm và trích dẫn trực tiếp sản phẩm trên sàn.
- **Nhắn tin trực tiếp (Real-time Chat):** Chat thời gian thực giữa Người mua và Gian hàng sử dụng **SignalR**.
- **Khiếu nại & bảo vệ người mua:** Gửi yêu cầu khiếu nại/hoàn tiền cho đơn hàng có vấn đề gắn với cơ chế giữ tiền trung gian (Escrow).

### 🏪 Kênh Người Bán (Seller Portal — `/seller`)
- **Đăng ký mở gian hàng:** Người dùng gửi hồ sơ đăng ký kinh doanh trực tuyến và chờ Admin phê duyệt.
- **Thống kê doanh thu (`/seller/analytics`):** Theo dõi doanh thu, số lượng đơn hàng và hiệu quả bán hàng của shop.
- **Quản lý sản phẩm & đơn hàng (`/seller/products`, `/seller/orders`):** Đăng bán, cập nhật tồn kho, upload ảnh lên Supabase Storage, xác nhận & xử lý vận chuyển đơn hàng theo shop.
- **Ví người bán & rút tiền (`/seller/wallet`):** Quản lý số dư chờ đối soát (Escrow), số dư khả dụng, lịch sử giao dịch ví và tạo yêu cầu rút tiền.

### 🛡️ Quản trị viên (Admin Portal — `/admin`)
Phân quyền chặt chẽ bằng RBAC (chỉ tài khoản có role `Admin` mới truy cập được):
- **Dashboard tổng quan (`/admin`):** Thống kê tổng doanh thu, người dùng, đơn hàng, sản phẩm và hoạt động toàn sàn.
- **Quản lý khiếu nại & đối soát Escrow (`/admin/disputes`):** Xem bằng chứng khiếu nại, phân xử hoàn tiền cho khách hoặc giải ngân về ví shop.
- **Duyệt đăng ký mở Shop (`/admin/shop-requests`):** Phê duyệt hoặc từ chối hồ sơ đăng ký kinh doanh của người bán mới.
- **Quản lý vận hành toàn sàn:** Đơn hàng (`/admin/orders`), Sản phẩm (`/admin/products`), Danh mục (`/admin/categories`), Thương hiệu (`/admin/brands`), Mã giảm giá (`/admin/coupons`), Banner/Slider (`/admin/sliders`), Người dùng (`/admin/users`) và Tin nhắn liên hệ (`/admin/messages`).

---

## 📸 Ảnh giao diện

### 1. Giao diện Khách hàng (Storefront & AI Assistant)

#### Trang chủ Flagship — Hero 3D Stage, Flash Sale & Danh mục
![Trang chủ ShopTTS](docs/screenshots/storefront-home.png)

#### Danh mục sản phẩm & Bộ lọc thông minh
![Danh sách sản phẩm ShopTTS](docs/screenshots/storefront-products.png)

#### Chi tiết sản phẩm — Hiệu ứng 3D, Trả góp 0% & Thông tin Gian hàng xác thực
![Chi tiết sản phẩm ShopTTS](docs/screenshots/storefront-product-detail.png)

#### Hệ thống Gian hàng đa nhà bán (Multi-Vendor Directory)
![Hệ thống gian hàng ShopTTS](docs/screenshots/storefront-shops.png)

#### Trợ lý mua sắm AI (RAG Chatbot — Groq + Gemini Embeddings)
![Trợ lý AI ShopTTS](docs/screenshots/storefront-ai-chatbot.png)

---

### 2. Giao diện Quản trị viên (Admin Portal) & Kênh Người Bán (Seller Portal)

Vì tài khoản Admin không được công khai cho người dùng cuối, dưới đây là cấu trúc chi tiết các màn hình quản trị trong hệ thống:

| Phân hệ | Đường dẫn | Chức năng chính |
| :--- | :--- | :--- |
| **Admin Dashboard** | `/admin` | Biểu đồ & chỉ số KPI toàn sàn (doanh thu, đơn hàng, sản phẩm, người dùng) |
| **Quản lý đơn hàng** | `/admin/orders` | Theo dõi vòng đời đơn hàng, cập nhật trạng thái và xem chi tiết từng đơn |
| **Khiếu nại & Escrow** | `/admin/disputes` | Xử lý tranh chấp đơn hàng, quyết định hoàn tiền người mua hoặc giải ngân cho shop |
| **Duyệt mở Shop** | `/admin/shop-requests` | Kiểm duyệt hồ sơ đăng ký kinh doanh, kích hoạt gian hàng mới |
| **Danh mục & Catalog** | `/admin/products`, `/categories`, `/brands`, `/coupons`, `/sliders` | Quản trị tập trung toàn bộ dữ liệu sản phẩm, khuyến mãi và hiển thị |
| **Người dùng & Liên hệ** | `/admin/users`, `/admin/messages` | Phân quyền tài khoản, theo dõi và phản hồi tin nhắn hỗ trợ |
| **Kênh Người Bán** | `/seller/analytics`, `/seller/orders`, `/seller/products`, `/seller/wallet` | Phân tích doanh thu shop, xử lý đơn hàng và ví đối soát/rút tiền |

<!--
Hướng dẫn bổ sung ảnh chụp màn hình Admin/Seller:
Sau khi đăng nhập tài khoản Admin trên local hoặc production, lưu ảnh chụp vào thư mục `docs/screenshots/` với tên tương ứng và bỏ comment các dòng dưới đây:

#### Admin Dashboard — Tổng quan hệ thống
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

#### Admin — Quản lý Khiếu nại & Đối soát Escrow
![Admin Disputes & Escrow](docs/screenshots/admin-disputes.png)

#### Admin — Duyệt hồ sơ đăng ký Gian hàng
![Admin Shop Requests](docs/screenshots/admin-shop-requests.png)

#### Seller — Ví người bán & Lịch sử giao dịch
![Seller Wallet](docs/screenshots/seller-wallet.png)
-->

---

## 🏗️ Kiến trúc hệ thống

Hệ thống được thiết kế tách biệt hoàn toàn Frontend và Backend theo mô hình **Clean Architecture + CQRS (MediatR)**:

```mermaid
flowchart LR
    User["Khách hàng / Seller / Admin"] --> FE["Next.js 16 Frontend\n(Vercel)"]
    FE -- "REST API + JWT" --> API["ASP.NET Core 10 API\n(Clean Architecture + CQRS)"]
    FE -- "WebSockets (SignalR)" --> API
    API --> DB[("Supabase PostgreSQL 17\n+ pgvector")]
    API --> SupaAuth["Supabase Auth & Storage"]
    API --> AI["Groq LLM + Gemini Embeddings\n(RAG Chatbot)"]
    API --> MoMo["MoMo Payment Gateway v2"]
    API --> SMTP["Gmail SMTP Email"]
```

### Cấu trúc thư mục

```text
ShopTTS_Ecommerce_Platform/
├── backend/
│   ├── ShopxBase.Domain/          # Entities, Enums, Domain Exceptions, Repository Interfaces
│   ├── ShopxBase.Application/     # CQRS Commands/Queries, MediatR Handlers, DTOs, Validators
│   ├── ShopxBase.Infrastucture/   # EF Core 9 DbContext, Migrations, Repositories, External Services
│   ├── ShopxBase.Api/             # 27 REST Controllers, SignalR Hubs, Middleware, Swagger
│   ├── Database/                  # SQL Triggers (Supabase Auth user sync)
│   ├── Dockerfile                 # Multi-stage .NET 10 Docker image (port 10000)
│   └── render.yaml                # Render deployment blueprint (Singapore region)
├── frontend/
│   ├── app/
│   │   ├── (public)/              # Storefront: Home, Products, Shops, Deals, Cart, Checkout, Chat
│   │   ├── (auth)/                # Login, Register, Forgot/Reset Password, OAuth Callback
│   │   ├── account/               # Profile, Orders, Wishlist, Shop Registration
│   │   ├── seller/                # Seller Analytics, Products, Orders, Shop Profile, Wallet
│   │   └── admin/                 # Admin Dashboard, Orders, Disputes, Shop Requests, CRUD
│   ├── components/                # UI Components, 3D Stage, CartDrawer, CommandSearch, ChatBot
│   ├── contexts/                  # Auth, Cart, Wishlist, Compare, Notification, SignalR, StorefrontUI
│   └── lib/services/              # API clients & typed domain services
└── docs/
    └── screenshots/               # Ảnh minh họa giao diện cho README
```

---

## 🛠️ Công nghệ sử dụng

| Lớp | Công nghệ |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router, Turbopack), React 19, TypeScript 5, Tailwind CSS 4, Lucide Icons, Sonner, React Hook Form + Zod 4, `@microsoft/signalr`, Axios |
| **Backend** | ASP.NET Core 10, Entity Framework Core 9, MediatR (CQRS), AutoMapper, FluentValidation, ASP.NET Core Identity, SignalR, Swashbuckle Swagger |
| **Database & Cloud** | Supabase PostgreSQL 17, `pgvector`, Supabase Auth (Email + Google/GitHub OAuth), Supabase Storage |
| **AI & Thanh toán** | Groq API (LLM tư vấn mua sắm), Google Gemini Embeddings (Vector Search / RAG), MoMo Payment API v2, Gmail SMTP |
| **Triển khai (DevOps)** | Vercel (Frontend), Render + Docker (Backend), GitHub CI/CD |

---

## 🚀 Cài đặt & Chạy Local

### Yêu cầu môi trường
- **Node.js** `>= 20` và `npm`
- **.NET SDK** `10.0`
- Tài khoản **Supabase** (PostgreSQL + Auth + Storage) và API keys (Groq, Gemini, MoMo sandbox nếu sử dụng các tính năng tương ứng)

### 1. Clone repository

```bash
git clone https://github.com/Hungztv/ShopTTS_Ecommerce_Platform.git
cd ShopTTS_Ecommerce_Platform
```

### 2. Cấu hình & chạy Backend

Tạo file `backend/.env` với các biến môi trường cần thiết:

```env
# Supabase PostgreSQL
SUPABASE_HOST=your-db-host.pooler.supabase.com
SUPABASE_PORT=5432
SUPABASE_DATABASE=postgres
SUPABASE_USER=postgres.your-project-ref
SUPABASE_PASSWORD=your-db-password

# Supabase Auth & Storage
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_JWT_SECRET=your-jwt-secret
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# JWT
JWT_SECRET=your-secure-jwt-secret-key
JWT_ISSUER=ShopxBaseAPI
JWT_AUDIENCE=ShopxBaseClient
JWT_EXPIRY_MINUTES=60

# AI Chatbot (RAG)
GROQ_API_KEY=your-groq-api-key
GROQ_MODEL=openai/gpt-oss-120b
GEMINI_API_KEY=your-gemini-api-key

# Email SMTP (tùy chọn)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_MAIL=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_DISPLAY_NAME=ShopTTS Support
EMAIL_ENABLE_SSL=true

# MoMo Payment Sandbox (tùy chọn)
MOMO_PARTNER_CODE=your-partner-code
MOMO_ACCESS_KEY=your-access-key
MOMO_SECRET_KEY=your-secret-key
MOMO_RETURN_URL=http://localhost:3000/payment/momo-callback
MOMO_NOTIFY_URL=http://localhost:5266/api/MomoPayment/ipn
```

Khởi chạy Backend API:

```bash
cd backend
dotnet restore ShopxBase.slnx
dotnet run --project ShopxBase.Api/ShopxBase.Api.csproj
```

- **API Base:** `http://localhost:5266`
- **Swagger UI:** `http://localhost:5266/swagger`
- **Health Check:** `http://localhost:5266/health`

### 3. Cấu hình & chạy Frontend

Tạo file `frontend/.env` (tham khảo `frontend/.env.example`):

```env
NEXT_PUBLIC_API_URL=http://localhost:5266/api
```

Cài đặt dependencies và khởi chạy:

```bash
cd frontend
npm install
npm run dev
```

Truy cập ứng dụng tại: **http://localhost:3000**

---

## 📦 Triển khai Production

- **Frontend (Vercel):** Kết nối repo GitHub với Root Directory là `frontend`, thiết lập biến môi trường `NEXT_PUBLIC_API_URL` trỏ về URL backend production.
- **Backend (Render):** Sử dụng sẵn [backend/Dockerfile](backend/Dockerfile) và [backend/render.yaml](backend/render.yaml) (cổng mặc định `10000`, health check tại `/health`). Đảm bảo cấu hình đầy đủ biến môi trường trên Render Dashboard và khai báo domain frontend trong danh sách CORS tại `backend/ShopxBase.Api/Program.cs`.

---

## 📄 Giấy phép & Tác giả

Dự án đồ án tốt nghiệp **ShopTTS E-Commerce Platform** — phát triển bởi **[Hungztv](https://github.com/Hungztv)**.
