import request from 'supertest';
import axios from 'axios';
import { app } from '../src/server';

// 1. Mock profundo de Mongoose para soportar Types.Mixed y encadenamiento de consultas
jest.mock('mongoose', () => {
    const MockSchema = class { };
    // Inyectamos la propiedad anidada que estaba causando el TypeError
    (MockSchema as any).Types = { Mixed: 'MixedType' };

    // Simulamos el comportamiento de cadena (chaining) de las consultas en MongoDB
    const mockQuery = {
        sort: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue([]),
    };

    return {
        connect: jest.fn().mockResolvedValue(true),
        Schema: MockSchema,
        model: jest.fn().mockReturnValue({
            create: jest.fn().mockResolvedValue(true),
            countDocuments: jest.fn().mockResolvedValue(0),
            find: jest.fn().mockReturnValue(mockQuery),
        }),
    };
});

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('BFF API Gateway Tests', () => {

    describe('GET /api/v1/dashboard/summary', () => {
        it('debe agregar y contar los estados de los documentos correctamente', async () => {
            // Configuramos el mock para simular lo que respondería FastAPI
            const mockFastApiResponse = {
                data: {
                    items: [
                        { id: 1, status: 'PENDING' },
                        { id: 2, status: 'PROCESSING' },
                        { id: 3, status: 'COMPLETED' },
                        { id: 4, status: 'COMPLETED' },
                        { id: 5, status: 'FAILED' }
                    ]
                }
            };

            mockedAxios.get.mockResolvedValueOnce(mockFastApiResponse);

            // Ejecutamos la petición contra nuestra app en memoria
            const response = await request(app).get('/api/v1/dashboard/summary');

            // Verificamos que el BFF hizo las matemáticas correctas
            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                total: 5,
                compliant: 2,
                pending: 1,
                failed: 1,
                latest_documents: [
                    { id: 1, status: 'PENDING' },
                    { id: 2, status: 'PROCESSING' },
                    { id: 3, status: 'COMPLETED' },
                    { id: 4, status: 'COMPLETED' },
                    { id: 5, status: 'FAILED' }
                ]
            });

            // Verificamos que el BFF haya llamado a la URL correcta de FastAPI
            expect(mockedAxios.get).toHaveBeenCalledWith('http://compliance-fastapi:8000/api/v1/documents?limit=0');
        });

        it('debe manejar errores si el servicio de FastAPI está caído', async () => {
            // Simulamos una caída del microservicio transaccional
            mockedAxios.get.mockRejectedValueOnce(new Error('Network Error'));

            const response = await request(app).get('/api/v1/dashboard/summary');

            expect(response.status).toBe(500);
            expect(response.body).toHaveProperty('error');
        });
    });
});