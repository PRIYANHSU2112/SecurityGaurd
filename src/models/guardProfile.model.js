import mongoose from 'mongoose';

const { Schema } = mongoose;
const objectId = Schema.Types.ObjectId;

export const idDocumentStatus = {
  pending: 'PENDING',
  verified: 'VERIFIED',
  rejected: 'REJECTED',
};

export const idDocumentType = {
  addharCard: 'AADHAAR_CARD',
  panCard: 'PAN_CARD',
  voterId: 'VOTER_ID',
  passport: 'PASSPORT',
};

const guardProfileSchema = new Schema(
  {
    userId: {
      type: objectId,
      ref: 'User',
      required: true,
      unique: true,
    },

    cityId: {
      type: objectId,
      ref: 'City', 
      default: null,
    },

    idDocument: {
      status: {
        type: String,
        enum: Object.values(idDocumentStatus),
        default: idDocumentStatus.pending,
      },
      backImage: { type: String, default: null },
      frontImage: { type: String, default: null },
      addharNumber: { type: String, trim: true },
      type: {
        type: String,
        enum: Object.values(idDocumentType),
        default: idDocumentType.addharCard,
      },
      profileVerificetionCompleted: { type: Boolean, default: false },
      rejectionReason: { type: String, default: null }, // set by admin on REJECTED
    },

    selfie: {
      image: { type: String, default: null },
      status: {
        type: String,
        enum: Object.values(idDocumentStatus),
        default: idDocumentStatus.pending,
      },
    },

    latitude:  { type: String, default: null },
    longitude: { type: String, default: null },
    
    idCard: { type: String, default: null },

    kycStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED'],
      default: 'PENDING',
    },
    kycRejectionReason: { type: String, default: null }, // set by admin on KYC REJECTED
    bankKycVerifiedAt: {
      type: Date,
      default: null,
    },

    disable: {
      type: Boolean,
      default: false,
    },

    experienceYears: {
      type: Number,
      default: 0,
    },
    specialization: {
      type: [String],
      default: [], 
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    rating: {
      type: Number, // Average rating
      default: 0,
      min: 0,
      max: 5,
    },
    totalBookings: {
      type: Number,
      default: 0,
    },
    currentAddress: {
      addressLine: { type: String },
      city:        { type: String },
      state:       { type: String },
      pincode:     { type: String },
    },
    emergencyContact: {
      name:         { type: String },
      relationship: { type: String },
      phoneNumber:  { type: String },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// ─── Indexes ───────────────────────────────────
guardProfileSchema.index({ userId: 1 });
guardProfileSchema.index({ cityId: 1 });
guardProfileSchema.index({ 'idDocument.addharNumber': 1 });
guardProfileSchema.index({ latitude: 1, longitude: 1 }); // For geo-spatial queries if needed

const GuardProfile = mongoose.model('GuardProfile', guardProfileSchema);

export default GuardProfile;
