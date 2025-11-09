import React, { useState, useMemo, useCallback } from 'react';
import { Credential } from '../types';
import './CredentialCard.css';

interface CredentialCardProps {
  credential: Credential;
  onView: () => void;
  onDelete: (id: string) => void;
  expanded?: boolean;
  onOpenVerifier?: (data: string) => void;
}

const CredentialCard: React.FC<CredentialCardProps> = ({
  credential,
  onView,
  onDelete,
  expanded = false,
  onOpenVerifier,
}) => {
  const [showSample, setShowSample] = useState(false);

  const sampleData = useMemo(() => {
    const sampleCredential = {
      id: credential.id,
      type: credential.type,
      claims: credential.claims,
      issuer: credential.issuer,
      issuedAt: credential.issuedAt,
      signature: credential.signature,
    };
    return JSON.stringify(sampleCredential, null, 2);
  }, [credential]);

  const formattedDate = useMemo(() => {
    return new Date(credential.issuedAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, [credential.issuedAt]);

  const handleGenerateSample = useCallback(() => {
    setShowSample(true);
  }, []);

  const handleOpenInVerifier = useCallback(() => {
    if (onOpenVerifier) {
      onOpenVerifier(sampleData);
      setShowSample(false);
    }
  }, [onOpenVerifier, sampleData]);

  const handleCloseSample = useCallback(() => {
    setShowSample(false);
  }, []);

  const handleDelete = useCallback(() => {
    onDelete(credential.id);
  }, [onDelete, credential.id]);

  return (
    <div className={`credential-card ${expanded ? 'expanded' : ''}`}>
      <div className="card-header">
        <div className="card-type">{credential.type}</div>
        <div className="card-actions">
          <button onClick={handleGenerateSample} className="action-btn sample-btn" title="Generate Sample">
            📋
          </button>
          <button onClick={handleDelete} className="action-btn delete-btn" title="Delete">
            🗑️
          </button>
        </div>
      </div>

      <div className="card-body">
        <div className="card-info">
          <div className="info-item">
            <span className="info-label">ID:</span>
            <span className="info-value">{credential.id}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Issued:</span>
            <span className="info-value">{formattedDate}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Issuer:</span>
            <span className="info-value">{credential.issuer}</span>
          </div>
        </div>

        <div className="card-claims">
          <h4>Claims:</h4>
          <div className="claims-list">
            {Object.entries(credential.claims).map(([key, value]) => (
              <div key={key} className="claim-item">
                <span className="claim-key">{key}:</span>
                <span className="claim-value">{String(value)}</span>
              </div>
            ))}
          </div>
        </div>

        {expanded && (
          <div className="card-signature">
            <h4>Signature:</h4>
            <code className="signature-code">{credential.signature}</code>
          </div>
        )}

        {!expanded && (
          <button onClick={onView} className="view-details-btn">
            View Details
          </button>
        )}
      </div>

      {showSample && (
        <div className="share-modal">
          <div className="share-content sample-content">
            <h4>Sample Verification Data</h4>
            <div className="sample-data-container">
              <pre className="sample-json">{sampleData}</pre>
            </div>
            <div className="share-options">
              <button onClick={handleOpenInVerifier} className="share-option-btn">
                Open in Verifier
              </button>
            </div>
            <button onClick={handleCloseSample} className="close-share-btn">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CredentialCard;


