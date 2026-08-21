import { EmailDetail, EmailSummary } from '../../src/types.js';

export interface CreatedMailboxResult {
  id: string;
  address: string;
  token: string;
  domain: string;
  username: string;
  createdAt: number;
  expiresAt: number | null;
}

export interface ProviderHealthResult {
  name: string;
  online: boolean;
  latencyMs: number;
  domains: string[];
  details?: string;
}

export interface IEmailProvider {
  readonly name: string;
  getDomains(): Promise<string[]>;
  createMailbox(domain?: string, customUsername?: string, ownerId?: string): Promise<CreatedMailboxResult>;
  getMessages(token: string, mailboxId: string): Promise<EmailSummary[]>;
  getMessage(token: string, messageId: string): Promise<EmailDetail>;
  deleteMessage(token: string, messageId: string): Promise<boolean>;
  getProviderHealth(): Promise<ProviderHealthResult>;
}

