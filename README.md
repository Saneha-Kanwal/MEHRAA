# 👗 MEHRAA - Women's Clothing E-Commerce Platform

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14+-316192?style=for-the-badge&logo=postgresql)
![Prisma](https://img.shields.io/badge/Prisma-5.19-2D3748?style=for-the-badge&logo=prisma)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=for-the-badge&logo=bootstrap)

**A complete, production-grade e-commerce platform for women's clothing in Pakistan**

[Features](#-features) • [Tech Stack](#-technology-stack) • [Architecture](#-system-architecture) • [Setup](#-getting-started) • [API Docs](#-api-documentation)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [Database Schema](#-database-schema)
- [User Flows](#-user-flows)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Security](#-security)
- [Performance](#-performance)
- [Deployment](#-deployment)

---

## 🎯 Overview

MEHRAA is a full-stack e-commerce platform specifically designed for women's clothing in Pakistan. The platform features an AI-powered shopping assistant, comprehensive product management, secure authentication, and a seamless shopping experience with support for multiple languages (English/Urdu).

### Key Highlights

- 🤖 **AI Shopping Assistant** - Natural language product search and size recommendations
- 🛍️ **Complete E-Commerce** - Product catalog, cart, checkout, and order management
- 👗 **Virtual Try-On (Photo Upload)** - Upload your picture and preview outfit application
- 👨‍💼 **Admin Dashboard** - Full CRUD operations for products, categories, and orders
- 🔐 **Secure Authentication** - JWT-based auth with separate user and admin systems
- 📱 **Responsive Design** - Mobile-first, works on all devices
- 🎨 **Modern UI** - Beautiful animations and Limelight.pk-inspired design
- 🌐 **Bilingual Support** - English and Urdu language support

---

## 🎯 UI 

<img width="1365" height="650" alt="image" src="https://github.com/user-attachments/assets/f79216d7-2cd2-47c3-8384-4fc5429b140d" />

<img width="1366" height="643" alt="image" src="https://github.com/user-attachments/assets/abbbf4a6-f893-4779-a5ed-0d9c06bb239d" />
<img width="1366" height="643" alt="image" src="https://github.com/user-attachments/assets/7440e56c-5ec2-4a70-9d9e-440d5f48398c" />
<img width="1366" height="643" alt="image" src="https://github.com/user-attachments/assets/ff544a5b-e68d-4faa-99e6-714f62140641" />
<img width="1366" height="643" alt="image" src="https://github.com/user-attachments/assets/fb97aaf4-70d1-4a56-90ed-478c121d3bc7" />
<img width="1366" height="643" alt="image" src="https://github.com/user-attachments/assets/98f78712-3402-4d15-929d-3b08f532322d" />
<img width="1366" height="643" alt="image" src="https://github.com/user-attachments/assets/3885b1ac-d6d9-4cfc-a662-935722dbd69c" />
<img width="1363" height="646" alt="image" src="https://github.com/user-attachments/assets/3712e2af-5033-4707-9b04-daf49075d2f2" />
<img width="1363" height="646" alt="image" src="https://github.com/user-attachments/assets/fe703b74-ed3f-4ed5-8204-fe234cf1f7db" />
<img width="1365" height="650" alt="image" src="https://github.com/user-attachments/assets/1bc4ed35-0a63-4808-8e3e-3446248cfefc" />
<img width="1365" height="650" alt="image" src="https://github.com/user-attachments/assets/a51913be-4c44-4282-81c1-9df34b15c04f" />
<img width="1365" height="650" alt="image" src="https://github.com/user-attachments/assets/410101ce-aaa4-48df-b232-64191732907c" />
<img width="1365" height="650" alt="image" src="https://github.com/user-attachments/assets/e2239d9f-abc3-4806-90ca-0559d3a2d086" />
<img width="1365" height="650" alt="image" src="https://github.com/user-attachments/assets/bcda6569-146a-4f0c-b791-5f6b23ace2bc" />
<img width="1365" height="650" alt="image" src="https://github.com/user-attachments/assets/7d9625df-80c4-4687-baf5-2f9b2edcfc69" />
<img width="1365" height="650" alt="image" src="https://github.com/user-attachments/assets/133d303a-60da-4afc-8b8a-ce2ea2c81ff9" />
<img width="1365" height="650" alt="image" src="https://github.com/user-attachments/assets/0fb81087-a87a-4df9-ab20-e44b3017ddd7" />
<img width="1365" height="650" alt="image" src="https://github.com/user-attachments/assets/72337f22-b4ee-4d1c-b30f-03cd69f27148" />
<img width="1365" height="650" alt="image" src="https://github.com/user-attachments/assets/80b3a304-68f7-4f8e-885d-194c2dd00302" />
<img width="1365" height="650" alt="image" src="https://github.com/user-attachments/assets/9434dc0d-55e5-46f0-bffb-0b85ac343c82" />





## ✨ Features

### 👤 User Features

| Feature | Description |
|---------|-------------|
| **Authentication** | Secure registration and login with JWT tokens |
| **Product Browsing** | Browse products with advanced filters (color, size, price, category) |
| **Product Details** | Detailed product pages with image galleries, size/color selection |
| **Shopping Cart** | Add, update, and remove items from cart |
| **Checkout** | Secure checkout with COD (Cash on Delivery) payment |
| **Order Management** | View order history and track order status |
| **Profile Management** | Update personal information and delivery address |
| **AI Assistant** | Natural language product search and size recommendations |
| **Virtual Try-On** | Upload a photo (JPG/PNG) and generate AI-based outfit try-on result |
| **Favorites** | Save products with heart button and view on Favorites page |
| **Delivery Confirmation** | Confirm order delivery after receiving items |

### 👨‍💼 Admin Features

| Feature | Description |
|---------|-------------|
| **Admin Authentication** | Separate admin login system |
| **Product Management** | Create, read, update, and delete products |
| **Image Upload** | Upload multiple product images |
| **Category Management** | Manage product categories |
| **Order Management** | View all orders and update order status |
| **Stock Management** | Track and manage product inventory |
| **Shipping Settings** | Configure shipping charges |
| **Dashboard Analytics** | View sales and order statistics |

### 🤖 AI Assistant Features

| Feature | Description |
|---------|-------------|
| **Natural Language Processing** | Understand user queries in English and Urdu |
| **Smart Product Search** | Filter products by color, size, price, category, height, weight |
| **Size Recommendations** | Recommend sizes based on body measurements |
| **Conversation Context** | Maintain conversation context across messages |
| **Intent Classification** | Classify user intents (search, size help, general) |
| **Slot Filling** | Extract product preferences from natural language |

---

## 🛠️ Technology Stack

### **Frontend Technologies**

| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 14.2.0 | React framework with App Router |
| **React** | 18.3.0 | UI library for building components |
| **React DOM** | 18.3.0 | React rendering for web |
| **Bootstrap** | 5.3.3 | CSS framework for responsive design |
| **CSS3** | - | Custom animations and styling |

### **Backend Technologies**

| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js API Routes** | 14.2.0 | Server-side API endpoints |
| **Node.js** | 18+ | JavaScript runtime environment |
| **Edge Runtime** | - | Middleware and edge functions |

### **Database & ORM**

| Technology | Version | Purpose |
|------------|---------|---------|
| **PostgreSQL** | 14+ | Relational database |
| **Prisma** | 5.19.0 | Type-safe ORM and database toolkit |
| **Prisma Client** | 5.19.0 | Auto-generated database client |

### **Authentication & Security**

| Technology | Version | Purpose |
|------------|---------|---------|
| **JWT (jsonwebtoken)** | 9.0.2 | JSON Web Tokens for authentication |
| **JOSE** | 6.1.2 | JWT handling in Edge Runtime |
| **bcryptjs** | 2.4.3 | Password hashing (12 rounds) |
| **httpOnly Cookies** | - | Secure token storage |

### **Validation & Utilities**

| Technology | Version | Purpose |
|------------|---------|---------|
| **Zod** | 3.23.8 | Schema validation library |
| **dotenv** | 17.2.3 | Environment variable management |

### **Image Services**

| Service | Purpose |
|---------|---------|
| **Unsplash API** | Product image generation |
| **Gemini API (optional)** | AI image generation path for virtual try-on |
| **Next.js Image** | Image optimization and lazy loading |
| **Local Uploads** | Admin-uploaded product images |

### **Development Tools**

| Tool | Version | Purpose |
|------|---------|---------|
| **ESLint** | 8.57.0 | Code linting |
| **Next.js ESLint Config** | 14.2.0 | Next.js-specific linting rules |
| **Prisma Studio** | 5.19.0 | Database GUI |

---

## 🏗️ System Architecture

### **High-Level Architecture**

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │   Browser    │  │   Mobile     │  │   Tablet     │           │
│  │   (Desktop)  │  │   (iOS/And)  │  │   (iPad)     │           │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘           │
│         │                  │                  │                 │
└─────────┼──────────────────┼──────────────────┼─────────────────┘
          │                  │                  │
          └──────────────────┼──────────────────┘
                             │
                    ┌────────▼────────┐
                    │   Next.js App   │
                    │   (Frontend)    │
                    └────────┬────────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
    ┌─────▼─────┐    ┌───────▼──────┐    ┌──────▼──────┐
    │  Pages    │    │  Components   │   │  Middleware │
    │  (Routes) │    │  (React UI)   │   │  (Auth)     │
    └───────────┘    └───────────────┘   └─────────────┘
          │                  │                  │
          └──────────────────┼──────────────────┘
                             │
                    ┌────────▼────────┐
                    │   API Routes    │
                    │   (Backend)     │
                    └────────┬────────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
    ┌─────▼─────┐    ┌───────▼──────┐   ┌──────▼──────┐   ┌──────────────┐
    │   Auth    │    │   Products   │   │    Agent    │   │   Try-On     │
    │   APIs    │    │     APIs     │   │    APIs     │   │    APIs      │
    └───────────┘    └──────────────┘   └─────────────┘   └──────────────┘
          │                  │                  │
          └──────────────────┼──────────────────┘
                             │
                    ┌────────▼────────┐
                    │  Business Logic  │
                    │   (lib/)         │
                    └────────┬────────┘
                             │
          ┌──────────────────┼──────────────────┐
          │                  │                  │
    ┌─────▼─────┐    ┌───────▼──────┐   ┌──────▼──────┐
    │   Auth    │    │   Product    │   │    NLP      │
    │  Utils    │    │   Search     │   │   Parser    │
    └───────────┘    └──────────────┘   └─────────────┘
          │                  │                  │
          └──────────────────┼──────────────────┘
                             │
                    ┌────────▼────────┐
                    │  Prisma Client  │
                    │   (ORM Layer)   │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │   PostgreSQL    │
                    │   (Database)    │
                    └─────────────────┘
```

### **Component Architecture**

```
┌─────────────────────────────────────────────────────────────┐
│                      APPLICATION LAYER                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              PAGES (app/)                            │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐            │   │
│  │  │  Shop    │  │   Auth   │  │  Admin   │            │   │
│  │  │  Pages   │  │  Pages   │  │  Pages   │            │   │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘            │   │
│  └───────┼─────────────┼─────────────┼──────────────────┘   │
│          │             │             │                      │
│  ┌───────▼─────────────▼─────────────▼──────────────────┐   │
│  │         COMPONENTS (components/)                     │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐            │   │
│  │  │ Products │  │   Cart   │  │  Agent   │  │ Try-On  │   │
│  │  │  Admin   │  │ Checkout │  │  Profile │  │  Layout │   │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘            │   │ 
│  └───────┼─────────────┼─────────────┼──────────────────┘   │
│          │             │             │                      │
│  ┌───────▼─────────────▼─────────────▼───────────────────┐  │
│  │         API ROUTES (app/api/)                         │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐             │  │
│  │  │  Auth    │  │ Products │  │  Orders  │  │ Try-On  │  │
│  │  │  Cart    │  │  Admin   │  │  Agent   │  │ Profile │  │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘             │  │
│  └───────┼─────────────┼─────────────┼───────────────────┘  │
│          │             │             │                      │
│  ┌───────▼─────────────▼─────────────▼────────────────────┐ │
│  │      BUSINESS LOGIC (lib/)                             │ │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐              │ │
│  │  │   Auth   │  │  Utils   │  │  Agent   │              │ │
│  │  │    DB    │  │  Images  │  │   NLP    │              │ │
│  │  └────┬─────┘  └────┬─────┘  └────┬─────┘              │ │
│  └───────┼─────────────┼─────────────┼────────────────────┘ │
│          │             │             │                      │
│  ┌───────▼─────────────▼─────────────▼───────────────────┐  │
│  │         DATABASE (Prisma + PostgreSQL)                │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### **AI Agent Architecture**

```
┌─────────────────────────────────────────────────────────────┐
│                    USER INPUT                               │
│              "Show me pink dresses under 5000"              │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │   Agent Chat Widget           │
        │   (components/agent/)         │
        └───────────────┬───────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │   API Route                   │
        │   /api/agent                  │
        └───────────────┬───────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   Intent     │ │    NLP       │ │   Session    │
│ Classifier   │ │   Parser     │ │   Manager    │
└──────┬───────┘ └──────┬───────┘ └──────┬───────┘
       │                │                │
       └────────────────┼────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │   Product Search              │
        │   (lib/agent/product-search)  │
        └───────────────┬───────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   Prisma     │ │   Size       │ │   Image      │
│   Query      │ │ Recommender  │ │   Generator  │
└──────┬───────┘ └──────┬───────┘ └──────┬───────┘
       │                │                │
       └────────────────┼────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │   Database (PostgreSQL)       │
        └───────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │   Formatted Response          │
        │   (Product Cards + Message)   │
        └───────────────────────────────┘
```

---

## 🗄️ Database Schema

### **Entity Relationship Diagram**

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│    User     │         │    Admin    │         │  Category   │
├─────────────┤         ├─────────────┤         ├─────────────┤
│ id (PK)     │         │ id (PK)     │         │ id (PK)     │
│ email       │         │ email       │         │ name        │
│ password    │         │ password    │         │ description │
│ name        │         │ createdAt   │         │ createdAt   │
│ phone       │         │ updatedAt   │         │ updatedAt   │
│ address     │         └─────────────┘         └──────┬──────┘
│ createdAt   │                                      │
│ updatedAt   │                                      │
└──────┬──────┘                                      │      
       │ 1                                           │ 1
       │                                             │
       │ ┌──────────────┐                            │
       │ │    Cart      │                            │
       │ ├──────────────┤                            │
       │ │ id (PK)      │                            │
       │ │ userId (FK)  │                            │
       │ │ createdAt    │                            │
       │ │ updatedAt    │                            │
       │ └──────┬───────┘                            │
       │        │                                    │
       │        │ *                                  │
       │        │                                    │
       │        ▼                                    │
       │ ┌──────────────┐                            │
       │ │  CartItem    │                            │
       │ ├──────────────┤                            │
       │ │ id (PK)      │                            │
       │ │ cartId (FK)  │                            │
       │ │ productId    │                            │
       │ │ variationId  │                            │
       │ │ quantity     │                            │
       │ └──────┬───────┘                            │
       │        │                                    │
       │        │ *                                  │
       │        │                                    │
       │        ▼                                    │
       │ ┌──────────────┐                            │
       │ │   Product    │◄───────────────────────────┘
       │ ├──────────────┤                            │
       │ │ id (PK)      │                            │
       │ │ title        │                            │
       │ │ description  │                            │
       │ │ categoryId   │                            │
       │ │ price        │                            │
       │ │ salePrice    │                            │
       │ │ createdAt    │                            │
       │ │ updatedAt    │                            │
       │ └──────┬───────┘                            │
       │        │                                    │
       │        │ *                                  │
       │        │                                    │
       │        ▼                                    │
       │ ┌──────────────┐                            │
       │ │ProductImage  │                            │
       │ ├──────────────┤                            │
       │ │ id (PK)      │                            │
       │ │ productId    │                            │
       │ │ url          │                            │
       │ │ displayOrder │                            │
       │ └──────────────┘                            │
       │        │ *                                  │
       │        │                                    │
       │        ▼                                    │
       │ ┌──────────────┐                            │
       │ │ProductVariation│                          │
       │ ├──────────────┤                            │
       │ │ id (PK)      │                            │
       │ │ productId    │                            │
       │ │ size         │                            │
       │ │ color        │                            │
       │ │ stockQuantity│                            │
       │ └──────┬───────┘                            │
       │        │ *                                  │
       │        │                                    │
       │        ▼                                    │
       │ ┌──────────────┐                            │
       │ │  OrderItem   │                            │
       │ ├──────────────┤                            │
       │ │ id (PK)      │                            │
       │ │ orderId (FK) │                            │
       │ │ productId    │                            │
       │ │ variationId  │                            │
       │ │ quantity     │                            │
       │ │ priceAtPurchase│                          │
       │ └──────┬───────┘                            │
       │        │ *                                  │
       │        │                                    │
       │        ▼                                    │
       │ ┌──────────────┐                            │
       │ │    Order     │                            │
       │ ├──────────────┤                            │
       │ │ id (PK)      │                            │
       │ │ orderNumber  │                            │
       │ │ userId (FK)  │                            │
       │ │ status       │                            │
       │ │ totalAmount  │                            │
       │ │ shippingCharges│                          │
       │ │ deliveryName │                            │
       │ │ deliveryPhone│                            │
       │ │ deliveryAddress│                          │
       │ └──────────────┘                            │
       │        │ *                                  │
       │        │                                    │
       │        ▼                                    │
       │ ┌──────────────┐                            │
       │ │ AgentSession │                            │
       │ ├──────────────┤                            │
       │ │ id (PK)      │                            │
       │ │ userId (FK)  │                            │
       │ │ slots_collected│                          │
       │ │ conversation_context│                     │
       │ │ last_intent  │                            │
       │ │ expiresAt    │                            │
       │ └──────────────┘                            │
       │ ┌──────────────┐                            │
       │ │  SizeChart   │                            │
       │ ├──────────────┤                            │
       │ │ id (PK)      │                            │
       │ │ product_type │                            │
       │ │ brand        │                            │
       │ │ size_label   │                            │
       │ │ measurement_ranges│                       │
       │ │ confidence_rules│                         │
       │ └──────────────┘                            │
       │ ┌──────────────┐                            │
       │ │ShippingCharge│                            │
       │ ├──────────────┤                            │
       │ │ id (PK)      │                            │
       │ │ amount      │                             │
       │ │ isActive    │                             │
       │ └──────────────┘                            │
       │                                             │
       └─────────────────────────────────────────────┘
```

### **Database Models**

| Model | Description | Key Fields |
|-------|-------------|------------|
| **User** | Customer accounts | email, password, name, phone, address |
| **Admin** | Admin accounts | email, password |
| **Category** | Product categories | name, description |
| **Product** | Product catalog | title, description, price, salePrice |
| **ProductImage** | Product images | url, displayOrder |
| **ProductVariation** | Size/color variations | size, color, stockQuantity |
| **Cart** | Shopping carts | userId |
| **CartItem** | Cart items | productId, variationId, quantity |
| **Order** | Customer orders | orderNumber, status, totalAmount |
| **OrderItem** | Order line items | productId, variationId, quantity |
| **ShippingCharge** | Shipping configuration | amount, isActive |
| **SizeChart** | Size recommendation data | product_type, size_label, measurement_ranges |
| **AgentSession** | AI agent conversations | userId, slots_collected, conversation_context |

---

## 🔄 User Flows

### **Shopping Flow**

```
┌─────────────┐
│   Homepage  │
└──────┬──────┘
       │
       ▼
┌─────────────┐      ┌─────────────┐
│  Browse     │─────▶│  Product    │
│  Products   │      │  Details    │
└──────┬──────┘      └──────┬──────┘
       │                     │
       │                     │
       ▼                     ▼
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│  Add to     │      │  Select     │      │  Virtual    │
│  Cart       │      │  Size/Color │      │  Try-On     │
└──────┬──────┘      └──────┬──────┘      └──────┬──────┘
       │                     │                     │
       │                     │                     ▼
       │                     │              ┌─────────────┐
       │                     │              │ Upload Photo│
       │                     │              │ + Apply     │
       │                     │              │ Dress (AI)  │
       │                     │              └──────┬──────┘
       │                     │                     │
       └──────────┬──────────┴──────────┬──────────┘
                  │                     │
                  ▼                     ▼
         ┌─────────────┐        ┌─────────────┐
         │   Cart      │        │  Save to    │
         │   Page      │        │ Favorites   │
         └──────┬──────┘        └──────┬──────┘
                │                      │
                ▼                      │
         ┌─────────────┐               │
         │  Checkout   │               │
         └──────┬──────┘               │
                │                      │
                ▼                      │
         ┌─────────────┐               │
         │  Order      │               │
         │  Confirmed  │               │
         └──────┬──────┘               │
                │                      │
                ▼                      ▼
         ┌─────────────┐        ┌─────────────┐
         │  Order      │        │ Favorites   │
         │  History    │        │   Page      │
         └─────────────┘        └─────────────┘
```

### **Authentication Flow**

```
┌─────────────┐
│  Register   │
│  / Login    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Validate   │
│  Credentials│
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Hash       │
│  Password   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Generate   │
│  JWT Token  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Set Cookie │
│  (httpOnly) │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Redirect   │
│  to Home    │
└─────────────┘
```

### **AI Agent Flow**

```
┌─────────────┐
│  User Query │
│  "Pink dress│
│  under 5000"│
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Intent     │
│ Classification│
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  NLP Parser │
│  Extract:   │
│  - Color    │
│  - Price    │
│  - Category │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Product    │
│  Search     │
│  (Prisma)   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Generate   │
│  Images     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Format     │
│  Response   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Display    │
│  Products   │
└─────────────┘
```

### **Virtual Try-On Flow (Uploaded Picture)**

```
┌─────────────┐
│ User clicks │
│ Try-On icon │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ TryOnModal  │
│ opens       │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Upload JPG/ │
│ PNG selfie  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ POST /api/  │
│ try-on/     │
│ process     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ AI Provider │
│ (Gemini/    │
│ Fashn)      │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Render      │
│ result image│
└──────┬──────┘
       │
       ├───────────────┐
       ▼               ▼
┌─────────────┐  ┌─────────────┐
│ Download    │  │ Save Gallery│
│ Result      │  │ (if auth)   │
└─────────────┘  └─────────────┘
```

### **Admin Product Management Flow**

```
┌─────────────┐
│  Admin      │
│  Login      │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Dashboard  │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Products   │
│  List       │
└──────┬──────┘
       │
       ├──────────────┐
       │              │
       ▼              ▼
┌─────────────┐  ┌─────────────┐
│  Create     │  │  Edit/Delete│
│  Product    │  │  Product    │
└──────┬──────┘  └──────┬──────┘
       │                │
       │                │
       ▼                ▼
┌─────────────┐  ┌─────────────┐
│  Upload     │  │  Update     │
│  Images     │  │  Database   │
└──────┬──────┘  └──────┬──────┘
       │                │
       └────────┬───────┘
                │
                ▼
         ┌─────────────┐
         │  Save to    │
         │  Database   │
         └─────────────┘
```

---

## 🚀 Getting Started

### **Prerequisites**

- **Node.js** 18+ and npm
- **PostgreSQL** 14+ database
- **Git** (for cloning)

### **Installation Steps**

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd clothingwebsite
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   # Database
   DATABASE_URL="postgresql://user:password@localhost:5432/clothingwebsite"
   
   # JWT Secrets (change in production!)
   JWT_SECRET="your-super-secret-jwt-key-change-in-production"
   JWT_ADMIN_SECRET="your-super-secret-admin-jwt-key-change-in-production"
   
   # Next.js
   NEXT_PUBLIC_BASE_URL="http://localhost:3000"
   
   # Admin Credentials (for seeding)
   ADMIN_EMAIL="admin@example.com"
   ADMIN_PASSWORD="admin123"
   ```

4. **Set up the database**
   ```bash
   # Generate Prisma Client
   npm run db:generate
   
   # Run migrations
   npm run db:migrate
   
   # Seed the database (creates admin user and categories)
   npm run db:seed
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   ```
   http://localhost:3000
   ```

### **Default Credentials**

After seeding:
- **Admin Email**: `admin@example.com` (or from `.env`)
- **Admin Password**: `admin123!` (or from `.env`)

⚠️ **Important**: Change these credentials in production!

---

## 📁 Project Structure

```
clothingwebsite/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication routes
│   │   ├── login/
│   │   └── register/
│   ├── (shop)/                   # Shop routes
│   │   ├── page.js              # Homepage
│   │   ├── products/            # Product listing & details
│   │   ├── cart/                # Shopping cart
│   │   ├── checkout/            # Checkout process
│   │   ├── profile/             # User profile & orders
│   │   ├── agent/               # AI agent page
│   │   ├── favorites/           # Favorite products page
│   │   ├── about/               # About page
│   │   └── terms/               # Terms page
│   ├── admin/                   # Admin dashboard
│   │   ├── page.js              # Admin dashboard
│   │   ├── products/            # Product management
│   │   ├── categories/         # Category management
│   │   ├── orders/              # Order management
│   │   ├── settings/           # Settings
│   │   └── shipping/           # Shipping settings
│   ├── api/                     # API routes
│   │   ├── auth/                # Authentication APIs
│   │   ├── products/            # Product APIs
│   │   ├── cart/                # Cart APIs
│   │   ├── orders/              # Order APIs
│   │   ├── admin/               # Admin APIs
│   │   ├── agent/               # AI agent APIs
│   │   ├── try-on/              # Virtual try-on APIs
│   │   └── profile/             # Profile APIs
│   ├── layout.js                # Root layout
│   ├── globals.css              # Global styles
│   ├── error.js                 # Error boundary
│   └── not-found.js             # 404 page
│
├── components/                   # React components
│   ├── admin/                   # Admin components
│   │   ├── AdminDashboardClient.js
│   │   ├── ProductsListClient.js
│   │   ├── ProductForm.js
│   │   └── ...
│   ├── agent/                   # AI agent components
│   │   ├── AgentChatWidget.js
│   │   ├── AgentChatWindow.js
│   │   ├── AgentMessage.js
│   │   └── ...
│   ├── auth/                    # Authentication components
│   │   ├── LoginForm.js
│   │   └── RegisterForm.js
│   ├── cart/                    # Cart components
│   │   ├── CartPageClient.js
│   │   └── CartItem.js
│   ├── checkout/                 # Checkout components
│   │   ├── CheckoutPageClient.js
│   │   ├── CheckoutForm.js
│   │   └── OrderSummary.js
│   ├── layout/                  # Layout components
│   │   ├── Header.js
│   │   ├── Footer.js
│   │   └── Navbar.js
│   ├── products/                # Product components
│   │   ├── ProductGrid.js
│   │   ├── ProductCard.js
│   │   ├── ProductDetails.js
│   │   ├── ProductFilters.js
│   │   ├── FavoriteButton.js
│   │   └── ProductImageGallery.js
│   ├── try-on/                  # Virtual try-on components
│   │   ├── TryOnButton.js
│   │   ├── TryOnModal.js
│   │   ├── TryOnLoading.js
│   │   ├── BeforeAfterComparison.js
│   │   ├── WebcamCapture.js
│   │   └── tryOnEngine.js
│   ├── profile/                 # Profile components
│   │   ├── ProfilePageClient.js
│   │   ├── OrderHistoryClient.js
│   │   └── ...
│   └── ui/                      # Reusable UI components
│       ├── Button.js
│       ├── Input.js
│       ├── Modal.js
│       ├── Toast.js
│       └── ...
│
├── lib/                         # Business logic & utilities
│   ├── agent/                   # AI agent logic
│   │   ├── intent-classifier.js
│   │   ├── nlp-parser.js
│   │   ├── product-search.js
│   │   ├── session-manager.js
│   │   └── size-recommender.js
│   ├── auth.js                  # Authentication utilities
│   ├── auth-edge.js             # Edge-compatible auth
│   ├── db.js                    # Prisma client
│   ├── try-on/                  # Try-on helper logic
│   ├── utils.js                 # General utilities
│   ├── validation.js            # Zod schemas
│   └── utils/
│       └── product-images.js    # Image generation
│
├── utils/                       # Additional utilities
│   ├── agent/                   # Agent utilities
│   │   ├── color-synonyms.js
│   │   ├── language-detector.js
│   │   ├── measurement-parser.js
│   │   └── product-type-synonyms.js
│   └── constants.js             # Constants
│
├── db/
│   └── prisma/
│       ├── schema.prisma        # Database schema
│       ├── seed.js              # Database seed script
│       └── migrations/          # Database migrations
│
├── public/                      # Static assets
│   ├── images/                  # Banner images
│   ├── uploads/                 # Product images
│   └── placeholder-product.jpg
│
├── styles/
│   └── globals.css              # Global CSS & animations
│
├── middleware.js                # Next.js middleware (auth)
├── next.config.js               # Next.js configuration
├── jsconfig.json                # JavaScript configuration
├── package.json                 # Dependencies
└── README.md                    # This file
```

---

## 📡 API Documentation

### **Authentication APIs**

#### `POST /api/auth/register`
Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "phone": "+923001234567"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

#### `POST /api/auth/login`
User login.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

#### `POST /api/auth/logout`
User logout.

#### `GET /api/auth/me`
Get current user.

#### `POST /api/auth/admin/login`
Admin login.

### **Product APIs**

#### `GET /api/products`
Get products with filters.

**Query Parameters:**
- `category` - Category ID
- `color` - Color filter
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `page` - Page number
- `limit` - Items per page

**Response:**
```json
{
  "products": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 10,
    "totalItems": 100
  }
}
```

#### `GET /api/products/[id]`
Get product details.

#### `GET /api/products/categories`
Get all categories.

#### `GET /api/products/colors`
Get available colors.

### **Cart APIs**

#### `GET /api/cart`
Get user's cart.

#### `POST /api/cart`
Add item to cart.

**Request Body:**
```json
{
  "productId": "uuid",
  "variationId": "uuid",
  "quantity": 1
}
```

#### `PUT /api/cart/[id]`
Update cart item quantity.

#### `DELETE /api/cart/[id]`
Remove cart item.

### **Order APIs**

#### `GET /api/orders`
Get user's orders.

#### `POST /api/orders`
Create order.

**Request Body:**
```json
{
  "deliveryName": "John Doe",
  "deliveryPhone": "+923001234567",
  "deliveryAddress": "123 Main St"
}
```

#### `GET /api/orders/[id]`
Get order details.

#### `PUT /api/orders/[id]/confirm-delivery`
Confirm order delivery.

### **Admin APIs**

#### `GET /api/admin/products`
Get all products (admin).

#### `POST /api/admin/products`
Create product (admin).

#### `PUT /api/admin/products/[id]`
Update product (admin).

#### `DELETE /api/admin/products/[id]`
Delete product (admin).

#### `GET /api/admin/orders`
Get all orders (admin).

#### `PUT /api/admin/orders/[id]/status`
Update order status (admin).

### **Agent APIs**

#### `POST /api/agent`
Process agent query.

**Request Body:**
```json
{
  "message": "Show me pink dresses under 5000",
  "sessionId": "uuid"
}
```

**Response:**
```json
{
  "message": "I found 5 pink dresses under PKR 5,000",
  "products": [...],
  "sessionId": "uuid"
}
```

### **Virtual Try-On APIs**

#### `POST /api/try-on/process`
Process virtual try-on generation using uploaded selfie + selected product image.

**Request Body:**
```json
{
  "selfieImage": "data:image/png;base64,...",
  "productImageUrl": "https://.../image.jpg",
  "productId": "uuid",
  "productTitle": "Delicate 2-Piece Outfit"
}
```

**Response:**
```json
{
  "success": true,
  "resultImage": "data:image/png;base64,..."
}
```

#### `GET /api/try-on/proxy-image?src=<encoded-url>`
Proxy image loader for external product image sources.

#### `POST /api/try-on/save-gallery`
Save try-on result for authenticated users (with graceful fallback if gallery table is not configured).

---

## 🔒 Security

### **Authentication & Authorization**

- ✅ **JWT Tokens** - Secure token-based authentication
- ✅ **httpOnly Cookies** - Prevents XSS attacks
- ✅ **Password Hashing** - bcryptjs with 12 rounds
- ✅ **Separate Admin Auth** - Isolated admin authentication system
- ✅ **Middleware Protection** - Route-level authentication checks

### **Input Validation**

- ✅ **Zod Schemas** - Type-safe validation for all inputs
- ✅ **SQL Injection Prevention** - Prisma parameterized queries
- ✅ **XSS Prevention** - React's built-in escaping
- ✅ **File Upload Validation** - Type and size checks

### **Security Best Practices**

- ✅ Environment variables for secrets
- ✅ CORS configuration
- ✅ Rate limiting (recommended for production)
- ✅ HTTPS enforcement (production)
- ✅ Virtual Try-On provider keys only on server-side env variables

---

## ⚡ Performance

### **Optimization Strategies**

1. **Database**
   - Indexed fields for fast queries
   - Prisma connection pooling
   - Optimized queries with `select`/`include`

2. **Frontend**
   - Next.js Image optimization
   - Server Components where appropriate
   - Code splitting and lazy loading
   - CSS animations (GPU-accelerated)
   - Asynchronous virtual try-on processing with loading/progress states

3. **Caching**
   - Static page generation
   - API response caching (recommended)

4. **Images**
   - Next.js Image component
   - Lazy loading
   - WebP/AVIF formats
   - Responsive image sizes

---

## 🚢 Deployment

### **Production Checklist**

- [ ] Update environment variables
- [ ] Change JWT secrets
- [ ] Change admin credentials
- [ ] Set up PostgreSQL database
- [ ] Configure `NEXT_PUBLIC_BASE_URL`
- [ ] Enable HTTPS
- [ ] Set up image CDN (optional)
- [ ] Configure virtual try-on provider keys (Gemini/Fashn)
- [ ] Configure error monitoring
- [ ] Set up backup strategy

### **Deployment Options**

- **Vercel** (Recommended for Next.js)
- **AWS** (EC2, ECS, or Lambda)
- **DigitalOcean** (App Platform)
- **Railway** (Simple deployment)
- **Heroku** (Traditional PaaS)

### **Environment Variables (Production)**

```env
DATABASE_URL="postgresql://user:password@host:5432/dbname"
JWT_SECRET="strong-random-secret-key"
JWT_ADMIN_SECRET="strong-random-admin-secret-key"
NEXT_PUBLIC_BASE_URL="https://yourdomain.com"
ADMIN_EMAIL="admin@yourdomain.com"
ADMIN_PASSWORD="strong-admin-password"
GEMINI_API_KEY="your-gemini-key"
GEMINI_MODEL="gemini-2.5-flash-image"
# Optional alternate provider
FASHN_IT_API_KEY="your-fashn-key"
NODE_ENV="production"
```

---

## 📝 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Seed the database |
| `npm run db:studio` | Open Prisma Studio |
| `npm run setup` | Full setup (generate + migrate + seed) |

---

## 🤝 Contributing

This is a production-grade project. When making changes:

1. Follow the existing code structure
2. Use JSDoc comments for complex logic
3. Validate all inputs with Zod
4. Handle errors gracefully
5. Test thoroughly before deployment

---

## 📄 License

Private project - All rights reserved.

---

## 📞 Support

For issues or questions, please contact the development team.

---

<div align="center">

**Built with ❤️ using Next.js, React, and PostgreSQL**

[⬆ Back to Top](#-elegance-boutique---womens-clothing-e-commerce-platform)

</div>
