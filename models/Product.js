import mongoose from 'mongoose';

const CATEGORIES = ['Wedding Item', 'Pagdi', 'Naqab', 'Dupatta', 'Jubba', 'Kurta Pajama', 'Sadri', 'Nalain Paak', 'Talbeena', 'Madecine'];

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a product name'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Please provide product price'],
      min: [0, 'Price cannot be negative'],
    },
    images: {
      type: [String],
      default: [],
    },
    stock: {
      type: Number,
      required: [true, 'Please provide product stock'],
      default: 0,
      min: [0, 'Stock cannot be negative'],
    },
    category: {
      type: String,
      required: [true, 'Please provide category'],
      trim: true,
      enum: {
        values: CATEGORIES,
        message: '{VALUE} is not a valid category',
      },
    },
    color: {
      type: String,
      trim: true,
      default: '',
    },
    size: {
      type: String,
      trim: true,
      default: '',
    },
    fabric: {
      type: String,
      trim: true,
      default: '',
    },
    badge: {
      type: String,
      trim: true,
      maxlength: 20,
      default: '',
    },
    isFeaturedInSlider: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Indexes for fast filtering/sorting at scale
ProductSchema.index({ category: 1, createdAt: -1 });
ProductSchema.index({ isFeaturedInSlider: 1 });
ProductSchema.index({ name: 'text' });

export const PRODUCT_CATEGORIES = CATEGORIES;

export default mongoose.models.Product || mongoose.model('Product', ProductSchema);