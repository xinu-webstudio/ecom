declare module 'nodemailer' {
  export interface TransportOptions {
    host?: string;
    port?: number;
    secure?: boolean;
    auth?: {
      user: string;
      pass: string;
    };
    service?: string;
  }

  export interface MailOptions {
    from?: string;
    to?: string | string[];
    cc?: string | string[];
    bcc?: string | string[];
    subject?: string;
    text?: string;
    html?: string;
    attachments?: any[];
  }

  export interface Transporter {
    sendMail(mailOptions: MailOptions): Promise<any>;
    verify(): Promise<boolean>;
  }

  export function createTransport(options: TransportOptions): Transporter;

  export default {
    createTransport
  };
}
