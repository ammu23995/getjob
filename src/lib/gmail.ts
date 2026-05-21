/**
 * Gmail API helpers for GetJob
 * Handles OAuth token refresh, email fetching, and bulk scanning.
 */

import { prisma } from './db';
import { parseJobEmail, buildGmailSearchQuery } from './parser';
import { classifyCompany } from './companies';

const GMAIL_API_BASE = 'https://gmail.googleapis.com/gmail/v1/users/me';
const BATCH_SIZE = 100;

interface GmailMessage {
  id: string;
  threadId: string;
}

interface GmailMessageDetail {
  id: string;
  snippet: string;
  payload: {
    headers: Array<{ name: string; value: string }>;
    body?: { data?: string };
    parts?: Array<{
      mimeType: string;
      body?: { data?: string };
      parts?: Array<{ mimeType: string; body?: { data?: string } }>;
    }>;
  };
  internalDate: string;
}

interface GmailListResponse {
  messages?: GmailMessage[];
  nextPageToken?: string;
  resultSizeEstimate?: number;
}

// ─── Token Management ────────────────────────────────────────────────────────

/**
 * Refresh the Google access token using the refresh token
 */
export async function refreshAccessToken(userId: string): Promise<string | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { accounts: true },
  });

  if (!user) return null;

  const googleAccount = user.accounts.find((a) => a.provider === 'google');
  if (!googleAccount?.refresh_token) return null;

  // Check if token is still valid
  if (googleAccount.expires_at && googleAccount.expires_at * 1000 > Date.now() + 60000) {
    return googleAccount.access_token;
  }

  // Refresh the token
  try {
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        grant_type: 'refresh_token',
        refresh_token: googleAccount.refresh_token,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Token refresh failed:', data);
      return null;
    }

    // Update stored tokens
    await prisma.account.update({
      where: { id: googleAccount.id },
      data: {
        access_token: data.access_token,
        expires_at: Math.floor(Date.now() / 1000) + data.expires_in,
        ...(data.refresh_token && { refresh_token: data.refresh_token }),
      },
    });

    return data.access_token;
  } catch (error) {
    console.error('Error refreshing token:', error);
    return null;
  }
}

// ─── Gmail API Calls ─────────────────────────────────────────────────────────

/**
 * List message IDs matching the job search query
 */
async function listMessages(
  accessToken: string,
  query: string,
  pageToken?: string,
  maxResults: number = BATCH_SIZE
): Promise<GmailListResponse> {
  const params = new URLSearchParams({
    q: query,
    maxResults: maxResults.toString(),
  });
  if (pageToken) params.set('pageToken', pageToken);

  const response = await fetch(`${GMAIL_API_BASE}/messages?${params}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!response.ok) {
    throw new Error(`Gmail API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * Get full message details
 */
async function getMessage(
  accessToken: string,
  messageId: string
): Promise<GmailMessageDetail> {
  const response = await fetch(
    `${GMAIL_API_BASE}/messages/${messageId}?format=full`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!response.ok) {
    throw new Error(`Gmail API error: ${response.status}`);
  }

  return response.json();
}

/**
 * Extract header value from Gmail message
 */
function getHeader(message: GmailMessageDetail, name: string): string {
  const header = message.payload.headers.find(
    (h) => h.name.toLowerCase() === name.toLowerCase()
  );
  return header?.value || '';
}

/**
 * Decode base64url encoded body
 */
function decodeBody(encoded: string): string {
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    return Buffer.from(base64, 'base64').toString('utf-8');
  } catch {
    return '';
  }
}

/**
 * Extract plain text body from Gmail message
 */
function extractBody(message: GmailMessageDetail): string {
  // Try direct body
  if (message.payload.body?.data) {
    return decodeBody(message.payload.body.data);
  }

  // Try parts
  if (message.payload.parts) {
    for (const part of message.payload.parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        return decodeBody(part.body.data);
      }
      // Check nested parts (multipart/alternative)
      if (part.parts) {
        for (const subPart of part.parts) {
          if (subPart.mimeType === 'text/plain' && subPart.body?.data) {
            return decodeBody(subPart.body.data);
          }
        }
      }
    }
    // Fallback to HTML if no plain text
    for (const part of message.payload.parts) {
      if (part.mimeType === 'text/html' && part.body?.data) {
        const html = decodeBody(part.body.data);
        // Strip HTML tags for basic text extraction
        return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      }
    }
  }

  return message.snippet || '';
}

