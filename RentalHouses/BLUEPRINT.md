# Nyumba — Kenyan Property Rental Platform
## Complete System Blueprint & Architecture Specification

> **Version:** 1.0 MVP | **Date:** June 2026 | **Stack:** MERN + Tailwind + Cloudinary + JWT

---

## Table of Contents

1. [Platform Overview](#1-platform-overview)
2. [Design System](#2-design-system)
3. [Frontend Architecture & Folder Structure](#3-frontend-architecture)
4. [Backend Architecture & Folder Structure](#4-backend-architecture)
5. [Database Schema Design](#5-database-schema-design)
6. [API Specification](#6-api-specification)
7. [Authentication & Authorization](#7-authentication--authorization)
8. [State Management Strategy](#8-state-management-strategy)
9. [Error Handling Strategy](#9-error-handling-strategy)
10. [Security Best Practices](#10-security-best-practices)
11. [Validation Strategy](#11-validation-strategy)
12. [UI/UX Design System & Pages](#12-uiux-design-system--pages)
13. [Deployment Architecture](#13-deployment-architecture)
14. [Scalability & Future Upgrades](#14-scalability--future-upgrades)

---

## 1. Platform Overview

### Vision Statement
Nyumba ("house" in Swahili) is a trusted property rental marketplace for Kenya, eliminating scams, reducing search time from weeks to hours, and connecting tenants with verified landlords and agents.

### Core Problem → Solution Mapping

| Problem | Solution |
|---|---|
| Fake listings waste time and money | Listing moderation + verified badges |
| Agents request upfront payment | Agent verification workflow + reputation system |
| No way to know if a house is still vacant | Real-time availability status per listing |
| Tenants don't know where to start | Structured house request marketplace |
| No accountability for bad actors | Admin moderation, reports, account suspension |

### User Roles Summary

| Role | Primary Goal | Key Permissions |
|---|---|---|
| **Tenant** | Find a verified vacant house | Search, save, request, review |
| **Landlord** | Post and manage property listings | CRUD listings, respond to inquiries |
| **Agent** | Connect tenants to properties | Apply for verification, respond to requests |
| **Admin** | Keep platform trusted and clean | Moderate all content, verify agents, analytics |

---

## 2. Design System

### 2.1 Color Palette

```
Primary Brand Colors
─────────────────────────────────────────────────────
Sky Blue (Primary)         #3B82F6   → Buttons, links, CTAs
Light Sky (Surface)        #EFF6FF   → Card backgrounds, highlights
Soft Blue (Hover)          #2563EB   → Button hover states

Accent Colors
─────────────────────────────────────────────────────
Soft Green (Success/Verified)  #10B981   → Verified badges, success states
Light Green (Surface)          #ECFDF5   → Success backgrounds
Amber (Warning)                #F59E0B   → Pending states, warnings
Red (Danger)                   #EF4444   → Errors, destructive actions

Neutral / Background
─────────────────────────────────────────────────────
White                      #FFFFFF   → Page background, cards
Off White                  #F9FAFB   → Section backgrounds
Light Gray                 #F3F4F6   → Input backgrounds, dividers
Medium Gray                #9CA3AF   → Placeholder text, secondary labels
Dark Gray (Text)           #1F2937   → Primary body text
Text Secondary             #6B7280   → Subtitles, descriptions
Border                     #E5E7EB   → Default borders
Border Hover               #D1D5DB   → Input focus-adjacent
```

### 2.2 Typography

```
Font Families
─────────────────────────────────────────────────────
Headings:   'Plus Jakarta Sans', sans-serif  (Google Fonts)
Body:       'Inter', sans-serif              (Google Fonts)
Mono:       'JetBrains Mono', monospace      (for codes/IDs)

Type Scale (Tailwind classes)
─────────────────────────────────────────────────────
Display XL   text-4xl  (36px)  font-bold     — Hero headlines
Display L    text-3xl  (30px)  font-bold     — Page titles
H1           text-2xl  (24px)  font-semibold — Section headers
H2           text-xl   (20px)  font-semibold — Card titles
H3           text-lg   (18px)  font-medium   — Sub-sections
Body L       text-base (16px)  font-normal   — Main body text
Body S       text-sm   (14px)  font-normal   — Secondary text
Caption      text-xs   (12px)  font-normal   — Labels, badges
```

### 2.3 Spacing & Layout

```
Base spacing unit: 4px (Tailwind's default)
Container max-width: 1280px (max-w-7xl)
Section padding (desktop): px-8 py-16
Section padding (mobile):  px-4 py-8
Card padding:              p-5 or p-6
Grid columns (desktop):    12-column
Grid columns (tablet):     8-column
Grid columns (mobile):     4-column
```

### 2.4 Component Design Tokens

**Buttons**
```
Primary:    bg-blue-500  text-white   hover:bg-blue-600  rounded-lg px-5 py-2.5 font-medium
Secondary:  bg-white     text-blue-500 border border-blue-200 hover:bg-blue-50 rounded-lg
Ghost:      bg-transparent text-gray-600 hover:bg-gray-100 rounded-lg
Danger:     bg-red-500   text-white   hover:bg-red-600  rounded-lg
Sizes:      sm (px-3 py-1.5 text-sm) | md (px-5 py-2.5) | lg (px-7 py-3 text-lg)
```

**Cards**
```
Default:    bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition
Featured:   bg-white border-2 border-blue-300 rounded-xl shadow-md
Property:   bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all
```

**Badges**
```
Verified:   bg-green-100  text-green-700  rounded-full px-2.5 py-0.5 text-xs font-medium
Pending:    bg-amber-100  text-amber-700  rounded-full
Vacant:     bg-blue-100   text-blue-700   rounded-full
Occupied:   bg-gray-100   text-gray-600   rounded-full
Featured:   bg-orange-100 text-orange-700 rounded-full
```

**Inputs**
```
Default:    bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm
           focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-400
Error:      border-red-400 focus:ring-red-200
```

### 2.5 Border Radius Scale
```
Buttons, inputs, tags: rounded-lg    (8px)
Cards:                 rounded-xl    (12px)
Modals, large cards:   rounded-2xl   (16px)
Badges, pills:         rounded-full  (9999px)
Images:                rounded-xl or rounded-t-xl (for card tops)
```

### 2.6 Shadow Scale
```
sm:   shadow-sm   (0 1px 2px rgba(0,0,0,0.05))    — default cards
md:   shadow-md   (0 4px 6px rgba(0,0,0,0.07))    — hover states
lg:   shadow-lg   (0 10px 15px rgba(0,0,0,0.1))   — modals, dropdowns
```

---

## 3. Frontend Architecture

### 3.1 Folder Structure

```
nyumba-frontend/
├── public/
│   ├── favicon.ico
│   ├── logo.svg
│   └── og-image.png
├── src/
│   ├── assets/
│   │   ├── images/
│   │   │   ├── logo.svg
│   │   │   ├── hero-bg.jpg
│   │   │   └── empty-states/
│   │   └── icons/
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Select.jsx
│   │   │   ├── Textarea.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── Avatar.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Drawer.jsx
│   │   │   ├── Spinner.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── ErrorState.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── Rating.jsx
│   │   │   ├── Toast.jsx
│   │   │   └── ConfirmDialog.jsx
│   │   │
│   │   ├── layout/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── DashboardLayout.jsx
│   │   │   ├── PublicLayout.jsx
│   │   │   └── MobileNav.jsx
│   │   │
│   │   ├── property/
│   │   │   ├── PropertyCard.jsx
│   │   │   ├── PropertyGallery.jsx
│   │   │   ├── PropertyFilters.jsx
│   │   │   ├── PropertyMap.jsx
│   │   │   ├── PropertyAmenities.jsx
│   │   │   ├── PropertyStatus.jsx
│   │   │   ├── PropertyForm.jsx
│   │   │   ├── ImageUploader.jsx
│   │   │   └── PropertySkeleton.jsx
│   │   │
│   │   ├── search/
│   │   │   ├── SearchBar.jsx
│   │   │   ├── FilterPanel.jsx
│   │   │   ├── LocationSearch.jsx
│   │   │   ├── BudgetRangeSlider.jsx
│   │   │   └── SortDropdown.jsx
│   │   │
│   │   ├── auth/
│   │   │   ├── LoginForm.jsx
│   │   │   ├── RegisterForm.jsx
│   │   │   ├── ForgotPasswordForm.jsx
│   │   │   ├── RoleSelector.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   │
│   │   ├── reviews/
│   │   │   ├── ReviewCard.jsx
│   │   │   ├── ReviewForm.jsx
│   │   │   └── ReviewList.jsx
│   │   │
│   │   ├── notifications/
│   │   │   ├── NotificationBell.jsx
│   │   │   ├── NotificationItem.jsx
│   │   │   └── NotificationDropdown.jsx
│   │   │
│   │   └── agent/
│   │       ├── AgentCard.jsx
│   │       ├── VerificationBadge.jsx
│   │       ├── AgentProfileHeader.jsx
│   │       └── VerificationRequestForm.jsx
│   │
│   ├── pages/
│   │   ├── public/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── AboutPage.jsx
│   │   │   └── ContactPage.jsx
│   │   │
│   │   ├── auth/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   ├── ForgotPasswordPage.jsx
│   │   │   └── ResetPasswordPage.jsx
│   │   │
│   │   ├── tenant/
│   │   │   ├── TenantDashboard.jsx
│   │   │   ├── SearchResults.jsx
│   │   │   ├── PropertyDetails.jsx
│   │   │   ├── SavedProperties.jsx
│   │   │   ├── HouseRequests.jsx
│   │   │   ├── CreateRequest.jsx
│   │   │   ├── TenantNotifications.jsx
│   │   │   └── TenantProfile.jsx
│   │   │
│   │   ├── landlord/
│   │   │   ├── LandlordDashboard.jsx
│   │   │   ├── PropertyManagement.jsx
│   │   │   ├── CreateListing.jsx
│   │   │   ├── EditListing.jsx
│   │   │   ├── ListingAnalytics.jsx
│   │   │   └── LandlordProfile.jsx
│   │   │
│   │   ├── agent/
│   │   │   ├── AgentDashboard.jsx
│   │   │   ├── RequestMarketplace.jsx
│   │   │   ├── AgentVerification.jsx
│   │   │   ├── AssignedRequests.jsx
│   │   │   └── AgentProfile.jsx
│   │   │
│   │   └── admin/
│   │       ├── AdminDashboard.jsx
│   │       ├── UserManagement.jsx
│   │       ├── PropertyModeration.jsx
│   │       ├── VerificationManagement.jsx
│   │       └── PlatformAnalytics.jsx
│   │
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useProperties.js
│   │   ├── useRequests.js
│   │   ├── useNotifications.js
│   │   ├── useFavorites.js
│   │   ├── useReviews.js
│   │   ├── useSearch.js
│   │   ├── useUpload.js
│   │   └── useDebounce.js
│   │
│   ├── services/
│   │   ├── api.js                  ← Axios instance + interceptors
│   │   ├── auth.service.js
│   │   ├── property.service.js
│   │   ├── request.service.js
│   │   ├── review.service.js
│   │   ├── notification.service.js
│   │   ├── favorite.service.js
│   │   ├── user.service.js
│   │   └── admin.service.js
│   │
│   ├── store/
│   │   ├── authStore.js            ← Zustand store for auth state
│   │   ├── uiStore.js              ← Toast, modal, loading states
│   │   └── notificationStore.js
│   │
│   ├── utils/
│   │   ├── formatters.js           ← Currency (KES), date, distance
│   │   ├── validators.js
│   │   ├── constants.js
│   │   ├── helpers.js
│   │   └── kenyanLocations.js      ← Nairobi, Mombasa, etc.
│   │
│   ├── config/
│   │   ├── queryClient.js          ← React Query setup
│   │   └── routes.js               ← Route constants
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── .env
├── .env.example
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

### 3.2 Key Configuration Files

**vite.config.js**
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') }
  },
  server: { port: 5173 }
})
```

**tailwind.config.js**
```javascript
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      colors: {
        brand: {
          50:  '#EFF6FF',
          500: '#3B82F6',
          600: '#2563EB',
        },
        success: '#10B981',
      }
    }
  }
}
```

**src/services/api.js**
```javascript
import axios from 'axios'
import { useAuthStore } from '@/store/authStore'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  withCredentials: true,
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error.response?.data || error)
  }
)

export default api
```

---

## 4. Backend Architecture

### 4.1 Folder Structure

```
nyumba-backend/
├── src/
│   ├── config/
│   │   ├── db.js               ← MongoDB Atlas connection
│   │   ├── cloudinary.js       ← Cloudinary configuration
│   │   ├── email.js            ← Nodemailer / SendGrid setup
│   │   └── constants.js
│   │
│   ├── models/
│   │   ├── User.model.js
│   │   ├── Property.model.js
│   │   ├── HouseRequest.model.js
│   │   ├── Review.model.js
│   │   ├── Notification.model.js
│   │   ├── Favorite.model.js
│   │   ├── VerificationRequest.model.js
│   │   └── Report.model.js
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── property.controller.js
│   │   ├── request.controller.js
│   │   ├── review.controller.js
│   │   ├── notification.controller.js
│   │   ├── favorite.controller.js
│   │   ├── user.controller.js
│   │   ├── upload.controller.js
│   │   └── admin.controller.js
│   │
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── property.routes.js
│   │   ├── request.routes.js
│   │   ├── review.routes.js
│   │   ├── notification.routes.js
│   │   ├── favorite.routes.js
│   │   ├── user.routes.js
│   │   ├── upload.routes.js
│   │   └── admin.routes.js
│   │
│   ├── middleware/
│   │   ├── auth.middleware.js       ← JWT verification
│   │   ├── role.middleware.js       ← RBAC enforcement
│   │   ├── validate.middleware.js   ← Joi/Zod validation
│   │   ├── upload.middleware.js     ← Multer + Cloudinary
│   │   ├── rateLimiter.middleware.js
│   │   ├── errorHandler.middleware.js
│   │   └── requestLogger.middleware.js
│   │
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── property.validator.js
│   │   ├── request.validator.js
│   │   └── review.validator.js
│   │
│   ├── services/
│   │   ├── email.service.js        ← Email templates & sending
│   │   ├── notification.service.js ← In-app notification creation
│   │   ├── cloudinary.service.js   ← Image upload/delete helpers
│   │   └── search.service.js       ← Complex search logic
│   │
│   ├── utils/
│   │   ├── ApiError.js             ← Custom error class
│   │   ├── ApiResponse.js          ← Standardized response wrapper
│   │   ├── generateToken.js
│   │   ├── sendEmail.js
│   │   └── pagination.js
│   │
│   └── app.js                      ← Express app setup
│
├── server.js                        ← Entry point
├── .env
├── .env.example
└── package.json
```

### 4.2 Core Server Setup

**server.js**
```javascript
import app from './src/app.js'
import { connectDB } from './src/config/db.js'
import 'dotenv/config'

const PORT = process.env.PORT || 5000

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Nyumba API running on port ${PORT}`)
  })
})
```

**src/app.js**
```javascript
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import mongoSanitize from 'express-mongo-sanitize'
import rateLimit from 'express-rate-limit'
import { errorHandler } from './middleware/errorHandler.middleware.js'

// Route imports
import authRoutes from './routes/auth.routes.js'
import propertyRoutes from './routes/property.routes.js'
import requestRoutes from './routes/request.routes.js'
import reviewRoutes from './routes/review.routes.js'
import notificationRoutes from './routes/notification.routes.js'
import favoriteRoutes from './routes/favorite.routes.js'
import userRoutes from './routes/user.routes.js'
import uploadRoutes from './routes/upload.routes.js'
import adminRoutes from './routes/admin.routes.js'

const app = express()

// Security
app.use(helmet())
app.use(mongoSanitize())
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}))

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 })
app.use('/api', limiter)

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// Routes
app.use('/api/v1/auth', authRoutes)
app.use('/api/v1/properties', propertyRoutes)
app.use('/api/v1/requests', requestRoutes)
app.use('/api/v1/reviews', reviewRoutes)
app.use('/api/v1/notifications', notificationRoutes)
app.use('/api/v1/favorites', favoriteRoutes)
app.use('/api/v1/users', userRoutes)
app.use('/api/v1/upload', uploadRoutes)
app.use('/api/v1/admin', adminRoutes)

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }))

// Global error handler
app.use(errorHandler)

export default app
```

### 4.3 Utility Classes

**src/utils/ApiError.js**
```javascript
export class ApiError extends Error {
  constructor(statusCode, message, errors = [], stack = '') {
    super(message)
    this.statusCode = statusCode
    this.success = false
    this.errors = errors
    if (stack) this.stack = stack
    else Error.captureStackTrace(this, this.constructor)
  }
}
```

**src/utils/ApiResponse.js**
```javascript
export class ApiResponse {
  constructor(statusCode, data, message = 'Success') {
    this.statusCode = statusCode
    this.success = statusCode < 400
    this.message = message
    this.data = data
  }
}
```

---

## 5. Database Schema Design

### 5.1 User Schema

```javascript
// models/User.model.js
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
  // Identity
  firstName:    { type: String, required: true, trim: true, maxlength: 50 },
  lastName:     { type: String, required: true, trim: true, maxlength: 50 },
  email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone:        { type: String, trim: true },
  password:     { type: String, required: true, minlength: 8, select: false },

  // Role & Status
  role:         { type: String, enum: ['tenant', 'landlord', 'agent', 'admin'], required: true },
  isActive:     { type: Boolean, default: true },
  isVerified:   { type: Boolean, default: false },  // Email verification
  isSuspended:  { type: Boolean, default: false },

  // Profile
  profileImage: {
    url:       { type: String, default: '' },
    publicId:  { type: String, default: '' },
  },
  bio:           { type: String, maxlength: 500 },
  location:      { type: String },  // e.g. "Nairobi, Kenya"

  // Agent-specific
  agentProfile: {
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'verified', 'rejected'],
      default: 'unverified'
    },
    verificationDocuments: [{
      name:      String,
      url:       String,
      publicId:  String,
    }],
    licenseNumber: String,
    specializations: [String],  // e.g. ['residential', 'commercial']
    serviceAreas:   [String],   // e.g. ['Westlands', 'Kilimani']
    totalListingsMatched: { type: Number, default: 0 },
  },

  // Ratings (computed from reviews)
  rating: {
    average:   { type: Number, default: 0, min: 0, max: 5 },
    count:     { type: Number, default: 0 },
  },

  // Auth tokens
  passwordResetToken:   { type: String, select: false },
  passwordResetExpires: { type: Date,   select: false },
  emailVerifyToken:     { type: String, select: false },

  // Preferences (tenant-specific)
  savedSearches: [{
    name:     String,
    filters:  mongoose.Schema.Types.Mixed,
    createdAt: { type: Date, default: Date.now }
  }],

}, { timestamps: true })

