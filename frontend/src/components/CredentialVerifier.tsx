import React, { useState, useEffect, useCallback } from 'react';
import { credentialService } from '../services/credentialService';
import './CredentialVerifier.css';

interface CredentialVerifierProps {
  initialData?: string;
  onDataCleared?: () => void;
}

const CredentialVerifier: React.FC<CredentialVerifierProps> = ({
  initialData = '',
  onDataCleared,
}) => {
  const [jsonInput, setJsonInput] = useState('');
  const [verificationResult, setVerificationResult] = useState<{
    valid: boolean;
    error?: string;
  } | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setJsonInput(initialData);
    }
  }, [initialData]);

  useEffect(() => {
    if (!initialData && !jsonInput) {
      const urlParams = new URLSearchParams(window.location.search);
      const credentialParam = urlParams.get('credential');
      if (credentialParam) {
        try {
          const decoded = decodeURIComponent(credentialParam);
          setJsonInput(decoded);
        } catch (err) {
          setError('Invalid credential parameter in URL');
        }
      }
    }
  }, [initialData, jsonInput]);

  const handleVerify = useCallback(async () => {
    if (!jsonInput.trim()) {
      setError('Please paste a credential JSON');
      return;
    }

    try {
      setVerifying(true);
      setError(null);
      setVerificationResult(null);

      const credential = JSON.parse(jsonInput);
      const result = await credentialService.verify(credential);
      setVerificationResult(result);
    } catch (err: any) {
      if (err instanceof SyntaxError) {
        setError('Invalid JSON format. Please check your input.');
      } else {
        setError(err?.message || 'Failed to verify credential');
      }
    } finally {
      setVerifying(false);
    }
  }, [jsonInput]);

  const handleClear = useCallback(() => {
    setJsonInput('');
    setVerificationResult(null);
    setError(null);
    onDataCleared?.();
  }, [onDataCleared]);

  return (
    <div className="verifier-container">
      <h2>Verify Credential</h2>
      <p className="verifier-description">
        Paste a credential JSON or use a shareable link to verify its validity
      </p>

      <div className="verifier-form">
        <div className="form-group">
          <label htmlFor="json-input">Credential JSON</label>
          <textarea
            id="json-input"
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='Paste credential JSON here, e.g., {"id":"...","type":"...","claims":{...},"signature":"..."}'
            className="json-textarea"
            rows={12}
            disabled={verifying}
          />
        </div>

        {error && (
          <div className="form-error">
            {error}
          </div>
        )}

        {verificationResult && (
          <div
            className={`verification-result ${
              verificationResult.valid ? 'valid' : 'invalid'
            }`}
          >
            <div className="result-header">
              <span className="result-icon">
                {verificationResult.valid ? '✓' : '✗'}
              </span>
              <span className="result-text">
                {verificationResult.valid
                  ? 'Credential is Valid'
                  : 'Credential is Invalid'}
              </span>
            </div>
            {verificationResult.error && (
              <div className="result-error">{verificationResult.error}</div>
            )}
          </div>
        )}

        <div className="form-actions">
          <button
            onClick={handleVerify}
            className="verify-btn"
            disabled={verifying || !jsonInput.trim()}
          >
            {verifying ? 'Verifying...' : 'Verify Credential'}
          </button>
          <button
            onClick={handleClear}
            className="clear-btn"
            disabled={verifying}
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};

export default CredentialVerifier;


