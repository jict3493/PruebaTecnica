import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
    action: { type: String, required: true },
    endpoint: { type: String, required: true },
    method: { type: String, required: true },
    details: { type: mongoose.Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now }
});

// Forzamos el nombre de la colección en la base de datos para que sea exactamente el del requerimiento
export const AuditLog = mongoose.model('AuditLog', auditLogSchema, 'audit_logs');