// Indexes
userSchema.index({ email: 1 })
userSchema.index({ role: 1 })
userSchema.index({ 'agentProfile.verificationStatus': 1 })
userSchema.index({ createdAt: -1 })

// Password hashing
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

// Password comparison
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

// Virtual: full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`
})

export const User = mongoose.model('User', userSchema)
```

### 5.2 Property Schema

```javascript
// models/Property.model.js
const propertySchema = new mongoose.Schema({
  // Basic Info
  title:       { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, maxlength: 2000 },
  slug:        { type: String, unique: true },

  // Pricing
  price: {
    amount:   { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'KES' },
    period:   { type: String, enum: ['monthly', 'yearly', 'weekly'], default: 'monthly' },
  },

  // Classification
  propertyType: {
    type: String,
    enum: ['bedsitter', '1br', '2br', '3br', '4br+', 'studio', 'townhouse', 'maisonette', 'commercial'],
    required: true
  },
  bedrooms:  { type: Number, min: 0, max: 20 },
  bathrooms: { type: Number, min: 0, max: 20 },
  size:      { type: Number },  // sqft or sqm
  sizeUnit:  { type: String, enum: ['sqft', 'sqm'], default: 'sqft' },

  // Location
  location: {
    county:       { type: String, required: true },  // Nairobi, Mombasa, etc.
    town:         { type: String, required: true },  // Westlands, Kilimani, etc.
    estate:       { type: String },
    address:      { type: String },
    coordinates: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number] }  // [longitude, latitude]
    },
    nearbyLandmarks: [String],
  },

  // Media
  images: [{
    url:       { type: String, required: true },
    publicId:  { type: String, required: true },
    isPrimary: { type: Boolean, default: false },
    caption:   String,
  }],
  videos: [{
    url:       String,
    publicId:  String,
    thumbnail: String,
  }],
  virtualTourUrl: String,

  // Amenities
  amenities: [{
    type: String,
    enum: [
      'parking', 'gym', 'swimming_pool', 'security_guard', 'cctv',
      'borehole', 'backup_generator', 'wifi', 'gym', 'balcony',
      'servant_quarters', 'garden', 'rooftop', 'elevator', 'solar',
      'piped_water', 'prepaid_electricity', 'fibre_ready',
      'furnished', 'pet_friendly'
    ]
  }],

  // Status
  status: {
    type: String,
    enum: ['vacant', 'occupied', 'under_maintenance', 'coming_soon'],
    default: 'vacant',
    required: true
  },
  availableFrom: Date,

  // Ownership & Management
  owner:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  agent:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  // Moderation
  moderationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'flagged'],
    default: 'pending'
  },
  moderationNotes: String,
  moderatedBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  moderatedAt:     Date,
  isFeatured:      { type: Boolean, default: false },

  // Engagement stats
  viewCount:      { type: Number, default: 0 },
  saveCount:      { type: Number, default: 0 },
  inquiryCount:   { type: Number, default: 0 },

  // Reviews aggregate
  rating: {
    average: { type: Number, default: 0 },
    count:   { type: Number, default: 0 },
  },

  // Lease terms
  leaseTerms: {
    minDuration:       Number,  // months
    requiresDeposit:   { type: Boolean, default: true },
    depositMonths:     { type: Number, default: 2 },
    noticePeriod:      Number,  // days
    petsAllowed:       { type: Boolean, default: false },
    smokingAllowed:    { type: Boolean, default: false },
  },

  // Contact preferences
  contactPreferences: {
    whatsapp: Boolean,
    call:     Boolean,
    email:    Boolean,
  },

}, { timestamps: true })

