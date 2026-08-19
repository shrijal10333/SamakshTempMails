import { CustomDomainProvider } from './CustomDomainProvider.js';
import { IEmailProvider } from './EmailProvider.js';
import { MailTmProvider } from './MailTmProvider.js';

let activeProvider: IEmailProvider | null = null;

export function getEmailProvider(): IEmailProvider {
  if (!activeProvider) {
    const customUrl = process.env.TEMPMAIL_API_URL;
    activeProvider = new CustomDomainProvider(customUrl);
  }
  return activeProvider;
}

export * from './CustomDomainProvider.js';
export * from './EmailProvider.js';
export * from './MailTmProvider.js';
