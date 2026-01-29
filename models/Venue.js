import mongoose from 'mongoose';

const venueSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Venue name is required'],
      trim: true,
    },
    location: {
      city: {
        type: String,
        required: true,
      },
      state: {
        type: String,
        required: true,
      },
      address: String,
      pincode: String,
    },
    coordinates: {
      latitude: Number,
      longitude: Number,
    },
    capacity: {
      type: Number,
      default: 0,
    },
    facilities: [String], // e.g., ['Floodlights', 'Pavilion', 'Practice Nets']
    surfaceType: {
      type: String,
      enum: ['Turf', 'Matting', 'Concrete', 'Artificial'],
      default: 'Turf',
    },
    availability: {
      type: String,
      enum: ['Available', 'Booked', 'Maintenance'],
      default: 'Available',
    },
    pricePerDay: {
      type: Number,
      default: 0,
    },
    contactNumber: String,
    email: String,
    images: [String],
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
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Add text index for search
venueSchema.index({ name: 'text', 'location.city': 'text', 'location.state': 'text' });

const Venue = mongoose.model('Venue', venueSchema);

export default Venue;
