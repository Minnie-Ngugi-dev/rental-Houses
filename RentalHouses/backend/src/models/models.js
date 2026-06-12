import mongoose from 'mongoose'

// ─── House Request ────────────────────────────────────────────────────────────
const houseRequestSchema = new mongoose.Schema({
  tenant:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:       { type: String, required: true, maxlength: 100 },
  description: { type: String, maxlength: 1000 },
  budget: {
    min:      { type: Number, required: true },
    max:      { type: Number, required: true },
    currency: { type: String, default: 'KES' },
  },
  preferredLocations: [{ county: String, town: String, estate: String }],
  propertyTypes: [{ type: String, enum: ['bedsitter','1br','2br','3br','4br+','studio','townhouse','maisonette'] }],
  bedrooms:          { type: Number, min: 0 },
  requiredAmenities: [String],
  moveInDate:        Date,
  leaseDuration:     Number,
  status: { type: String, enum: ['open','matched','closed','expired','cancelled'], default: 'open' },
  responses: [{
    respondent:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    respondentRole: { type: String, enum: ['agent','landlord'] },
    property:       { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
    message:        { type: String, maxlength: 500 },
    status:         { type: String, enum: ['pending','viewed','accepted','rejected'], default: 'pending' },
    respondedAt:    { type: Date, default: Date.now },
  }],
  expiresAt: Date,
  isPublic:  { type: Boolean, default: true },
}, { timestamps: true })
houseRequestSchema.index({ tenant: 1, status: 1 })
houseRequestSchema.index({ status: 1, createdAt: -1 })
houseRequestSchema.index({ 'preferredLocations.town': 1 })
houseRequestSchema.index({ 'budget.max': 1 })
export const HouseRequest = mongoose.model('HouseRequest', houseRequestSchema)

// ─── Review ──────────────────────────────────────────────────────────────────
const reviewSchema = new mongoose.Schema({
  author:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetType: { type: String, enum: ['property','agent','landlord'], required: true },
  targetId:   { type: mongoose.Schema.Types.ObjectId, required: true },
  rating:     { type: Number, required: true, min: 1, max: 5 },
  title:      { type: String, maxlength: 100 },
  body:       { type: String, required: true, maxlength: 1000 },
  subRatings: {
    cleanliness:   { type: Number, min: 1, max: 5 },
    communication: { type: Number, min: 1, max: 5 },
    accuracy:      { type: Number, min: 1, max: 5 },
    value:         { type: Number, min: 1, max: 5 },
  },
  isApproved: { type: Boolean, default: true },
  isFlagged:  { type: Boolean, default: false },
  ownerResponse: { body: String, respondedAt: Date },
}, { timestamps: true })
reviewSchema.index({ author: 1, targetId: 1 }, { unique: true })
reviewSchema.index({ targetId: 1, targetType: 1, createdAt: -1 })
export const Review = mongoose.model('Review', reviewSchema)

// ─── Notification ─────────────────────────────────────────────────────────────
const notificationSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['request_response','property_inquiry','verification_approved','verification_rejected',
           'listing_approved','listing_rejected','new_review','account_suspended',
           'property_saved','request_matched','system','new_message'],
    required: true,
  },
  title:   { type: String, required: true },
  body:    { type: String, required: true },
  link:    String,
  relatedProperty: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  relatedRequest:  { type: mongoose.Schema.Types.ObjectId, ref: 'HouseRequest' },
  relatedUser:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isRead:  { type: Boolean, default: false },
  readAt:  Date,
}, { timestamps: true })
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 })
export const Notification = mongoose.model('Notification', notificationSchema)

// ─── Favorite ─────────────────────────────────────────────────────────────────
const favoriteSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  notes:    { type: String, maxlength: 200 },
}, { timestamps: true })
favoriteSchema.index({ user: 1, property: 1 }, { unique: true })
favoriteSchema.index({ user: 1, createdAt: -1 })
export const Favorite = mongoose.model('Favorite', favoriteSchema)

// ─── Verification Request ─────────────────────────────────────────────────────
const verificationRequestSchema = new mongoose.Schema({
  agent:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending','under_review','approved','rejected'], default: 'pending' },
  nationalId: {
    number:     String,
    frontImage: { url: String, publicId: String },
    backImage:  { url: String, publicId: String },
  },
  kraPin:        String,
  licenseNumber: String,
  documents:     [{ type: String, url: String, publicId: String, name: String }],
  yearsExperience:   Number,
  personalStatement: { type: String, maxlength: 1000 },
  reviewedBy:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt:      Date,
  reviewNotes:     String,
  rejectionReason: String,
}, { timestamps: true })
verificationRequestSchema.index({ agent: 1 })
verificationRequestSchema.index({ status: 1, createdAt: -1 })
export const VerificationRequest = mongoose.model('VerificationRequest', verificationRequestSchema)

// ─── Report ───────────────────────────────────────────────────────────────────
const reportSchema = new mongoose.Schema({
  reporter:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetType: { type: String, enum: ['property','user','review','request'], required: true },
  targetId:   { type: mongoose.Schema.Types.ObjectId, required: true },
  reason: {
    type: String,
    enum: ['fake_listing','wrong_information','scam_attempt','inappropriate_content','spam','fraud','other'],
    required: true,
  },
  description: { type: String, maxlength: 500 },
  status:      { type: String, enum: ['open','reviewed','resolved','dismissed'], default: 'open' },
  resolution:  String,
  resolvedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedAt:  Date,
}, { timestamps: true })
reportSchema.index({ status: 1, createdAt: -1 })
export const Report = mongoose.model('Report', reportSchema)