// Indexes for performance
propertySchema.index({ 'location.coordinates': '2dsphere' })
propertySchema.index({ 'location.county': 1 })
propertySchema.index({ 'location.town': 1 })
propertySchema.index({ propertyType: 1 })
propertySchema.index({ status: 1 })
propertySchema.index({ moderationStatus: 1 })
propertySchema.index({ 'price.amount': 1 })
propertySchema.index({ owner: 1 })
propertySchema.index({ createdAt: -1 })
propertySchema.index({ isFeatured: 1, createdAt: -1 })
propertySchema.index({
  title: 'text',
  description: 'text',
  'location.town': 'text',
  'location.estate': 'text',
})

// Auto-generate slug
propertySchema.pre('save', function(next) {
  if (this.isNew) {
    this.slug = this.title.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') + '-' + Date.now()
  }
  next()
})

export const Property = mongoose.model('Property', propertySchema)
```

### 5.3 House Request Schema

```javascript
// models/HouseRequest.model.js
const houseRequestSchema = new mongoose.Schema({
  tenant:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // Requirements
  title:        { type: String, required: true, maxlength: 100 },
  description:  { type: String, maxlength: 1000 },

  budget: {
    min:      { type: Number, required: true },
    max:      { type: Number, required: true },
    currency: { type: String, default: 'KES' },
  },

  preferredLocations: [{
    county: String,
    town:   String,
    estate: String,
  }],

  propertyTypes: [{
    type: String,
    enum: ['bedsitter', '1br', '2br', '3br', '4br+', 'studio', 'townhouse', 'maisonette'],
  }],

  bedrooms:   { type: Number, min: 0 },
  bathrooms:  { type: Number, min: 0 },

  requiredAmenities: [String],

  moveInDate:     Date,
  leaseDuration:  Number,  // months

  // Status lifecycle: open → matched → closed | expired | cancelled
  status: {
    type: String,
    enum: ['open', 'matched', 'closed', 'expired', 'cancelled'],
    default: 'open'
  },

  // Responses from agents/landlords
  responses: [{
    respondent:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    respondentRole: { type: String, enum: ['agent', 'landlord'] },
    property:    { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
    message:     { type: String, maxlength: 500 },
    status:      { type: String, enum: ['pending', 'viewed', 'accepted', 'rejected'], default: 'pending' },
    respondedAt: { type: Date, default: Date.now },
  }],

  expiresAt:   { type: Date },
  isPublic:    { type: Boolean, default: true },  // Agents can see this

}, { timestamps: true })

houseRequestSchema.index({ tenant: 1, status: 1 })
houseRequestSchema.index({ status: 1, createdAt: -1 })
houseRequestSchema.index({ 'preferredLocations.county': 1 })
houseRequestSchema.index({ 'preferredLocations.town': 1 })
houseRequestSchema.index({ 'budget.max': 1 })
houseRequestSchema.index({ propertyTypes: 1 })

export const HouseRequest = mongoose.model('HouseRequest', houseRequestSchema)
```

### 5.4 Review Schema

```javascript
// models/Review.model.js
const reviewSchema = new mongoose.Schema({
  author:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetType: { type: String, enum: ['property', 'agent', 'landlord'], required: true },
  target:     { type: mongoose.Schema.Types.ObjectId, refPath: 'targetType', required: true },

  rating:  { type: Number, required: true, min: 1, max: 5 },
  title:   { type: String, maxlength: 100 },
  body:    { type: String, required: true, maxlength: 1000 },

  // Category ratings (optional)
  subRatings: {
    cleanliness:   { type: Number, min: 1, max: 5 },
    communication: { type: Number, min: 1, max: 5 },
    accuracy:      { type: Number, min: 1, max: 5 },
    value:         { type: Number, min: 1, max: 5 },
  },

  // Moderation
  isApproved:    { type: Boolean, default: true },
  isFlagged:     { type: Boolean, default: false },
  flagReason:    String,

  // Owner response (for property/agent reviews)
  ownerResponse: {
    body:        String,
    respondedAt: Date,
  },

  isVerifiedStay: { type: Boolean, default: false },  // Did they actually rent?

}, { timestamps: true })

// One review per author per target
reviewSchema.index({ author: 1, target: 1 }, { unique: true })
reviewSchema.index({ target: 1, targetType: 1, createdAt: -1 })
reviewSchema.index({ isApproved: 1 })

export const Review = mongoose.model('Review', reviewSchema)
```

### 5.5 Notification Schema

```javascript
// models/Notification.model.js
const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  type: {
    type: String,
    enum: [
      'request_response',       // Agent responded to house request
      'property_inquiry',       // Someone inquired about your property
      'verification_approved',  // Agent verification approved
      'verification_rejected',  // Agent verification rejected
      'listing_approved',       // Your listing was approved
      'listing_rejected',       // Your listing was rejected
      'new_review',             // Someone reviewed you
      'account_suspended',      // Admin action
      'new_message',            // Chat message
      'property_saved',         // Tenant saved your property
      'request_matched',        // House request was matched
      'system',                 // Platform-wide announcements
    ],
    required: true
  },

  title:   { type: String, required: true },
  body:    { type: String, required: true },
  link:    String,  // Deep link to relevant page

  // Related entities
  relatedProperty: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  relatedRequest:  { type: mongoose.Schema.Types.ObjectId, ref: 'HouseRequest' },
  relatedUser:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  isRead:    { type: Boolean, default: false },
  readAt:    Date,

}, { timestamps: true })

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 })

