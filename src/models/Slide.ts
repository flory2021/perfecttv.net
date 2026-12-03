
import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISlide extends Document {
  image: string;
  category: string;
  title: string;
  description: string;
  button: string;
  link: string;
  active: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const SlideSchema = new Schema<ISlide>(
  {
    image: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      default: "Actualité",
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    button: {
      type: String,
      default: "Découvrir",
      trim: true,
    },
    link: {
      type: String,
      default: "/infos/articles",
      trim: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Slide: Model<ISlide> =
  mongoose.models.Slide ||
  mongoose.model<ISlide>("Slide", SlideSchema);

export default Slide;
