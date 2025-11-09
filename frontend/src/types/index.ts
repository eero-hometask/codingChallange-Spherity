export interface Credential {
  id: string;
  type: string;
  claims: Record<string, any>;
  issuer: string;
  issuedAt: string;
  signature: string;
  credentialData?: any;
}

export interface VerifyResult {
  valid: boolean;
  error?: string;
}


