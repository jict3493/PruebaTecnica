import React, { useRef, useState, useEffect } from 'react';
import { apiClient } from '../services/api';
import { UploadCloud, FileText, X, Upload, Loader2 } from 'lucide-react';

export default function UploadForm({ onUploadSuccess }: { onUploadSuccess: () => void }) {
    const [file, setFile] = useState<File | null>(null);
    const [docType, setDocType] = useState('financial_report');
    const [userId, setUserId] = useState('');
    const [loading, setLoading] = useState(false);

    const [dynamicUserId, setDynamicUserId] = useState<string>('');
    const [fetchingUser, setFetchingUser] = useState(true);

    const [isDragging, setIsDragging] = useState(false);
    const [inputKey, setInputKey] = useState(Date.now());
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        async function fetchServerUserId() {
            try {
                const response = await apiClient.get('/documents/test-user')
                setDynamicUserId(response.data.user_id)
            } catch (error) {
                console.error("Error", error);
                setUserId("");
            } finally {
                setFetchingUser(false);
            }
        }
        fetchServerUserId();
    }, []);

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    }

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            setFile(files[0]);
        }
    }

    const handleFileClick = () => {
        fileInputRef.current?.click();
    };

    const handleClearFile = (e: React.MouseEvent) => {
        e.stopPropagation();
        setFile(null);
        setInputKey(Date.now());
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!file) {
            alert('Por favor, selecciona un archivo.');
            return;
        }

        setLoading(true);
        const formData = new FormData();
        formData.append('file', file);
        formData.append('document_type', docType);
        formData.append('user_id', dynamicUserId);

        try {
            await apiClient.post('/documents/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFile(null);
            setDocType('financial_report');
            setInputKey(Date.now());

            onUploadSuccess();
        } catch (error: any) {
            alert(`Error al subir: ${error.response?.data?.detail || error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            style={{
                background: 'var(--bg-surface)',
                padding: '1.5rem',
                borderRadius: '8px',
                marginBottom: '2rem',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                border: '1px solid var(--border-color)'
            }}
        >
            <h3 style={{ marginTop: 0, marginBottom: '1rem', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Upload size={18} color="var(--primary)" /> Subir Nuevo Documento
            </h3>

            {/* ZONA DE DROPZONE */}
            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={handleFileClick}
                style={{
                    border: `2px dashed ${isDragging ? 'var(--primary)' : 'var(--border-color)'}`,
                    backgroundColor: isDragging ? 'rgba(59, 130, 246, 0.05)' : '#f8f9fa',
                    borderRadius: '8px',
                    padding: '2.5rem 1rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    marginBottom: '1.5rem',
                    position: 'relative'
                }}
            >
                <input
                    key={inputKey}
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    style={{ display: 'none' }}
                    disabled={fetchingUser}
                />

                {fetchingUser ? (
                    <div>
                        <Loader2 size={32} className="spin-icon" style={{ margin: '0 auto', marginBottom: '0.5rem' }} />
                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Sincronizando identidad del sistema...</p>
                    </div>
                ) : !file ? (
                    <div style={{ pointerEvents: 'none' }}>
                        <UploadCloud size={48} color={isDragging ? 'var(--primary)' : '#94a3b8'} style={{ margin: '0 auto', marginBottom: '1rem' }} />
                        <p style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)' }}>
                            Arrastra y suelta tu archivo aquí
                        </p>
                        <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                            o haz clic para explorar en tu equipo
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'white', padding: '0.75rem 1.5rem', borderRadius: '999px', border: '1px solid var(--primary)', boxShadow: '0 2px 4px rgba(59, 130, 246, 0.1)' }}>
                            <FileText size={20} color="var(--primary)" />
                            <span style={{ fontWeight: 500, color: 'var(--text-main)', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {file.name}
                            </span>
                            <button
                                type="button"
                                onClick={handleClearFile}
                                style={{ background: 'none', border: 'none', padding: '0.25rem', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'var(--danger)', marginLeft: '0.5rem', borderRadius: '50%' }}
                                title="Quitar archivo"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* METADATA Y BOTÓN DE ENVÍO */}
            <div className="form-row" style={{ alignItems: 'flex-end' }}>
                <div className="form-group" style={{ flex: 3 }}>
                    <label className="form-label">Clasificación del Documento</label>
                    <select
                        className="form-select"
                        value={docType}
                        onChange={(e) => setDocType(e.target.value)}
                        style={{ padding: '0.6rem 0.5rem' }}
                        disabled={fetchingUser}
                    >
                        <option value="financial_report">Reporte Financiero</option>
                        <option value="tax_filing">Declaración de Impuestos</option>
                        <option value="regulatory_disclosure">Divulgación Regulatoria</option>
                    </select>
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                    <button
                        type="submit"
                        className="btn btn-dark"
                        disabled={loading || !file || fetchingUser}
                        style={{ width: '100%', justifyContent: 'center', padding: '0.6rem 1rem' }}
                    >
                        {loading ? 'Subiendo...' : 'Subir Documento'}
                    </button>
                </div>
            </div>
        </form>
    );
}