/**
 * Extract sender name from the "From" header
 */
function extractSenderName(from: string): string {
  const match = from.match(/^"?([^"<]+)"?\s*</);
  return match ? match[1].trim() : from.split('@')[0];
}

/**
 * Extract sender email from the "From" header
 */
function extractSenderEmail(from: string): string {
  const match = from.match(/<(.+)>/);
  return match ? match[1].toLowerCase() : from.toLowerCase();
}

// ─── Bulk Scan ───────────────────────────────────────────────────────────────

export interface ScanProgress {
  phase: 'fetching' | 'processing' | 'complete';
  totalMessages: number;
  processedMessages: number;
  newApplicationsFound: number;
}

/**
 * Perform a bulk scan of Gmail for job-related emails
 */
export async function bulkScanGmail(
  userId: string,
  onProgress?: (progress: ScanProgress) => void
): Promise<{
  emailsProcessed: number;
  newApplicationsFound: number;
}> {
  const accessToken = await refreshAccessToken(userId);
  if (!accessToken) {
    throw new Error('Unable to refresh access token');
  }

  const query = buildGmailSearchQuery();
  let allMessageIds: string[] = [];
  let pageToken: string | undefined;

  // Phase 1: Fetch all message IDs
  do {
    const response = await listMessages(accessToken, query, pageToken);
    if (response.messages) {
      allMessageIds = allMessageIds.concat(response.messages.map((m) => m.id));
    }
    pageToken = response.nextPageToken;

    onProgress?.({
      phase: 'fetching',
      totalMessages: response.resultSizeEstimate || allMessageIds.length,
      processedMessages: 0,
      newApplicationsFound: 0,
    });
  } while (pageToken);

  // Get existing email IDs to skip duplicates
  const existingEmailIds = new Set(
    (
      await prisma.emailLog.findMany({
        where: {
          application: { userId },
        },
        select: { gmailMessageId: true },
      })
    ).map((e) => e.gmailMessageId)
  );

  // Filter out already-processed emails
  const newMessageIds = allMessageIds.filter((id) => !existingEmailIds.has(id));

  let processedCount = 0;
  let newAppsFound = 0;

  // Phase 2: Process emails in batches
  for (let i = 0; i < newMessageIds.length; i += BATCH_SIZE) {
    const batch = newMessageIds.slice(i, i + BATCH_SIZE);

    // Fetch messages in parallel (within batch)
    const messagePromises = batch.map((id) => getMessage(accessToken, id));
    const messages = await Promise.allSettled(messagePromises);

    for (const result of messages) {
      if (result.status === 'rejected') {
        processedCount++;
        continue;
      }

      const message = result.value;
      const from = getHeader(message, 'From');
      const subject = getHeader(message, 'Subject');
      const body = extractBody(message);
      const fromEmail = extractSenderEmail(from);
      const senderName = extractSenderName(from);
      const receivedAt = new Date(parseInt(message.internalDate));

      const parsed = parseJobEmail(subject, body, fromEmail, senderName);

      if (parsed) {
        const { industry } = classifyCompany(parsed.companyName);

        // Find or create application for this company + user
        let application = await prisma.application.findFirst({
          where: {
            userId,
            companyName: { equals: parsed.companyName, mode: 'insensitive' },
            jobTitle: parsed.jobTitle || undefined,
          },
        });

        if (!application) {
          application = await prisma.application.create({
            data: {
              userId,
              companyName: parsed.companyName,
              jobTitle: parsed.jobTitle,
              status: parsed.status,
              industry,
              appliedAt: receivedAt,
              statusUpdatedAt: receivedAt,
            },
          });
          newAppsFound++;
        } else {
          // Update status if the new email is more recent and has higher priority
          const statusPriority: Record<string, number> = {
            applied: 1,
            in_process: 2,
            interview: 3,
            offer: 4,
            rejected: 5,
          };
          
          if (
            !application.manualOverride &&
            receivedAt > application.statusUpdatedAt &&
            (statusPriority[parsed.status] || 0) > (statusPriority[application.status] || 0)
          ) {
            await prisma.application.update({
              where: { id: application.id },
              data: {
                status: parsed.status,
                statusUpdatedAt: receivedAt,
                ...(parsed.jobTitle && !application.jobTitle && { jobTitle: parsed.jobTitle }),
              },
            });
          }
        }

        // Create email log (skip if already exists)
        try {
          await prisma.emailLog.create({
            data: {
              applicationId: application.id,
              gmailMessageId: message.id,
              fromAddress: fromEmail,
              subject,
              snippet: message.snippet,
              detectedStatus: parsed.status,
              receivedAt,
            },
          });
        } catch {
          // Duplicate gmailMessageId, skip
        }
      }

      processedCount++;
      onProgress?.({
        phase: 'processing',
        totalMessages: newMessageIds.length,
        processedMessages: processedCount,
        newApplicationsFound: newAppsFound,
      });
    }
  }

  // Update user's lastSyncAt
  await prisma.user.update({
    where: { id: userId },
    data: { lastSyncAt: new Date() },
  });

  return {
    emailsProcessed: processedCount,
    newApplicationsFound: newAppsFound,
  };
}

