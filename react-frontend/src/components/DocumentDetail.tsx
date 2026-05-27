import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { ArrowLeft, Loader2, FileText, Calendar, ShieldCheck, ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle } from 'lucide-react';

interface DocumentDetailProps {
    documentId: number;
    onBack: () => void;
}

export default function DocumentDetail({ documentId, onBack }: DocumentDetailProps) {
    const [metadata, setMetadata] = useState<any>(null);
    const [compliance, setCompliance] = useState<any>(null);
    const [eventsData, setEventsData] = useState<{ total: number; items: any[] }>({ total: 0, items: [] });

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const totalPages = Math.ceil(eventsData.total / limit) || 1;

    const loadDocumentData = useCallback(async (currentPage: number, currentLimit: number) => {
        try {
            setLoading(true);
            const skip = (currentPage - 1) * currentLimit;

            const response = await axios.get(
                `http://localhost:4000/api/v1/documents/${documentId}?skip=${skip}&limit=${currentLimit}`
            );

            setMetadata(response.data.metadata);
            setCompliance(response.data.compliance);
            setEventsData(response.data.events);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Error al conectar con el API Gateway.');
        } finally {
            setLoading(false);
        }
    }, [documentId]);

    useEffect(() => {
        loadDocumentData(page, limit);
    }, [page, limit, loadDocumentData]);

    if (loading && !metadata) {
        return (
            <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-muted)' }}>
                <Loader2 size={32} className="spin-icon" style={{ margin: '0 auto', marginBottom: '1rem' }} />
                <p>Unificando datos distribuidos (SQL + Flask + MongoDB)...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                <p style={{ color: 'var(--danger)', fontWeight: 600 }}>⚠️ {error}</p>
                <button className="btn btn-dark" style={{ margin: '1rem auto 0' }} onClick={onBack}>
                    <ArrowLeft size={16} /> Regresar al Panel Principal
                </button>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

            <div>
                <button className="btn" style={{ background: '#e2e8f0', color: '#1e293b' }} onClick={onBack}>
                    <ArrowLeft size={16} /> Volver al Panel Principal
                </button>
            </div>

            {/* --- BLOQUE VISUAL SUPERIOR --- */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'stretch' }}>

                {/* Tarjeta de Metadata */}
                <div className="card" style={{ margin: 0, display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
                        <FileText color="var(--primary)" /> Metadata Base (PostgreSQL)
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.95rem' }}>
                        <div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>ARCHIVO</span>
                            <span style={{ fontWeight: 600, color: 'var(--text-main)', wordBreak: 'break-all' }}>{metadata?.filename}</span>
                        </div>
                        <div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>CLASIFICACIÓN REGULATORIA</span>
                            <span style={{ textTransform: 'capitalize' }}>{metadata?.document_type?.replace(/_/g, ' ')}</span>
                        </div>
                        <div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>ESTADO EN BASE DE DATOS</span>
                            <span className={`badge badge-${metadata?.status}`} style={{ marginTop: '0.25rem' }}>{metadata?.status}</span>
                        </div>
                        <div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>OBJECT URI (MINIO)</span>
                            <code style={{ background: '#f1f5f9', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.8rem', display: 'block', wordBreak: 'break-all', marginTop: '0.25rem', color: '#0f172a' }}>
                                {metadata?.storage_path}
                            </code>
                        </div>
                    </div>
                </div>

                {/* Tarjeta de Compliance */}
                <div className="card" style={{ margin: 0, borderLeft: `4px solid ${compliance?.status === 'APPROVED' ? 'var(--success)' : 'var(--warning)'}` }}>
                    <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
                        {compliance?.status === 'APPROVED' ? <CheckCircle2 color="var(--success)" /> : <AlertTriangle color="var(--warning)" />}
                        Estado de Compliance (Flask Engine)
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', gap: '2rem' }}>
                            <div>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>DIAGNÓSTICO</span>
                                <strong style={{ fontSize: '1.2rem', color: compliance?.status === 'APPROVED' ? 'var(--success)' : '#eab308' }}>
                                    {compliance?.status}
                                </strong>
                            </div>
                            {compliance?.score !== undefined && (
                                <div>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>SCORE DE CONFIANZA</span>
                                    <strong style={{ fontSize: '1.2rem', color: 'var(--text-main)' }}>{compliance.score}%</strong>
                                </div>
                            )}
                        </div>
                        <div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>DETALLES TÉCNICOS DE ANÁLISIS</span>
                            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.9rem', color: '#475569', lineHeight: '1.4' }}>
                                {compliance?.details || compliance?.detail}
                            </p>
                        </div>
                        {compliance?.rules_evaluated !== undefined && (
                            <div>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: 600 }}>REGLAS EVALUADAS</span>
                                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{compliance.rules_evaluated} reglas del marco regulatorio aplicadas.</span>
                            </div>
                        )}
                    </div>
                </div>

            </div>

            {/* --- BLOQUE VISUAL INFERIOR --- */}
            <div className="card" style={{ margin: 0 }}>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
                    <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <ShieldCheck color="var(--success)" /> Eventos de Auditoría (MongoDB)
                    </h3>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>Mostrar:</label>
                        <select
                            value={limit}
                            onChange={(e) => {
                                setLimit(Number(e.target.value));
                                setPage(1);
                            }}
                            disabled={loading}
                            style={{ padding: '0.3rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: '#f8f9fa', color: 'var(--text-main)', cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 500 }}
                        >
                            <option value={5}>5 eventos</option>
                            <option value={10}>10 eventos</option>
                            <option value={20}>20 eventos</option>
                        </select>
                    </div>
                </div>

                <div style={{ opacity: loading ? 0.6 : 1, transition: 'opacity 0.2s ease', minHeight: '120px' }}>
                    {eventsData.items.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '2.5rem' }}>
                            No se registran trazas de auditoría técnica en MongoDB para este ID de documento.
                        </p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingLeft: '0.5rem' }}>
                            {eventsData.items.map((ev: any) => (
                                <div key={ev._id} style={{ display: 'flex', gap: '1rem', borderLeft: '2px solid #3b82f6', paddingLeft: '1rem', position: 'relative' }}>
                                    <div style={{ position: 'absolute', width: '8px', height: '8px', background: '#3b82f6', borderRadius: '50%', left: '-5px', top: '6px' }}></div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <strong style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{ev.event_type}</strong>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                                <Calendar size={12} /> {new Date(ev.timestamp).toLocaleString()}
                                            </span>
                                        </div>
                                        <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: '#475569', lineHeight: '1.4' }}>{ev.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0 0 0', marginTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
                    <button
                        className="btn"
                        style={{ background: '#f1f5f9', color: '#475569', opacity: (page <= 1 || loading) ? 0.5 : 1 }}
                        disabled={page <= 1 || loading}
                        onClick={() => setPage(page - 1)}
                    >
                        <ChevronLeft size={16} /> Anterior
                    </button>

                    <div style={{ textAlign: 'center' }}>
                        <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-main)', display: 'block' }}>
                            Página {page} de {totalPages}
                        </span>
                        {eventsData.total > 0 && (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                ({eventsData.total} registros de auditoría en total)
                            </span>
                        )}
                    </div>

                    <button
                        className="btn"
                        style={{ background: '#f1f5f9', color: '#475569', opacity: (page >= totalPages || loading) ? 0.5 : 1 }}
                        disabled={page >= totalPages || loading}
                        onClick={() => setPage(page + 1)}
                    >
                        Siguiente <ChevronRight size={16} />
                    </button>
                </div>

            </div>
        </div>
    );
}