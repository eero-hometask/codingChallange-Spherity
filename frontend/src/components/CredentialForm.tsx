import React, { useState, useCallback } from 'react';
import './CredentialForm.css';

interface CredentialFormProps {
  onSubmit: (type: string, claims: Record<string, any>) => Promise<void>;
}

const CredentialForm: React.FC<CredentialFormProps> = ({ onSubmit }) => {
  const [type, setType] = useState('');
  const [claims, setClaims] = useState<Array<{ key: string; value: string }>>([
    { key: '', value: '' },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddClaim = useCallback(() => {
    setClaims((prev) => [...prev, { key: '', value: '' }]);
  }, []);

  const handleRemoveClaim = useCallback((index: number) => {
    setClaims((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleClaimChange = useCallback((index: number, field: 'key' | 'value', value: string) => {
    setClaims((prev) => {
      const newClaims = [...prev];
      newClaims[index][field] = value;
      return newClaims;
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!type.trim()) {
      setError('Credential type is required');
      return;
    }

    const claimsObj: Record<string, any> = {};
    let hasValidClaim = false;

    claims.forEach((claim) => {
      if (claim.key.trim() && claim.value.trim()) {
        claimsObj[claim.key.trim()] = claim.value.trim();
        hasValidClaim = true;
      }
    });

    if (!hasValidClaim) {
      setError('At least one claim is required');
      return;
    }

    try {
      setSubmitting(true);
      await onSubmit(type.trim(), claimsObj);
      setType('');
      setClaims([{ key: '', value: '' }]);
    } catch (err: any) {
      setError(err.message || 'Failed to issue credential');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="credential-form-container">
      <h2>Issue New Credential</h2>
      <form onSubmit={handleSubmit} className="credential-form">
        {error && (
          <div className="form-error">
            {error}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="type">Credential Type *</label>
          <input
            id="type"
            type="text"
            value={type}
            onChange={(e) => setType(e.target.value)}
            placeholder="e.g., Gym Membership Card"
            required
            disabled={submitting}
          />
        </div>

        <div className="form-group">
          <label>Claims *</label>
          <div className="claims-container">
            {claims.map((claim, index) => (
              <div key={index} className="claim-input-group">
                <input
                  type="text"
                  placeholder="Key"
                  value={claim.key}
                  onChange={(e) =>
                    handleClaimChange(index, 'key', e.target.value)
                  }
                  disabled={submitting}
                />
                <input
                  type="text"
                  placeholder="Value"
                  value={claim.value}
                  onChange={(e) =>
                    handleClaimChange(index, 'value', e.target.value)
                  }
                  disabled={submitting}
                />
                {claims.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveClaim(index)}
                    className="remove-claim-btn"
                    disabled={submitting}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={handleAddClaim}
            className="add-claim-btn"
            disabled={submitting}
          >
            + Add Claim
          </button>
        </div>

        <button
          type="submit"
          className="submit-btn"
          disabled={submitting}
        >
          {submitting ? 'Issuing...' : 'Issue Credential'}
        </button>
      </form>
    </div>
  );
};

export default CredentialForm;


