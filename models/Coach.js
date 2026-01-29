import mongoose from 'mongoose';

const coachSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    name: {
      type: String,
      required: [true, 'Coach name is required'],
      trim: true,
    },
    specialization: {
      type: [String],
      enum: ['Batting', 'Bowling', 'Fielding', 'Wicket-keeping', 'Fitness', 'All-round'],
      required: true,
    },
    experience: {
      type: Number, // years of experience
      required: true,
      min: 0,
    },
    certifications: [
      {
        name: String,
        issuedBy: String,
        year: Number,
      },
    ],
    location: {
      city: {
        type: String,
        required: true,
      },
      state: {
        type: String,
        required: true,
      },
    },
    contactNumber: {
      type: String,
      required: true,
    },
    email: String,
    bio: String,
    availability: {
      type: String,
      enum: ['Available', 'Busy', 'Not Available'],
      default: 'Available',
    },
    feePerSession: {
      type: Number,
      default: 0,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    studentsCoached: {
      type: Number,
      default: 0,
    },
    profileImage: String,
    achievements: [String],
    testimonials: [
      {
        studentName: String,
        review: String,
        rating: Number,
        date: { type: Date, default: Date.now },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Add text index for search
coachSchema.index({ name: 'text', 'location.city': 'text', specialization: 'text' });

const Coach = mongoose.model('Coach', coachSchema);

export default Coach;
