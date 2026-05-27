import { useEffect, useState, useCallback } from 'react';
import { socket } from './services/socket';
import { apiClient } from './services/api';
import UploadForm from './components/UploadForm';
import DocumentTable from './components/DocumentTable';
import DocumentDetail from './components/DocumentDetail';
import { Activity } from 'lucide-react';

function App() {
  const [isConnected, setIsConnected] = useState(socket.connected);
  const [documents, setDocuments] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // --- CONTROL ESTRICTO DE ESTADO PARA NAVEGACIÓN ---
  const [view, setView] = useState<'list' | 'detail'>('list');
  const [selectedDocId, setSelectedDocId] = useState<number | null>(null);

  const totalPages = Math.ceil(total / limit) || 1;

  const fetchDocuments = useCallback(async (currentPage: number) => {
    setIsLoading(true);
    try {
      const skip = (currentPage - 1) * limit;
      const response = await apiClient.get(`/documents?skip=${skip}&limit=${limit}`);

      if (response.data && typeof response.data === 'object' && 'items' in response.data) {
        setDocuments(response.data.items);
        setTotal(response.data.total);
      } else {
        setDocuments(Array.isArray(response.data) ? response.data : []);
        setTotal(Array.isArray(response.data) ? response.data.length : 0);
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
      setDocuments([]);
      setTotal(0);
    } finally {
      setIsLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    // Solo cargamos la lista si estamos en la vista principal
    if (view === 'list') {
      fetchDocuments(page);
    }
  }, [page, view, fetchDocuments]);

  useEffect(() => {
    function onConnect() { setIsConnected(true); }
    function onDisconnect() { setIsConnected(false); }
    function onDocumentUpdated() {
      if (view === 'list') fetchDocuments(page);
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('document_updated', onDocumentUpdated);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('document_updated', onDocumentUpdated);
    };
  }, [page, view, fetchDocuments]);

  const handleUploadSuccess = () => {
    if (page === 1) {
      fetchDocuments(1);
    } else {
      setPage(1);
    }
  };

  const handleNavigateToDetail = (id: number) => {
    console.log("Cambiando a vista de detalle para el documento:", id);
    setSelectedDocId(id);
    setView('detail');
  };

  const handleNavigateBack = () => {
    console.log("Regresando al dashboard principal");
    setSelectedDocId(null);
    setView('list');
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title">
          <Activity color="#3b82f6" /> Plataforma Compliance
        </h1>
        <div className="status-indicator">
          <span className={`status-dot ${isConnected ? 'online' : 'offline'}`}></span>
          {isConnected ? 'Sistema en Línea' : 'Desconectado'}
        </div>
      </header>

      {view === 'list' ? (
        <>
          <UploadForm onUploadSuccess={handleUploadSuccess} />

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingLeft: '0.5rem' }}>
              <h2 className="card-title" style={{ margin: 0 }}>Documentos Recientes</h2>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 500 }}>Mostrar:</label>
                <select
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                  disabled={isLoading}
                  style={{ padding: '0.3rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: '#f8f9fa', color: 'var(--text-main)', cursor: isLoading ? 'not-allowed' : 'pointer', fontWeight: 500 }}
                >
                  <option value={5}>5 registros</option>
                  <option value={10}>10 registros</option>
                  <option value={20}>20 registros</option>
                </select>
              </div>
            </div>

            <DocumentTable
              documents={documents}
              onProcessTriggered={() => fetchDocuments(page)}
              onViewDetails={handleNavigateToDetail}
              page={page}
              setPage={setPage}
              limit={limit}
              total={total}
              totalPages={totalPages}
              isLoading={isLoading}
            />
          </div>
        </>
      ) : (
        <DocumentDetail
          documentId={selectedDocId!}
          onBack={handleNavigateBack}
        />
      )}
    </div>
  );
}

export default App;