export const Notification = mongoose.model('Notification', notificationSchema)
```

### 5.6 Favorite Schema

```javascript
// models/Favorite.model.js
const favoriteSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  notes:    { type: String, maxlength: 200 },
}, { timestamps: true })

favoriteSchema.index({ user: 1, property: 1 }, { unique: true })
favoriteSchema.index({ user: 1, createdAt: -1 })

export const Favorite = mongoose.model('Favorite', favoriteSchema)
```

### 5.7 Agent Verification Request Schema

```javascript
// models/VerificationRequest.model.js
const verificationRequestSchema = new mongoose.Schema({
  agent:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  status:   {
    type: String,
    enum: ['pending', 'under_review', 'approved', 'rejected'],
    default: 'pending'
  },

  // Submitted documents
  nationalId: {
    number:   String,
    frontImage: { url: String, publicId: String },
    backImage:  { url: String, publicId: String },
  },

  kraPin:    { type: String },
  licenseNumber: String,

  // Supporting documents
  documents: [{
    type:      String,  // 'business_permit', 'professional_cert', etc.
    url:       String,
    publicId:  String,
    name:      String,
  }],

  // Experience
  yearsExperience:  Number,
  previousEmployer: String,
  references: [{
    name:  String,
    phone: String,
    email: String,
    relationship: String,
  }],

  personalStatement: { type: String, maxlength: 1000 },

  // Admin review
  reviewedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt:  Date,
  reviewNotes: String,
  rejectionReason: String,

}, { timestamps: true })

verificationRequestSchema.index({ agent: 1 })
verificationRequestSchema.index({ status: 1, createdAt: -1 })

export const VerificationRequest = mongoose.model('VerificationRequest', verificationRequestSchema)
```

### 5.8 Report Schema

```javascript
// models/Report.model.js
const reportSchema = new mongoose.Schema({
  reporter:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetType:  { type: String, enum: ['property', 'user', 'review', 'request'], required: true },
  targetId:    { type: mongoose.Schema.Types.ObjectId, required: true },

  reason: {
    type: String,
    enum: [
      'fake_listing', 'wrong_information', 'scam_attempt',
      'inappropriate_content', 'spam', 'fraud', 'other'
    ],
    required: true
  },

  description: { type: String, maxlength: 500 },
  evidence:    [{ url: String, publicId: String }],

  status:      { type: String, enum: ['open', 'reviewed', 'resolved', 'dismissed'], default: 'open' },
  resolution:  String,
  resolvedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedAt:  Date,

}, { timestamps: true })

reportSchema.index({ targetType: 1, targetId: 1 })
reportSchema.index({ status: 1, createdAt: -1 })

export const Report = mongoose.model('Report', reportSchema)
```

---

## 6. API Specification

Base URL: `https://api.nyumba.co.ke/api/v1`

All responses follow this structure:
```json
{
  "success": true,
  "message": "Success",
  "data": {},
  "pagination": { "page": 1, "limit": 12, "total": 48, "pages": 4 }
}
```

---

### 6.1 Authentication Endpoints

#### POST /auth/register
Register a new user.
```
Auth: None
Body: {
  "firstName": "Jane",
  "lastName": "Wanjiru",
  "email": "jane@example.com",
  "phone": "+254712345678",
  "password": "SecurePass123!",
  "role": "tenant"  // tenant | landlord | agent
}
Response 201: {
  "success": true,
  "message": "Registration successful. Please verify your email.",
  "data": {
    "user": { "_id": "...", "firstName": "Jane", "email": "jane@example.com", "role": "tenant" },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
Errors: 400 (validation), 409 (email exists)
```

#### POST /auth/login
```
Auth: None
Body: { "email": "jane@example.com", "password": "SecurePass123!" }
Response 200: { "success": true, "data": { "user": {...}, "token": "..." } }
Errors: 400, 401 (invalid credentials), 403 (suspended)
```

#### POST /auth/logout
```
Auth: Bearer token
Body: {}
Response 200: { "success": true, "message": "Logged out successfully" }
```

#### POST /auth/forgot-password
```
Auth: None
Body: { "email": "jane@example.com" }
Response 200: { "success": true, "message": "Password reset email sent" }
```

#### POST /auth/reset-password/:token
```
Auth: None
Body: { "password": "NewSecurePass123!", "confirmPassword": "NewSecurePass123!" }
Response 200: { "success": true, "message": "Password reset successful" }
Errors: 400 (invalid/expired token)
```

#### GET /auth/verify-email/:token
```
Auth: None
Response 200: { "success": true, "message": "Email verified successfully" }
```

#### GET /auth/me
```
Auth: Bearer token
Response 200: { "success": true, "data": { "user": {...full profile...} } }
```

---

### 6.2 Property Endpoints

#### GET /properties
Search and filter properties.
```
Auth: None (public)
Query params:
  - page (default: 1)
  - limit (default: 12)
  - county (string)
  - town (string)
  - propertyType (bedsitter|1br|2br|3br|4br+|studio|townhouse|maisonette)
  - minPrice (number)
  - maxPrice (number)
  - bedrooms (number)
  - bathrooms (number)
  - amenities (comma-separated)
  - status (vacant|occupied)
  - sortBy (price_asc|price_desc|newest|oldest|rating)
  - q (text search)
  - lat, lng, radius (geo search in km)

Response 200: {
  "success": true,
  "data": {
    "properties": [ ...PropertyObject[] ],
    "filters": { "availableTypes": [...], "priceRange": {...} }
  },
  "pagination": {...}
}
```

