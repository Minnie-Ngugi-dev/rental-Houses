import mongoose from 'mongoose'
import slugify from 'slugify'

const propertySchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, maxlength: 2000 },
  slug:        { type: String, unique: true },

  price: {
    amount:   { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'KES' },
    period:   { type: String, enum: ['monthly', 'yearly', 'weekly'], default: 'monthly' },
  },

  propertyType: {
    type: String,
    enum: ['bedsitter', '1br', '2br', '3br', '4br+', 'studio', 'townhouse', 'maisonette', 'commercial'],
    required: true,
  },
  bedrooms:  { type: Number, min: 0, max: 20 },
  bathrooms: { type: Number, min: 0, max: 20 },
  size:      { type: Number },
  sizeUnit:  { type: String, enum: ['sqft', 'sqm'], default: 'sqft' },

  location: {
    county:   { type: String, required: true },
    town:     { type: String, required: true },
    estate:   String,
    address:  String,
    coordinates: {
      type:        { type: String, enum: ['Point'], default: 'Point' },
      coordinates: [Number], // [lng, lat]
    },
    nearbyLandmarks: [String],
  },

  images: [{
    url:       { type: String, required: true },
    publicId:  { type: String, required: true },
    isPrimary: { type: Boolean, default: false },
    caption:   String,
  }],

  amenities: [{
    type: String,
    enum: [
      'parking', 'gym', 'swimming_pool', 'security_guard', 'cctv',
      'borehole', 'backup_generator', 'wifi', 'balcony',
      'servant_quarters', 'garden', 'rooftop', 'elevator', 'solar',
      'piped_water', 'prepaid_electricity', 'fibre_ready',
      'furnished', 'pet_friendly',
    ],
  }],

  status: {
    type: String,
    enum: ['vacant', 'occupied', 'under_maintenance', 'coming_soon'],
    default: 'vacant',
  },
  availableFrom: Date,

  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  agent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  moderationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'flagged'],
    default: 'pending',
  },
  moderationNotes: String,
  moderatedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  moderatedAt:  Date,
  isFeatured:   { type: Boolean, default: false },

  viewCount:    { type: Number, default: 0 },
  saveCount:    { type: Number, default: 0 },
  inquiryCount: { type: Number, default: 0 },

  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count:   { type: Number, default: 0 },
  },

  leaseTerms: {
    minDuration:     Number,
    requiresDeposit: { type: Boolean, default: true },
    depositMonths:   { type: Number, default: 2 },
    noticePeriod:    Number,
    petsAllowed:     { type: Boolean, default: false },
    smokingAllowed:  { type: Boolean, default: false },
  },

  contactPreferences: {
    whatsapp: { type: Boolean, default: true },
    call:     { type: Boolean, default: true },
    email:    { type: Boolean, default: true },
  },

}, { timestamps: true, toJSON: { virtuals: true } })

// Indexes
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
  title: 'text', description: 'text',
  'location.town': 'text', 'location.estate': 'text',
})

propertySchema.pre('save', function (next) {
  if (this.isNew || this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true }) + '-' + Date.now()
  }
  next()
})

// Virtual: primary image
propertySchema.virtual('primaryImage').get(function () {
  return this.images.find(img => img.isPrimary) || this.images[0] || null
})

export const Property = mongoose.model('Property', propertySchema)