/**
 * Incremental sync — only fetch emails since last sync
 */
export async function incrementalSync(userId: string): Promise<{
  emailsProcessed: number;
  newApplicationsFound: number;
}> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');

  const accessToken = await refreshAccessToken(userId);
  if (!accessToken) throw new Error('Unable to refresh access token');

  let query = buildGmailSearchQuery();

  // Add date filter if we have a last sync time
  if (user.lastSyncAt) {
    const afterDate = Math.floor(user.lastSyncAt.getTime() / 1000);
    query += ` after:${afterDate}`;
  }

  // Reuse bulk scan logic but with filtered query
  let allMessageIds: string[] = [];
  let pageToken: string | undefined;

  do {
    const response = await listMessages(accessToken, query, pageToken);
    if (response.messages) {
      allMessageIds = allMessageIds.concat(response.messages.map((m) => m.id));
    }
    pageToken = response.nextPageToken;
  } while (pageToken);

  // Get existing email IDs
  const existingEmailIds = new Set(
    (
      await prisma.emailLog.findMany({
        where: { application: { userId } },
        select: { gmailMessageId: true },
      })
    ).map((e) => e.gmailMessageId)
  );

  const newMessageIds = allMessageIds.filter((id) => !existingEmailIds.has(id));

  let processedCount = 0;
  let newAppsFound = 0;

  for (const messageId of newMessageIds) {
    try {
      const message = await getMessage(accessToken, messageId);
      const from = getHeader(message, 'From');
      const subject = getHeader(message, 'Subject');
      const body = extractBody(message);
      const fromEmail = extractSenderEmail(from);
      const senderName = extractSenderName(from);
      const receivedAt = new Date(parseInt(message.internalDate));

      const parsed = parseJobEmail(subject, body, fromEmail, senderName);

      if (parsed) {
        const { industry } = classifyCompany(parsed.companyName);

        let application = await prisma.application.findFirst({
          where: {
            userId,
            companyName: { equals: parsed.companyName, mode: 'insensitive' },
          },
        });

        if (!application) {
          application = await prisma.application.create({
            data: {
              userId,
              companyName: parsed.companyName,
              jobTitle: parsed.jobTitle,
              status: parsed.status,
              industry,
              appliedAt: receivedAt,
              statusUpdatedAt: receivedAt,
            },
          });
          newAppsFound++;
        } else if (!application.manualOverride && receivedAt > application.statusUpdatedAt) {
          const statusPriority: Record<string, number> = {
            applied: 1,
            in_process: 2,
            interview: 3,
            offer: 4,
            rejected: 5,
          };

          if ((statusPriority[parsed.status] || 0) > (statusPriority[application.status] || 0)) {
            await prisma.application.update({
              where: { id: application.id },
              data: {
                status: parsed.status,
                statusUpdatedAt: receivedAt,
              },
            });
          }
        }

        try {
          await prisma.emailLog.create({
            data: {
              applicationId: application.id,
              gmailMessageId: message.id,
              fromAddress: fromEmail,
              subject,
              snippet: message.snippet,
              detectedStatus: parsed.status,
              receivedAt,
            },
          });
        } catch {
          // Duplicate
        }
      }

      processedCount++;
    } catch (error) {
      console.error(`Error processing message ${messageId}:`, error);
      processedCount++;
    }
  }

  await prisma.user.update({
    where: { id: userId },
    data: { lastSyncAt: new Date() },
  });

  return { emailsProcessed: processedCount, newApplicationsFound: newAppsFound };
}