#### GET /properties/:id
```
Auth: None (public)
Response 200: {
  "success": true,
  "data": {
    "property": { ...full property details... },
    "owner": { "firstName": "John", "lastName": "Kamau", "rating": {...}, "phone": "..." },
    "isSaved": false,  // if authenticated
    "similarProperties": [...4 items]
  }
}
Errors: 404
```

#### POST /properties
Create a new listing.
```
Auth: Bearer token (landlord | agent)
Body: {
  "title": "Modern 2BR in Westlands",
  "description": "...",
  "price": { "amount": 45000, "period": "monthly" },
  "propertyType": "2br",
  "bedrooms": 2,
  "bathrooms": 2,
  "location": {
    "county": "Nairobi",
    "town": "Westlands",
    "estate": "Parklands",
    "address": "Karuna Road",
    "coordinates": { "type": "Point", "coordinates": [36.8089, -1.2635] }
  },
  "amenities": ["parking", "security_guard", "wifi"],
  "status": "vacant",
  "images": [...],
  "leaseTerms": { "depositMonths": 2, "minDuration": 12 }
}
Response 201: { "success": true, "data": { "property": {...} } }
Errors: 400 (validation), 401, 403
```

#### PUT /properties/:id
```
Auth: Bearer token (property owner | admin)
Body: (same as POST, partial update allowed)
Response 200: { "success": true, "data": { "property": {...} } }
Errors: 400, 401, 403 (not owner), 404
```

#### DELETE /properties/:id
```
Auth: Bearer token (property owner | admin)
Response 200: { "success": true, "message": "Property deleted" }
Errors: 401, 403, 404
```

#### PATCH /properties/:id/status
Toggle vacancy status.
```
Auth: Bearer token (property owner)
Body: { "status": "vacant" | "occupied" | "under_maintenance" }
Response 200: { "success": true, "data": { "status": "vacant" } }
```

#### GET /properties/my-listings
```
Auth: Bearer token (landlord | agent)
Query: page, limit, status
Response 200: { "success": true, "data": { "properties": [...] }, "pagination": {...} }
```

---

### 6.3 House Request Endpoints

#### GET /requests
Browse public house requests (agents/landlords).
```
Auth: Bearer token (agent | landlord | admin)
Query: page, limit, county, town, minBudget, maxBudget, propertyType, status
Response 200: { "success": true, "data": { "requests": [...] }, "pagination": {...} }
```

#### GET /requests/my-requests
```
Auth: Bearer token (tenant)
Query: page, limit, status
Response 200: { "success": true, "data": { "requests": [...] } }
```

#### GET /requests/:id
```
Auth: Bearer token
Response 200: { "success": true, "data": { "request": {...}, "responses": [...] } }
```

