import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import * as jwt from 'jsonwebtoken';
import * as crypto from 'crypto';
import { CreateCredentialDto } from './dto/create-credential.dto';
import { VerifyCredentialDto } from './dto/verify-credential.dto';
import { Credential } from './entities/credential.entity';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';

@Injectable()
export class CredentialsService {
  private readonly storagePath = join(process.cwd(), 'data', 'credentials.json');
  private credentials: Map<string, Credential> = new Map();
  private readonly secretKey: string;

  constructor() {
    this.ensureDataDirectory();
    this.loadCredentials();
    this.secretKey = process.env.JWT_SECRET || this.generateSecretKey();
  }

  private ensureDataDirectory(): void {
    const dataDir = dirname(this.storagePath);
    if (!existsSync(dataDir)) {
      mkdirSync(dataDir, { recursive: true });
    }
  }

  private generateSecretKey(): string {
    return crypto.randomBytes(64).toString('hex');
  }

  private loadCredentials(): void {
    try {
      if (existsSync(this.storagePath)) {
        const data = readFileSync(this.storagePath, 'utf-8');
        const parsed = JSON.parse(data);
        this.credentials = new Map(Object.entries(parsed));
      }
    } catch (error) {
      console.error('Error loading credentials:', error);
    }
  }

  private saveCredentials(): void {
    try {
      const data = Object.fromEntries(this.credentials);
      writeFileSync(this.storagePath, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Error saving credentials:', error);
    }
  }

  async issue(createCredentialDto: CreateCredentialDto): Promise<Credential> {
    try {
      const id = uuidv4();
      const issuedAt = new Date();
      const issuer = 'self';

      const payload = {
        id,
        type: createCredentialDto.type,
        claims: createCredentialDto.claims,
        issuer,
        issuedAt: issuedAt.toISOString(),
      };

      const signature = jwt.sign(payload, this.secretKey, {
        algorithm: 'HS256',
        expiresIn: '10y',
      });

      const credential: Credential = {
        id,
        type: createCredentialDto.type,
        claims: createCredentialDto.claims,
        issuer,
        issuedAt,
        signature,
        credentialData: {
          ...payload,
          signature,
        },
      };

      this.credentials.set(id, credential);
      this.saveCredentials();

      return credential;
    } catch (error: any) {
      throw new BadRequestException(`Failed to issue credential: ${error?.message || 'Unknown error'}`);
    }
  }

  async findAll(): Promise<Credential[]> {
    return Array.from(this.credentials.values());
  }

  async findOne(id: string): Promise<Credential> {
    const credential = this.credentials.get(id);
    if (!credential) {
      throw new NotFoundException(`Credential with ID ${id} not found`);
    }
    return credential;
  }

  async verify(verifyCredentialDto: VerifyCredentialDto): Promise<{ valid: boolean; error?: string }> {
    try {
      const credential = verifyCredentialDto.credential;

      if (!credential || !credential.signature) {
        return { valid: false, error: 'Invalid credential format: missing signature' };
      }

      if (!credential.id || !credential.type || !credential.claims) {
        return { valid: false, error: 'Invalid credential format: missing required fields' };
      }

      const payload = {
        id: credential.id,
        type: credential.type,
        claims: credential.claims,
        issuer: credential.issuer,
        issuedAt: credential.issuedAt,
      };

      try {
        jwt.verify(credential.signature, this.secretKey, {
          algorithms: ['HS256'],
        });

        const storedCredential = this.credentials.get(credential.id);
        if (storedCredential && storedCredential.signature === credential.signature) {
          return { valid: true };
        }

        const expectedSignature = jwt.sign(payload, this.secretKey, {
          algorithm: 'HS256',
        });

        if (credential.signature === expectedSignature) {
          return { valid: true };
        }

        return { valid: false, error: 'Credential signature does not match' };
      } catch (jwtError: any) {
        return { valid: false, error: `Signature verification failed: ${jwtError?.message || 'Unknown error'}` };
      }
    } catch (error: any) {
      return { valid: false, error: `Verification error: ${error?.message || 'Unknown error'}` };
    }
  }

  async remove(id: string): Promise<void> {
    const credential = this.credentials.get(id);
    if (!credential) {
      throw new NotFoundException(`Credential with ID ${id} not found`);
    }
    this.credentials.delete(id);
    this.saveCredentials();
  }
}