/**
 * Scan a single page of Gmail messages.
 * Returns the page's results and the nextPageToken.
 */
export async function scanGmailPage(
  userId: string,
  pageToken?: string
): Promise<{
  emailsProcessed: number;
  newApplicationsFound: number;
  nextPageToken?: string;
  totalMessagesEstimate: number;
}> {
  const accessToken = await refreshAccessToken(userId);
  if (!accessToken) {
    throw new Error('Unable to refresh access token');
  }

  const query = buildGmailSearchQuery();
  const response = await listMessages(accessToken, query, pageToken, BATCH_SIZE);
  
  if (!response.messages || response.messages.length === 0) {
    return {
      emailsProcessed: 0,
      newApplicationsFound: 0,
      nextPageToken: undefined,
      totalMessagesEstimate: response.resultSizeEstimate || 0,
    };
  }

  const messageIds = response.messages.map((m) => m.id);

  // Get existing email IDs to avoid duplicate processing
  const existingEmailIds = new Set(
    (
      await prisma.emailLog.findMany({
        where: {
          application: { userId },
          gmailMessageId: { in: messageIds },
        },
        select: { gmailMessageId: true },
      })
    ).map((e) => e.gmailMessageId)
  );

  const newMessageIds = messageIds.filter((id) => !existingEmailIds.has(id));

  // Fetch messages in parallel for this batch
  const messagePromises = newMessageIds.map((id) => getMessage(accessToken, id));
  const messages = await Promise.allSettled(messagePromises);

  let processedCount = 0;
  let newAppsFound = 0;

  for (const result of messages) {
    if (result.status === 'rejected') {
      processedCount++;
      continue;
    }

    const message = result.value;
    const from = getHeader(message, 'From');
    const subject = getHeader(message, 'Subject');
    const body = extractBody(message);
    const fromEmail = extractSenderEmail(from);
    const senderName = extractSenderName(from);
    const receivedAt = new Date(parseInt(message.internalDate));

    const parsed = parseJobEmail(subject, body, fromEmail, senderName);

    if (parsed) {
      const { industry } = classifyCompany(parsed.companyName);

      // Find or create application
      let application = await prisma.application.findFirst({
        where: {
          userId,
          companyName: { equals: parsed.companyName, mode: 'insensitive' },
          jobTitle: parsed.jobTitle || undefined,
        },
      });

      if (!application) {
        application = await prisma.application.create({
          data: {
            userId,
            companyName: parsed.companyName,
            jobTitle: parsed.jobTitle,
            status: parsed.status,
            industry,
            appliedAt: receivedAt,
            statusUpdatedAt: receivedAt,
          },
        });
        newAppsFound++;
      } else {
        const statusPriority: Record<string, number> = {
          applied: 1,
          in_process: 2,
          interview: 3,
          offer: 4,
          rejected: 5,
        };

        if (
          !application.manualOverride &&
          receivedAt > application.statusUpdatedAt &&
          (statusPriority[parsed.status] || 0) > (statusPriority[application.status] || 0)
        ) {
          await prisma.application.update({
            where: { id: application.id },
            data: {
              status: parsed.status,
              statusUpdatedAt: receivedAt,
              ...(parsed.jobTitle && !application.jobTitle && { jobTitle: parsed.jobTitle }),
            },
          });
        }
      }

      try {
        await prisma.emailLog.create({
          data: {
            applicationId: application.id,
            gmailMessageId: message.id,
            fromAddress: fromEmail,
            subject,
            snippet: message.snippet,
            detectedStatus: parsed.status,
            receivedAt,
          },
        });
      } catch {
        // Skip duplicate
      }
    }
    processedCount++;
  }

  // If this is the last page, update lastSyncAt
  if (!response.nextPageToken) {
    await prisma.user.update({
      where: { id: userId },
      data: { lastSyncAt: new Date() },
    });
  }

  return {
    emailsProcessed: processedCount,
    newApplicationsFound: newAppsFound,
    nextPageToken: response.nextPageToken,
    totalMessagesEstimate: response.resultSizeEstimate || messageIds.length,
  };
}
