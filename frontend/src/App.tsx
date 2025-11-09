import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import CredentialList from './components/CredentialList';
import CredentialForm from './components/CredentialForm';
import CredentialVerifier from './components/CredentialVerifier';
import { Credential } from './types';
import { credentialService } from './services/credentialService';

function App() {
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'list' | 'issue' | 'verify'>('list');
  const [verifierData, setVerifierData] = useState<string>('');

  const loadCredentials = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await credentialService.getAll();
      setCredentials(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to load credentials');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCredentials();
  }, [loadCredentials]);

  const handleIssueCredential = useCallback(async (type: string, claims: Record<string, any>) => {
    try {
      setError(null);
      const newCredential = await credentialService.issue(type, claims);
      setCredentials((prev) => [...prev, newCredential]);
      setActiveTab('list');
    } catch (err: any) {
      setError(err?.message || 'Failed to issue credential');
      throw err;
    }
  }, []);

  const handleDeleteCredential = useCallback(async (id: string) => {
    try {
      setError(null);
      await credentialService.delete(id);
      setCredentials((prev) => prev.filter((c) => c.id !== id));
    } catch (err: any) {
      setError(err?.message || 'Failed to delete credential');
    }
  }, []);

  const handleOpenVerifier = useCallback((data: string) => {
    setVerifierData(data);
    setActiveTab('verify');
  }, []);

  const handleClearVerifierData = useCallback(() => {
    setVerifierData('');
  }, []);

  const handleSetTab = useCallback((tab: 'list' | 'issue' | 'verify') => {
    setActiveTab(tab);
  }, []);

  const handleClearError = useCallback(() => {
    setError(null);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Credential Wallet</h1>
        <nav className="nav-tabs">
          <button
            className={activeTab === 'list' ? 'active' : ''}
            onClick={() => handleSetTab('list')}
          >
            My Credentials
          </button>
          <button
            className={activeTab === 'issue' ? 'active' : ''}
            onClick={() => handleSetTab('issue')}
          >
            Issue Credential
          </button>
          <button
            className={activeTab === 'verify' ? 'active' : ''}
            onClick={() => handleSetTab('verify')}
          >
            Verify Credential
          </button>
        </nav>
      </header>

      <main className="app-main">
        {error && (
          <div className="error-banner">
            {error}
            <button onClick={handleClearError}>×</button>
          </div>
        )}

        {activeTab === 'list' && (
          <CredentialList
            credentials={credentials}
            loading={loading}
            onDelete={handleDeleteCredential}
            onRefresh={loadCredentials}
            onOpenVerifier={handleOpenVerifier}
          />
        )}

        {activeTab === 'issue' && (
          <CredentialForm onSubmit={handleIssueCredential} />
        )}

        {activeTab === 'verify' && (
          <CredentialVerifier initialData={verifierData} onDataCleared={handleClearVerifierData} />
        )}
      </main>
    </div>
  );
}

export default App;


