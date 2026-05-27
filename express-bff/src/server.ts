import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import axios from 'axios';
import mongoose from 'mongoose';

import { connectDB } from './config/db';
import { ProcessingEvent } from './models/ProcessingEvent';
import { AuditLog } from './models/AuditLog';

const app = express();
const httpServer = createServer(app);

// Configuración de CORS para permitir que React (puerto 3000) se conecte
app.use(cors({ origin: '*' }));
app.use(express.json());

app.use((req, res, next) => {
    next();

    if (req.originalUrl.startsWith('/api/')) {
        (async () => {
            try {
                await AuditLog.create({
                    action: 'API_ACCESS',
                    endpoint: req.originalUrl,
                    method: req.method,
                    details: {
                        ip: req.ip,
                        user_agent: req.headers['user-agent']
                    }
                });
            } catch (err: any) {
                console.error('Error writing audit log:', err.message);
            }
        })();
    }
});

// Configuración de Socket.IO con el namespace requerido
const io = new Server(httpServer, {
    cors: { origin: '*', methods: ['GET', 'POST'] }
});
const notifications = io.of('/notifications');

notifications.on('connection', (socket) => {
    console.log(`🔌 Cliente conectado a /notifications: ${socket.id}`);
    socket.on('disconnect', () => {
        console.log(`❌ Cliente desconectado: ${socket.id}`);
    });
});

const FASTAPI_URL = process.env.FASTAPI_URL || 'http://compliance-fastapi:8000/api/v1';

app.get('/api/v1/dashboard/summary', async (req, res) => {
    try {
        const response = await axios.get(`${FASTAPI_URL}/documents?limit=0`);
        const documents = response.data.items;

        const summary = {
            total: documents.length,
            compliant: documents.filter((d: any) => d.status === 'COMPLETED').length,
            pending: documents.filter((d: any) => d.status === 'PENDING').length,
            failed: documents.filter((d: any) => d.status === 'FAILED').length,
            latest_documents: documents.slice(0, 5)
        };

        res.json(summary);
    } catch (error: any) {
        res.status(500).json({ error: 'Error fetching data from internal services', details: error.message });
    }
});

app.get('/api/v1/documents/:id', async (req, res) => {
    try {
        const docId = req.params.id;
        const skip = parseInt(req.query.skip as string) || 0;
        const limit = parseInt(req.query.limit as string) || 10;

        const [fastapiResponse, totalEvents, events] = await Promise.all([
            axios.get(`${FASTAPI_URL}/documents/${docId}`),
            ProcessingEvent.countDocuments({ document_id: Number(docId) }),
            ProcessingEvent.find({ document_id: Number(docId) }).sort({ timeStamp: -1 }).skip(skip).limit(limit),
        ]);

        let complianceData = { status: 'DEGRADED', score: 0, rules_evaluated: 0, details: 'Servicio Flask no disponible temporalmente.' };
        try {
            const flaskResponse = await axios.get(`http://compliance-flask:8001/api/v1/compliance/status/${docId}`, { timeout: 10000 });
            complianceData = flaskResponse.data || [];
        } catch (error: any) {
            console.error("Error fetching compliance data", error.message);
        }

        res.json({
            metadata: fastapiResponse.data,
            compliance: complianceData,
            events: {
                total: totalEvents,
                items: events
            }
        });
    } catch (error: any) {
        res.status(500).json({ error: 'Error fetching document details', details: error.message });
    }
});

// 2. Webhook que recibe de FastAPI
app.post('/api/v1/webhooks/processing-complete', async (req, res) => {
    const { document_id, status, compliance_result } = req.body;

    // A. Guardar log de auditoría en MongoDB
    await ProcessingEvent.create({
        document_id,
        event_type: 'PROCESSING_COMPLETE',
        status,
        payload: compliance_result
    });

    // B. Emitir evento por Socket.IO al Frontend
    notifications.emit('document_updated', {
        document_id,
        status,
        timestamp: new Date().toISOString()
    });

    console.log(`📣 Webhook procesado y evento emitido para doc: ${document_id}`);
    res.status(200).json({ received: true });
});

// Iniciar servidor
const PORT = process.env.PORT || 4000;

if (require.main === module) {
    connectDB().then(() => {
        httpServer.listen(PORT, () => {
            console.log(`🚀 Express BFF + Sockets corriendo en el puerto ${PORT}`);
        });
    }).catch((error: any) => {
        console.error('❌ Error conectando a MongoDB:', error);
        process.exit(1);
    });
}

export { app };