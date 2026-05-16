import mongoose, { Document, Schema } from 'mongoose';

export interface IDailyQuote extends Document {
  quote: string;
  author: string;
  date: Date;
}

const dailyQuoteSchema = new Schema<IDailyQuote>({
  quote: { type: String, required: true },
  author: { type: String, required: true },
  date: { type: Date, required: true, unique: true },
});

export default mongoose.model<IDailyQuote>('DailyQuote', dailyQuoteSchema);