#### POST /requests
Create a house request (tenant posts what they're looking for).
```
Auth: Bearer token (tenant)
Body: {
  "title": "Looking for 2BR in Kilimani",
  "description": "Need a quiet building, close to school...",
  "budget": { "min": 30000, "max": 50000 },
  "preferredLocations": [
    { "county": "Nairobi", "town": "Kilimani" },
    { "county": "Nairobi", "town": "Lavington" }
  ],
  "propertyTypes": ["2br"],
  "bedrooms": 2,
  "moveInDate": "2026-08-01",
  "leaseDuration": 12,
  "requiredAmenities": ["parking", "wifi"]
}
Response 201: { "success": true, "data": { "request": {...} } }
```

#### POST /requests/:id/respond
Agent or landlord responds with a matching property.
```
Auth: Bearer token (agent | landlord)
Body: {
  "propertyId": "...",
  "message": "I have a perfect match for your requirements..."
}
Response 201: { "success": true, "message": "Response submitted" }
```

#### PATCH /requests/:id/status
```
Auth: Bearer token (tenant — owner | admin)
Body: { "status": "closed" | "cancelled" }
Response 200: { "success": true }
```

---

### 6.4 Favorites Endpoints

#### GET /favorites
```
Auth: Bearer token (tenant)
Query: page, limit
Response 200: { "success": true, "data": { "favorites": [...populated properties] }, "pagination": {...} }
```

#### POST /favorites/:propertyId
```
Auth: Bearer token (tenant)
Body: { "notes": "Liked the garden area" }
Response 201: { "success": true, "message": "Property saved" }
Errors: 409 (already saved)
```

#### DELETE /favorites/:propertyId
```
Auth: Bearer token (tenant)
Response 200: { "success": true, "message": "Property removed from favorites" }
```

#### GET /favorites/check/:propertyId
```
Auth: Bearer token (tenant)
Response 200: { "success": true, "data": { "isSaved": true } }
```

---

### 6.5 Review Endpoints

#### GET /reviews/:targetType/:targetId
```
Auth: None
Query: page, limit, sortBy (newest|highest|lowest)
Response 200: { "success": true, "data": { "reviews": [...], "summary": { "average": 4.2, "count": 18, "distribution": {...} } } }
```

#### POST /reviews/:targetType/:targetId
```
Auth: Bearer token (tenant)
Body: {
  "rating": 4,
  "title": "Great apartment, responsive landlord",
  "body": "Lived here for 8 months...",
  "subRatings": { "cleanliness": 5, "communication": 4, "value": 3 }
}
Response 201: { "success": true, "data": { "review": {...} } }
Errors: 409 (already reviewed)
```

#### POST /reviews/:reviewId/respond
Owner responds to a review.
```
Auth: Bearer token (property owner | agent being reviewed)
Body: { "body": "Thank you for your feedback..." }
Response 200: { "success": true }
```

#### DELETE /reviews/:reviewId
```
Auth: Bearer token (review author | admin)
Response 200: { "success": true }
```

---

### 6.6 Notification Endpoints

#### GET /notifications
```
Auth: Bearer token
Query: page, limit, isRead (true|false)
Response 200: { "success": true, "data": { "notifications": [...], "unreadCount": 3 } }
```

#### PATCH /notifications/:id/read
```
Auth: Bearer token
Response 200: { "success": true }
```

#### PATCH /notifications/read-all
```
Auth: Bearer token
Response 200: { "success": true, "message": "All notifications marked as read" }
```

---

### 6.7 User Profile Endpoints

#### GET /users/:id
```
Auth: None (public profile — limited fields)
Response 200: {
  "success": true,
  "data": {
    "user": {
      "firstName", "lastName", "role", "profileImage",
      "agentProfile" (if agent), "rating", "createdAt"
    }
  }
}
```

#### PUT /users/profile
```
Auth: Bearer token
Body: {
  "firstName": "Jane",
  "lastName": "Wanjiru",
  "phone": "+254712345678",
  "bio": "Looking for a 2BR...",
  "location": "Nairobi"
}
Response 200: { "success": true, "data": { "user": {...} } }
```

#### PATCH /users/profile-image
```
Auth: Bearer token
Body: multipart/form-data { "image": File }
Response 200: { "success": true, "data": { "profileImage": { "url": "...", "publicId": "..." } } }
```

#### PATCH /users/change-password
```
Auth: Bearer token
Body: { "currentPassword": "...", "newPassword": "...", "confirmNewPassword": "..." }
Response 200: { "success": true, "message": "Password changed successfully" }
```

---

### 6.8 Agent Verification Endpoints

#### POST /agents/verification-request
```
Auth: Bearer token (agent only)
Body: multipart/form-data {
  "nationalIdNumber": "12345678",
  "nationalIdFront": File,
  "nationalIdBack": File,
  "kraPin": "A123456789B",
  "licenseNumber": "LSK/2024/001",
  "yearsExperience": 5,
  "personalStatement": "I have been in real estate for...",
  "documents": File[]
}
Response 201: { "success": true, "message": "Verification request submitted" }
```

#### GET /agents/verification-status
```
Auth: Bearer token (agent)
Response 200: { "success": true, "data": { "status": "pending", "notes": "..." } }
```

---

### 6.9 Admin Endpoints

#### GET /admin/dashboard
```
Auth: Bearer token (admin only)
Response 200: {
  "success": true,
  "data": {
    "stats": {
      "totalUsers": 1240,
      "totalProperties": 867,
      "activeRequests": 234,
      "pendingVerifications": 12,
      "pendingListings": 45,
      "openReports": 8
    },
    "recentActivity": [...],
    "usersByRole": { "tenant": 900, "landlord": 280, "agent": 60 },
    "propertyTrends": [...monthly data]
  }
}
```

#### GET /admin/users
```
Auth: Bearer token (admin)
Query: page, limit, role, isActive, isSuspended, search
Response 200: { "success": true, "data": { "users": [...] }, "pagination": {...} }
```

#### PATCH /admin/users/:id/suspend
```
Auth: Bearer token (admin)
Body: { "reason": "Reported multiple times for scam activity" }
Response 200: { "success": true }
```

#### PATCH /admin/users/:id/unsuspend
```
Auth: Bearer token (admin)
Response 200: { "success": true }
```

#### GET /admin/properties/pending
```
Auth: Bearer token (admin)
Query: page, limit
Response 200: { "success": true, "data": { "properties": [...] } }
```

#### PATCH /admin/properties/:id/moderate
```
Auth: Bearer token (admin)
Body: { "status": "approved" | "rejected", "notes": "..." }
Response 200: { "success": true }
```

#### GET /admin/verifications
```
Auth: Bearer token (admin)
Query: page, limit, status
Response 200: { "success": true, "data": { "verifications": [...] } }
```

#### PATCH /admin/verifications/:id/review
```
Auth: Bearer token (admin)
Body: { "status": "approved" | "rejected", "notes": "..." }
Response 200: { "success": true }
```

#### GET /admin/reports
```
Auth: Bearer token (admin)
Query: page, limit, status, targetType
Response 200: { "success": true, "data": { "reports": [...] } }
```

#### PATCH /admin/reports/:id/resolve
```
Auth: Bearer token (admin)
Body: { "resolution": "Listing removed. User warned." }
Response 200: { "success": true }
```

---

## 7. Authentication & Authorization

### 7.1 JWT Flow

```
Register/Login
  ↓
Server validates credentials
  ↓
Generate JWT (HS256, expires in 7d)
  payload: { userId, role, iat, exp }
  ↓
Return token to client
  ↓
Client stores in memory (Zustand) + httpOnly cookie backup
  ↓
Every request: Authorization: Bearer <token>
  ↓
auth.middleware.js verifies token
  → if valid: attach req.user = decoded payload
  → if expired: return 401 → client clears state, redirects to /login
  → if invalid: return 401
```

### 7.2 auth.middleware.js

```javascript
import jwt from 'jsonwebtoken'
import { User } from '../models/User.model.js'
import { ApiError } from '../utils/ApiError.js'

export const protect = async (req, res, next) => {
  const token = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.split(' ')[1]
    : req.cookies?.token

  if (!token) throw new ApiError(401, 'Authentication required')

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.userId).select('-password')
    if (!user) throw new ApiError(401, 'User not found')
    if (user.isSuspended) throw new ApiError(403, 'Account suspended')
    req.user = user
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') throw new ApiError(401, 'Token expired')
    if (err.name === 'JsonWebTokenError') throw new ApiError(401, 'Invalid token')
    throw err
  }
}
```

### 7.3 Role-Based Access Control

```javascript
// middleware/role.middleware.js
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new ApiError(403, `Role '${req.user.role}' is not authorized for this action`)
  }
  next()
}

// Usage in routes:
router.post('/properties', protect, authorize('landlord', 'agent'), createProperty)
router.get('/admin/dashboard', protect, authorize('admin'), getDashboard)
router.get('/requests', protect, authorize('agent', 'landlord', 'admin'), getRequests)
```

### 7.4 Permission Matrix

```
                    TENANT  LANDLORD  AGENT   ADMIN
─────────────────────────────────────────────────────
View properties       ✓       ✓        ✓       ✓
Create listing        ✗       ✓        ✓       ✗
Edit own listing      ✗       ✓        ✓       ✗
Delete any listing    ✗       ✗        ✗       ✓
Create request        ✓       ✗        ✗       ✗
View all requests     ✗       ✓        ✓       ✓
Respond to request    ✗       ✓        ✓       ✗
Save favorites        ✓       ✗        ✗       ✗
Write reviews         ✓       ✗        ✗       ✗
Apply for verif.      ✗       ✗        ✓       ✗
Approve verif.        ✗       ✗        ✗       ✓
Moderate listings     ✗       ✗        ✗       ✓
Suspend users         ✗       ✗        ✗       ✓
View analytics        ✗       ✗        ✗       ✓
```

---

## 8. State Management Strategy

### 8.1 Zustand (Client State)

Used for: authentication state, UI state (modals, toasts), real-time notifications.

```javascript
// store/authStore.js
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,

      setAuth: (user, token) => set({ user, token }),
      updateUser: (updates) => set((state) => ({ user: { ...state.user, ...updates } })),
      logout: () => set({ user: null, token: null }),
      setLoading: (isLoading) => set({ isLoading }),
    }),
    { name: 'nyumba-auth', partialize: (state) => ({ token: state.token }) }
  )
)
```

### 8.2 React Query (Server State)

Used for: all API data fetching, caching, mutations, pagination.

```javascript
// hooks/useProperties.js
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import propertyService from '@/services/property.service'

export const useProperties = (filters) => useQuery({
  queryKey: ['properties', filters],
  queryFn: () => propertyService.getProperties(filters),
  staleTime: 1000 * 60 * 5, // 5 min cache
  keepPreviousData: true,  // smooth pagination
})

export const useProperty = (id) => useQuery({
  queryKey: ['property', id],
  queryFn: () => propertyService.getProperty(id),
  enabled: !!id,
})

export const useCreateProperty = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: propertyService.createProperty,
    onSuccess: () => {
      queryClient.invalidateQueries(['properties'])
      queryClient.invalidateQueries(['my-listings'])
    }
  })
}
```

### 8.3 Cache Invalidation Strategy

```
On property create/update/delete → invalidate ['properties'], ['my-listings']
On favorite add/remove → invalidate ['favorites'], ['property', id]
On review submit → invalidate ['reviews', targetType, targetId]
On request create → invalidate ['my-requests']
On notification read → invalidate ['notifications']
```

---

## 9. Error Handling Strategy

### 9.1 Backend Global Error Handler

```javascript
// middleware/errorHandler.middleware.js
export const errorHandler = (err, req, res, next) => {
  let error = { ...err }
  error.message = err.message

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    error = new ApiError(404, 'Resource not found')
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0]
    error = new ApiError(409, `${field} already exists`)
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message)
    error = new ApiError(400, messages.join('. '))
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') error = new ApiError(401, 'Invalid token')
  if (err.name === 'TokenExpiredError') error = new ApiError(401, 'Token expired')

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Internal server error',
    errors: error.errors || [],
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  })
}
```

### 9.2 Frontend Error Handling

```javascript
// React Query global error handler
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (count, error) => {
        if ([401, 403, 404].includes(error?.statusCode)) return false
        return count < 2
      },
      onError: (error) => {
        if (error?.statusCode !== 401) {
          useUIStore.getState().showToast(error.message, 'error')
        }
      }
    },
    mutations: {
      onError: (error) => {
        useUIStore.getState().showToast(error.message || 'Something went wrong', 'error')
      }
    }
  }
})
```

---

## 10. Security Best Practices

### 10.1 Implementation Checklist

```
AUTHENTICATION
☑ JWT with short-lived tokens (7d) + refresh token strategy for v2
☑ bcrypt password hashing (salt rounds: 12)
☑ Rate limiting on /auth/* routes (5 attempts per 15min)
☑ Email verification on registration
☑ Secure password reset with expiring tokens (1hr)

INPUT VALIDATION
☑ Server-side validation with Joi for all inputs
☑ express-mongo-sanitize prevents NoSQL injection
☑ xss-clean sanitizes HTML from inputs
☑ Input length limits enforced at model level

HEADERS & TRANSPORT
☑ Helmet.js sets secure HTTP headers
☑ CORS configured to allow only frontend origin
☑ HTTPS enforced in production
☑ Content-Security-Policy configured

UPLOAD SECURITY
☑ File type validation (images only: jpeg, png, webp)
☑ File size limit: 5MB per image, 10 images per listing
☑ Cloudinary signed uploads (files never hit our server)
☑ Virus/malware scanning via Cloudinary add-on

API SECURITY
☑ Rate limiting: 100 requests per 15 minutes per IP
☑ API key rotation strategy for admin endpoints
☑ Sensitive fields excluded from API responses (password, tokens)
☑ req.user from database (not just JWT payload)

MONGODB SECURITY
☑ MongoDB Atlas IP whitelist
☑ Connection via SSL
☑ Least-privilege database user
☑ Indexes to prevent slow queries (DoS via expensive queries)
```

### 10.2 Environment Variables

```bash
# .env (NEVER commit to git)
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/nyumba

# JWT
JWT_SECRET=<64-char random string>
JWT_EXPIRES_IN=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=nyumba
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

# Email (SendGrid)
SENDGRID_API_KEY=...
EMAIL_FROM=noreply@nyumba.co.ke

# Frontend
FRONTEND_URL=https://nyumba.co.ke
```

---

## 11. Validation Strategy

### 11.1 Backend Validation (Joi)

```javascript
// validators/property.validator.js
import Joi from 'joi'

export const createPropertySchema = Joi.object({
  title:       Joi.string().min(10).max(100).required(),
  description: Joi.string().min(50).max(2000).required(),
  price: Joi.object({
    amount:   Joi.number().min(500).max(5000000).required(),
    currency: Joi.string().valid('KES').default('KES'),
    period:   Joi.string().valid('monthly', 'yearly', 'weekly').default('monthly'),
  }).required(),
  propertyType: Joi.string()
    .valid('bedsitter','1br','2br','3br','4br+','studio','townhouse','maisonette','commercial')
    .required(),
  bedrooms:  Joi.number().min(0).max(20),
  bathrooms: Joi.number().min(0).max(20),
  location: Joi.object({
    county:  Joi.string().required(),
    town:    Joi.string().required(),
    estate:  Joi.string().optional(),
    address: Joi.string().optional(),
    coordinates: Joi.object({
      type:        Joi.string().valid('Point'),
      coordinates: Joi.array().items(Joi.number()).length(2)
    }).optional()
  }).required(),
  amenities:   Joi.array().items(Joi.string()).max(20),
  status:      Joi.string().valid('vacant','occupied','under_maintenance','coming_soon'),
})
```

### 11.2 Validation Middleware

```javascript
// middleware/validate.middleware.js
export const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false, stripUnknown: true })
  if (error) {
    const errors = error.details.map((d) => ({ field: d.path[0], message: d.message }))
    throw new ApiError(400, 'Validation failed', errors)
  }
  next()
}

// Usage:
router.post('/properties', protect, authorize('landlord', 'agent'),
  validate(createPropertySchema), createProperty)
```

### 11.3 Frontend Validation (React Hook Form + Zod)

```javascript
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

const propertySchema = z.object({
  title:       z.string().min(10, 'Title must be at least 10 characters').max(100),
  description: z.string().min(50, 'Describe the property in at least 50 characters').max(2000),
  price: z.object({
    amount: z.number({ required_error: 'Price is required' }).min(500, 'Minimum price is KES 500'),
    period: z.enum(['monthly', 'weekly', 'yearly']).default('monthly'),
  }),
  propertyType: z.enum(['bedsitter','1br','2br','3br','4br+','studio','townhouse','maisonette']),
})

export function CreateListingForm() {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(propertySchema)
  })
  // ...
}
```

---

## 12. UI/UX Design System & Pages

### 12.1 Landing Page

**Layout:** Full-screen hero → trust indicators → how it works → featured properties → testimonials → CTA → footer.

**Hero Section:**
- Background: soft white with a subtle geometric pattern (CSS-only)
- Left side: Headline "Find Your Perfect Home in Kenya — Verified, Fast & Scam-Free"
- Sub-headline: "Browse 500+ verified listings across Nairobi, Mombasa, Kisumu and more"
- Primary CTA: "Search Properties" (blue button)
- Secondary CTA: "Post a Request" (outlined button)
- Right side: Hero image (happy family, modern apartment) with floating stat cards: "2,100+ Listings", "500+ Verified Agents", "0 Scam Policy"

**Search Bar (pinned below hero):**
- Location autocomplete (counties/towns dropdown)
- Property type dropdown (All, Bedsitter, 1BR, 2BR, 3BR, Townhouse...)
- Budget range (KES min–max)
- "Search" button (blue, full-height)

**Trust Strip:**
- 4 icons in a row: Verified Listings | No Upfront Fees | 24/7 Support | Money-Back Guarantee

**How It Works (3-step):**
- Step 1: "Create Your Profile" → Step 2: "Search or Post a Request" → Step 3: "Connect & Move In"
- Clean card design with step number, icon, title, description

**Featured Properties Grid:**
- 3 columns desktop, 2 tablet, 1 mobile
- PropertyCard components with image, badge (Verified/Vacant), price, bedrooms, location

**CTA Banner:**
- Soft blue background (#EFF6FF)
- "Are you a landlord or agent?" with two side-by-side CTA buttons

### 12.2 Property Card Component

```
┌─────────────────────────────────────┐
│  [Property Image — 240px tall]      │
│  ┌──────────────────────────────┐   │
│  │ ● VACANT    ✓ VERIFIED       │   │  ← Badges overlaid on image
│  └──────────────────────────────┘   │
├─────────────────────────────────────┤
│  Modern 2BR, Westlands              │  ← Title (font-semibold)
│  📍 Parklands Estate, Nairobi       │  ← Location (text-gray-500)
│                                     │
│  🛏 2 Beds   🚿 2 Baths  📐 850sqft │  ← Quick specs (text-sm)
│                                     │
│  KES 45,000 / month                 │  ← Price (font-bold text-blue-600)
│                                     │
│  [View Details]  [♡ Save]           │  ← Action row
└─────────────────────────────────────┘
```

### 12.3 Tenant Dashboard

**Layout:** Sidebar nav (desktop) | Bottom nav (mobile) | Main content area

**Sidebar Items:**
- 🏠 Overview
- 🔍 Search Houses
- 📋 My Requests
- ❤️ Saved Properties
- 🔔 Notifications (badge count)
- 👤 Profile

**Overview Page Sections:**
1. Welcome banner: "Good morning, Jane! You have 3 new responses to your request."
2. Quick stats: Saved (12) | Active Requests (2) | Viewed Recently (8)
3. Your Active Requests (card list with status badge and response count)
4. Recommended for You (3 property cards based on last search)
5. Recently Viewed (horizontal scroll)

### 12.4 Search Results Page

**Layout:** Filters (left, 280px) + Results grid (right) | Mobile: filters in slide-over drawer

**Filter Panel:**
```
─────────────────────
Location
  [County dropdown   ▼]
  [Town dropdown     ▼]
─────────────────────
Budget (KES/month)
  [─────●────────────]
  KES 0 ────── KES 200,000
─────────────────────
Property Type
  ☐ Bedsitter
  ☑ 1 Bedroom
  ☑ 2 Bedrooms
  ☐ 3 Bedrooms
  ☐ Townhouse
─────────────────────
Bedrooms
  [1] [2] [3] [4+]
─────────────────────
Amenities
  ☐ Parking
  ☐ WiFi
  ☐ Security
  ☐ Swimming Pool
  ☐ Generator
─────────────────────
Status
  ● Vacant Only
  ○ All listings
─────────────────────
[Clear Filters]  [Apply]
```

**Results Header:**
- "48 properties found in Westlands"
- Sort dropdown: Newest | Price Low-High | Price High-Low | Best Rated
- View toggle: Grid | List

**Property Grid:** 3 columns desktop, 2 tablet, 1 mobile. Pagination at bottom.

### 12.5 Property Details Page

**Section Layout:**
1. Image gallery (main image + 4 thumbnail grid, lightbox on click)
2. Title, verified badge, availability badge, posted X days ago
3. Price block (large, prominent) + "Contact Landlord" CTA + "Save" button
4. Quick specs row: bedrooms, bathrooms, size, floor, type
5. Description (expandable)
6. Amenities grid (icons + labels, 3-4 column)
7. Location map + nearby landmarks
8. Lease terms
9. Landlord/Agent profile card (name, rating, response time, "Chat" button)
10. Reviews section (rating breakdown + review list)
11. Similar properties (horizontal scroll)

**Contact Options:**
- 💬 WhatsApp (pre-filled message with property link)
- 📞 Call landlord
- ✉️ Send inquiry form (non-scam: "We don't ask for money upfront" notice)

### 12.6 Landlord Dashboard

**Sidebar Items:** Overview | My Listings | Create Listing | Inquiries | Analytics | Profile

**My Listings Table/Cards:**
```
Property Name          Type   Price      Status      Views  Inquiries  Actions
Modern 2BR Westlands   2BR    KES 45K    ● Vacant    234    12         [Edit] [Toggle] [Delete]
Bedsitter Kilimani     Studio KES 18K    ● Occupied  89     3          [Edit] [Toggle] [Delete]
```

**Create/Edit Listing Wizard (4 steps):**
- Step 1: Basic Info (title, type, price, description)
- Step 2: Location (county, town, estate, address, map pin)
- Step 3: Features (bedrooms, bathrooms, size, amenities, lease terms)
- Step 4: Photos & Publish (drag-drop upload, primary photo selection, preview before publish)

### 12.7 Agent Dashboard

**Sidebar Items:** Overview | Request Marketplace | My Responses | Verification | Profile & Ratings

**Request Marketplace:**
- Feed of open tenant house requests
- Each card shows: budget, location(s), property type, move-in date, tenant name (anonymized: "Jane W.")
- "Respond with Property" button opens modal to select from agent's linked properties + write a message

**Verification Page (if unverified):**
- Progress stepper: Upload ID → Submit Details → Under Review → Verified
- Upload drag-drop zones for each document
- "Your verification is being reviewed — typically 1–3 business days" status state

### 12.8 Admin Dashboard

**Sidebar Items:** Analytics | Users | Properties | Verifications | Reports | Settings

**Analytics Page Widgets:**
- User growth chart (30-day trend)
- Property listings by county (bar chart)
- Request-to-match ratio
- Revenue metrics (if monetized in future)
- Top reported issues

**Moderation Queue:**
- Tab bar: Pending Listings (45) | Pending Verifications (12) | Open Reports (8)
- Each moderation item shows full details with [Approve] / [Reject] / [Flag] actions
- Bulk action support (select multiple → approve all)

### 12.9 UX Patterns

**Empty States:**
```
No saved properties:
  [Illustration: house with heart]
  "You haven't saved any properties yet"
  "Start browsing and tap ♡ to save properties you love"
  [Browse Properties →]

No requests:
  [Illustration: clipboard]
  "Post your requirements and let agents come to you"
  [Post a Request →]
```

**Loading States:**
- Skeleton screens for property cards (not spinners)
- Shimmer animation on image placeholders
- Optimistic updates for favorites (instant UI update, rollback on error)

**Success Feedback:**
- Toast notification (top-right, auto-dismiss 4s)
- Green checkmark animation on form submit
- "Property posted! It will appear after review (usually < 2hrs)"

**Progressive Onboarding:**
- New tenant: "Complete your profile to see personalized listings" (dismissible banner)
- New landlord: Checklist sidebar widget (Add photo → Post first listing → Get verified)
- New agent: Prominent verification CTA with progress meter

**Anti-Scam UI Elements:**
- Yellow info box on property details: "Never pay money before viewing a property in person"
- "Report this listing" link on every property page
- Verified badge tooltip: "This listing has been reviewed by the Nyumba team"
- Agent unverified warning: "This agent is not yet verified. Exercise caution."

### 12.10 Responsive Breakpoints

```
Mobile:   max-w-sm   (375px–640px)  — single column, bottom nav, fullscreen search
Tablet:   sm–lg      (640px–1024px) — 2 columns, collapsible sidebar
Desktop:  lg+        (1024px+)      — 3 columns, full sidebar, hover states
```

---

## 13. Deployment Architecture

### 13.1 Infrastructure Overview

```
User Browser
     │
     ├──→ Vercel CDN (Frontend — nyumba.co.ke)
     │         └── React/Vite SPA
     │
     └──→ Render.com (Backend — api.nyumba.co.ke)
               └── Node.js/Express API
                        │
                        ├──→ MongoDB Atlas (Database)
                        │       └── M10 cluster, Nairobi region
                        │
                        └──→ Cloudinary (Media Storage)
                                 └── Images, videos, documents
```

### 13.2 Environment Configuration

**Frontend (Vercel):**
```
VITE_API_URL = https://api.nyumba.co.ke/api/v1
VITE_GOOGLE_MAPS_KEY = ...
```

**Backend (Render):**
```
All .env variables as Render environment variables
Health check endpoint: /health
Auto-deploy from GitHub main branch
```

### 13.3 CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm ci && npm test
  deploy-frontend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
  deploy-backend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - run: curl -X POST ${{ secrets.RENDER_DEPLOY_HOOK }}
```

---

## 14. Scalability & Future Upgrades

### 14.1 Scalability Plan (MVP → Growth)

```
MVP (0–1,000 users)
  ├── MongoDB Atlas M10 (shared cluster)
  ├── Render Starter plan
  ├── Single Node.js instance
  └── Basic Cloudinary free tier

Growth (1,000–20,000 users)
  ├── MongoDB Atlas M20 (dedicated cluster + read replicas)
  ├── Render Standard plan (auto-scaling)
  ├── Redis caching layer (popular searches, session data)
  ├── CDN optimization (Cloudflare)
  └── Cloudinary Pro plan

Scale (20,000+ users)
  ├── MongoDB Atlas M40 + Atlas Search
  ├── Kubernetes deployment (EKS or GKE)
  ├── Microservices split: notifications, search, media
  ├── Message queue (Bull + Redis) for email/notifications
  └── Elasticsearch for advanced property search
```

### 14.2 Future Feature Roadmap

```
Phase 2 (Post-MVP)
  ☐ In-app messaging/chat between tenant and landlord
  ☐ Virtual property tours (Matterport integration)
  ☐ Google Maps integration with property clusters
  ☐ M-Pesa integration for deposit payments
  ☐ Rental agreement generation (PDF)
  ☐ Push notifications (Firebase Cloud Messaging)

Phase 3 (Growth)
  ☐ Mobile app (React Native)
  ☐ AI-powered property matching ("Find me something like this")
  ☐ Background tenant checks (integration with CRBs)
  ☐ Lease management portal for landlords
  ☐ Maintenance request tracking
  ☐ Multi-language support (Kiswahili)

Phase 4 (Monetization)
  ☐ Featured listing boosts (landlords pay to promote)
  ☐ Agent premium subscription (more request visibility)
  ☐ Tenant background check service
  ☐ White-label for real estate agencies
```

### 14.3 Performance Targets

```
API Response Times (P95):
  Property search:    < 200ms (with indexes)
  Property details:   < 100ms
  Auth endpoints:     < 300ms
  Image upload:       < 2s (Cloudinary async)

Frontend:
  First Contentful Paint:  < 1.5s
  Largest Contentful Paint: < 2.5s
  Time to Interactive:      < 3.5s
  Lighthouse Score:         > 90

Database:
  All queries use indexes
  No collection scans on production
  MongoDB Atlas performance advisor monitored weekly
```

---

## Appendix: Kenyan-Specific Considerations

### Counties & Towns (Seed Data)
```javascript
export const KENYAN_LOCATIONS = {
  'Nairobi': [
    'Westlands', 'Kilimani', 'Lavington', 'Karen', 'Parklands',
    'Kasarani', 'Ruaka', 'Kileleshwa', 'South B', 'South C',
    'Umoja', 'Embakasi', 'Lang'ata', 'Hurlingham', 'Upper Hill'
  ],
  'Mombasa': [
    'Nyali', 'Bamburi', 'Kisauni', 'Likoni', 'Mvita', 'Shanzu'
  ],
  'Kisumu': ['Milimani', 'Mamboleo', 'Kondele', 'Nyalenda'],
  'Nakuru': ['Milimani', 'Pipeline', 'Section 58', 'Freehold'],
  'Eldoret': ['Elgon View', 'Pioneer', 'Huruma', 'Langas'],
  'Thika': ['Township', 'Makongeni', 'Gatuanyaga'],
}
```

### Currency Formatting
```javascript
export const formatKES = (amount) =>
  new Intl.NumberFormat('en-KE', {
    style: 'currency', currency: 'KES',
    minimumFractionDigits: 0
  }).format(amount)
// → "KES 45,000"
```

### WhatsApp Integration
```javascript
export const openWhatsApp = (phone, propertyTitle, url) => {
  const message = encodeURIComponent(
    `Hello, I found your property on Nyumba and I'm interested in "${propertyTitle}". ${url}`
  )
  window.open(`https://wa.me/${phone}?text=${message}`, '_blank')
}
```

---

*This document constitutes the complete MVP blueprint for Nyumba. The development team can begin implementation immediately. Estimated MVP timeline: 10–14 weeks with a team of 2 full-stack engineers.*

*Document prepared June 2026.*
