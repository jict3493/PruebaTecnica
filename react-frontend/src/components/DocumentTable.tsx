import React from 'react';
import { apiClient } from '../services/api';
import { Play, ChevronLeft, ChevronRight, Loader2, Eye } from 'lucide-react';

interface DocumentTableProps {
    documents: any[];
    onProcessTriggered: () => void;
    onViewDetails: (id: number) => void;
    page: number;
    setPage: (page: number) => void;
    limit: number;
    total: number;
    totalPages: number;
    isLoading: boolean;
}

export default function DocumentTable({
    documents,
    onProcessTriggered,
    onViewDetails,
    page,
    setPage,
    limit,
    total,
    totalPages,
    isLoading
}: DocumentTableProps) {

    const handleProcess = async (id: string) => {
        try {
            await apiClient.post(`/documents/${id}/process`);
            onProcessTriggered();
        } catch (error) {
            alert('Error al iniciar procesamiento del archivo.');
        }
    };

    return (
        <div className="table-responsive">
            <table className="data-table">
                <thead>
                    <tr>
                        <th style={{ textAlign: 'left' }}>Archivo</th>
                        <th style={{ textAlign: 'left' }}>Tipo</th>
                        <th style={{ textAlign: 'left' }}>Estado</th>
                        <th style={{ textAlign: 'left' }}>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {isLoading ? (
                        <tr>
                            <td colSpan={4} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                                <Loader2 size={20} className="spin-icon" style={{ margin: '0 auto', display: 'block', marginBottom: '0.5rem' }} />
                                Cargando información de la página...
                            </td>
                        </tr>
                    ) : documents.length === 0 ? (
                        <tr>
                            <td colSpan={4} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                                No hay documentos en esta página.
                            </td>
                        </tr>
                    ) : (
                        documents.map((doc) => (
                            <tr key={doc.id}>
                                <td className="cell-filename">{doc.filename}</td>
                                <td className="cell-type">{doc.document_type?.replace(/_/g, ' ')}</td>
                                <td>
                                    <span className={`badge badge-${doc.status}`}>
                                        {doc.status}
                                    </span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        {/* Lógica mutuamente excluyente: Procesar si está pendiente, Ver en cualquier otro estado */}
                                        {doc.status === 'PENDING' ? (
                                            <button
                                                type="button"
                                                className="btn btn-primary"
                                                style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                                                onClick={() => handleProcess(doc.id)}
                                            >
                                                <Play size={14} /> Procesar
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                className="btn"
                                                style={{ background: '#e2e8f0', color: '#1e293b', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                                                onClick={() => onViewDetails(doc.id)}
                                            >
                                                <Eye size={14} /> Ver
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>

            {/* Controles de Paginación */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderTop: '1px solid var(--border-color)' }}>
                <button
                    type="button"
                    className="btn"
                    style={{ background: '#f1f5f9', color: '#475569', opacity: (page <= 1 || isLoading) ? 0.5 : 1 }}
                    disabled={page <= 1 || isLoading}
                    onClick={() => setPage(page - 1)}
                >
                    <ChevronLeft size={16} /> Anterior
                </button>

                <div style={{ textAlign: 'center' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-main)', display: 'block' }}>
                        Página {page} de {totalPages}
                    </span>
                    {total > 0 && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            ({total} registros en total)
                        </span>
                    )}
                </div>

                <button
                    type="button"
                    className="btn"
                    style={{ background: '#f1f5f9', color: '#475569', opacity: (page >= totalPages || isLoading) ? 0.5 : 1 }}
                    disabled={page >= totalPages || isLoading}
                    onClick={() => setPage(page + 1)}
                >
                    Siguiente <ChevronRight size={16} />
                </button>
            </div>
        </div>
    );
}