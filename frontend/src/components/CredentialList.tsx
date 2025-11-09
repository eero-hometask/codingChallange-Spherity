import React, { useState, useCallback } from 'react';
import { Credential } from '../types';
import CredentialCard from './CredentialCard';
import './CredentialList.css';

interface CredentialListProps {
  credentials: Credential[];
  loading: boolean;
  onDelete: (id: string) => void;
  onRefresh: () => void;
  onOpenVerifier?: (data: string) => void;
}

const CredentialList: React.FC<CredentialListProps> = ({
  credentials,
  loading,
  onDelete,
  onRefresh,
  onOpenVerifier,
}) => {
  const [selectedCredential, setSelectedCredential] = useState<Credential | null>(null);

  const handleViewCredential = useCallback((credential: Credential) => {
    setSelectedCredential(credential);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedCredential(null);
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading credentials...</p>
      </div>
    );
  }

  if (credentials.length === 0) {
    return (
      <div className="empty-state">
        <h2>No credentials yet</h2>
        <p>Issue your first credential to get started</p>
      </div>
    );
  }

  return (
    <div className="credential-list">
      <div className="list-header">
        <h2>My Credentials ({credentials.length})</h2>
        <button onClick={onRefresh} className="refresh-btn">
          Refresh
        </button>
      </div>

      <div className="credentials-grid">
        {credentials.map((credential) => (
          <CredentialCard
            key={credential.id}
            credential={credential}
            onView={() => handleViewCredential(credential)}
            onDelete={onDelete}
            onOpenVerifier={onOpenVerifier}
          />
        ))}
      </div>

      {selectedCredential && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Credential Details</h3>
              <button className="close-btn" onClick={handleCloseModal}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <CredentialCard
                credential={selectedCredential}
                onView={handleCloseModal}
                onDelete={onDelete}
                expanded={true}
                onOpenVerifier={onOpenVerifier}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CredentialList;


