export class Credential {
  id: string;
  type: string;
  claims: Record<string, any>;
  issuer: string;
  issuedAt: Date;
  signature: string;
  credentialData: any;
}


