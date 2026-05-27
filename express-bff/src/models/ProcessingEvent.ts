import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
    document_id: { type: String, required: true },
    event_type: { type: String, required: true }, // ej: 'WEBHOOK_RECEIVED'
    status: { type: String, required: true },
    payload: { type: mongoose.Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now }
});

export const ProcessingEvent = mongoose.model('ProcessingEvent', eventSchema, 'processing_events');