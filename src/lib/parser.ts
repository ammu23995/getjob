/**
 * Email Parser for GetJob
 * Analyzes email content to detect job application status and extract company names.
 */

export type ApplicationStatus =
  | 'applied'
  | 'in_process'
  | 'interview'
  | 'rejected'
  | 'offer'
  | 'ghosted';

export interface ParsedEmail {
  companyName: string;
  jobTitle: string | null;
  status: ApplicationStatus;
  confidence: number; // 0-1
}

// ─── Status Detection Patterns ───────────────────────────────────────────────

const STATUS_PATTERNS: { status: ApplicationStatus; patterns: RegExp[]; weight: number }[] = [
  {
    status: 'offer',
    weight: 1.0,
    patterns: [
      /we are pleased to (offer|extend)/i,
      /congratulations.*offer/i,
      /offer letter/i,
      /we('d| would) like to offer you/i,
      /excited to offer you/i,
      /formal offer/i,
      /offer of employment/i,
      /welcome to the team/i,
      /accept this offer/i,
    ],
  },
  {
    status: 'interview',
    weight: 0.9,
    patterns: [
      /schedule.*(interview|call|meeting|chat)/i,
      /interview.*schedul/i,
      /like to invite you.*(interview|call)/i,
      /next (step|round|stage)/i,
      /phone screen/i,
      /technical (interview|screen|assessment)/i,
      /coding (challenge|assessment|test)/i,
      /on-?site interview/i,
      /virtual (interview|onsite)/i,
      /meet.*team/i,
      /hiring manager.*speak/i,
      /calendar invite/i,
      /book.*(time|slot|interview)/i,
      /hackerrank|codility|leetcode|codesignal/i,
      /take-?home (assignment|project|test)/i,
      /assessment invitation/i,
    ],
  },
  {
    status: 'rejected',
    weight: 0.85,
    patterns: [
      /we (regret|are sorry) to inform/i,
      /unfortunately.*not (moving|proceeding|selected|able)/i,
      /decided (not )?to (move|proceed|advance) (forward )?with other/i,
      /not (moving|going) forward/i,
      /will not be (moving|proceeding|advancing)/i,
      /after careful (consideration|review)/i,
      /position has been filled/i,
      /we('ve| have) decided to (pursue|move forward with) other/i,
      /not the right fit/i,
      /we (will not|won't) be (moving|proceeding)/i,
      /your application.*not (been )?selected/i,
      /unable to offer you/i,
      /wish you (the best|all the best|luck)/i,
      /encourage you to apply.*(future|again)/i,
      /keep your resume on file/i,
      /competitive.*pool/i,
      /other candidates (more )?closely (match|align)/i,
    ],
  },
  {
    status: 'in_process',
    weight: 0.7,
    patterns: [
      /under review/i,
      /currently reviewing/i,
      /reviewing your (application|resume|profile)/i,
      /application.*received/i,
      /we('ll| will) (be in touch|get back|reach out|contact you)/i,
      /your application (is|has been) (received|submitted)/i,
      /thank you for your (interest|patience)/i,
      /update on your application/i,
      /status.*application/i,
    ],
  },
  {
    status: 'applied',
    weight: 0.6,
    patterns: [
      /thank(s| you) for (applying|your application|your interest)/i,
      /application (has been |was )?(received|submitted|confirmed)/i,
      /successfully (applied|submitted)/i,
      /we('ve| have) received your (application|resume)/i,
      /confirmation.*application/i,
      /application confirmation/i,
      /applied (to|for)/i,
      /your application (to|for|at)/i,
    ],
  },
];

// ─── Job-Related Email Detection ─────────────────────────────────────────────

const JOB_EMAIL_INDICATORS: RegExp[] = [
  /application/i,
  /applied/i,
  /position/i,
  /role/i,
  /job/i,
  /career/i,
  /hiring/i,
  /recruit/i,
  /candidate/i,
  /interview/i,
  /offer/i,
  /resume/i,
  /CV/i,
  /talent/i,
  /opportunity/i,
  /no-?reply@.*\.(com|io|co)/i,
  /careers?@/i,
  /jobs?@/i,
  /hiring@/i,
  /talent@/i,
  /recruit(ing|ment)?@/i,
  /workday/i,
  /greenhouse/i,
  /lever\.co/i,
  /icims/i,
  /smartrecruiters/i,
  /ashby/i,
  /breezy/i,
  /jobvite/i,
];

// ─── Company Name Extraction ─────────────────────────────────────────────────

const COMPANY_EXTRACTION_PATTERNS: RegExp[] = [
  /(?:application|applied)\s+(?:to|for|at|with)\s+(?:the\s+)?(.+?)(?:\s+for|\s+as|\s*[-–—]|\s*\.|$)/i,
  /(?:thank you for applying)\s+(?:to|at|with)\s+(?:the\s+)?(.+?)(?:\s+for|\s*[-–—]|\s*\.|$)/i,
  /(?:your application)\s+(?:to|at|for|with)\s+(?:the\s+)?(.+?)(?:\s+has|\s+was|\s+is|\s*[-–—]|\s*\.|$)/i,
  /(?:position|role|opportunity)\s+(?:at|with)\s+(.+?)(?:\s+has|\s+is|\s*[-–—]|\s*\.|$)/i,
  /(?:from|at)\s+(.+?)(?:\s+team|\s+careers|\s+hiring|\s+talent)/i,
  /(?:interview)\s+(?:at|with)\s+(.+?)(?:\s+for|\s+on|\s*[-–—]|\s*\.|$)/i,
];

// Known email domain-to-company mappings
const DOMAIN_TO_COMPANY: Record<string, string> = {
  'google.com': 'Google',
  'amazon.com': 'Amazon',
  'apple.com': 'Apple',
  'meta.com': 'Meta',
  'facebook.com': 'Meta',
  'netflix.com': 'Netflix',
  'microsoft.com': 'Microsoft',
  'linkedin.com': 'LinkedIn',
  'stripe.com': 'Stripe',
  'shopify.com': 'Shopify',
  'uber.com': 'Uber',
  'airbnb.com': 'Airbnb',
  'twitter.com': 'X (Twitter)',
  'x.com': 'X (Twitter)',
  'salesforce.com': 'Salesforce',
  'adobe.com': 'Adobe',
  'nvidia.com': 'NVIDIA',
  'intel.com': 'Intel',
  'oracle.com': 'Oracle',
  'ibm.com': 'IBM',
  'spotify.com': 'Spotify',
  'snap.com': 'Snap',
  'pinterest.com': 'Pinterest',
  'palantir.com': 'Palantir',
  'coinbase.com': 'Coinbase',
  'robinhood.com': 'Robinhood',
  'paypal.com': 'PayPal',
  'squareup.com': 'Block (Square)',
  'plaid.com': 'Plaid',
  'figma.com': 'Figma',
  'notion.so': 'Notion',
  'slack.com': 'Slack',
  'zoom.us': 'Zoom',
  'datadog.com': 'Datadog',
  'cloudflare.com': 'Cloudflare',
  'twilio.com': 'Twilio',
  'atlassian.com': 'Atlassian',
  'tesla.com': 'Tesla',
  'doordash.com': 'DoorDash',
  'instacart.com': 'Instacart',
  'lyft.com': 'Lyft',
  'deloitte.com': 'Deloitte',
  'mckinsey.com': 'McKinsey',
  'bcg.com': 'BCG',
  'bain.com': 'Bain',
  'accenture.com': 'Accenture',
  'pwc.com': 'PwC',
  'ey.com': 'EY',
  'kpmg.com': 'KPMG',
};

// ATS (Applicant Tracking System) domains to skip for company extraction
const ATS_DOMAINS = new Set([
  'greenhouse.io',
  'lever.co',
  'icims.com',
  'smartrecruiters.com',
  'ashbyhq.com',
  'breezy.hr',
  'jobvite.com',
  'workday.com',
  'myworkdayjobs.com',
  'taleo.net',
  'successfactors.com',
  'bamboohr.com',
  'jazz.co',
  'recruitee.com',
  'applytojob.com',
  'hire.trakstar.com',
]);

// ─── Job Title Extraction ────────────────────────────────────────────────────

const JOB_TITLE_PATTERNS: RegExp[] = [
  /(?:for the|for a|for)\s+(.+?)\s+(?:position|role|opportunity)/i,
  /(?:position|role):?\s+(.+?)(?:\s+at|\s*[-–—]|\s*\.|$)/i,
  /(?:applied for)\s+(.+?)(?:\s+at|\s*[-–—]|\s*\.|$)/i,
  /(?:regarding the|re:)\s+(.+?)\s+(?:position|role|application)/i,
  /(?:Software|Senior|Junior|Lead|Staff|Principal|Associate|Manager|Director|VP|Engineer|Developer|Analyst|Designer|Scientist|Architect)\s+[\w\s]+(?:Engineer|Developer|Analyst|Designer|Scientist|Manager|Architect|Specialist)/i,
];

// ─── Main Parser Functions ───────────────────────────────────────────────────

/**
 * Check if an email is job-related
 */
export function isJobRelatedEmail(
  subject: string,
  body: string,
  fromAddress: string
): boolean {
  const combined = `${subject} ${body} ${fromAddress}`;
  let matchCount = 0;

  for (const pattern of JOB_EMAIL_INDICATORS) {
    if (pattern.test(combined)) {
      matchCount++;
      if (matchCount >= 2) return true; // Need at least 2 indicators
    }
  }

  // Check if it's from a known ATS
  const domain = extractDomain(fromAddress);
  if (domain && ATS_DOMAINS.has(domain)) return true;

  // Check if it's from a known company's jobs/careers email
  if (/careers?@|jobs?@|hiring@|talent@|recruit/i.test(fromAddress)) return true;

  return false;
}

/**
 * Detect application status from email content
 */
export function detectStatus(
  subject: string,
  body: string
): { status: ApplicationStatus; confidence: number } {
  const combined = `${subject} ${body}`;
  let bestMatch: { status: ApplicationStatus; confidence: number } = {
    status: 'applied',
    confidence: 0.3,
  };

  for (const { status, patterns, weight } of STATUS_PATTERNS) {
    for (const pattern of patterns) {
      if (pattern.test(combined)) {
        const confidence = weight;
        if (confidence > bestMatch.confidence) {
          bestMatch = { status, confidence };
        }
      }
    }
  }

  return bestMatch;
}

/**
 * Extract company name from email
 */
export function extractCompanyName(
  subject: string,
  body: string,
  fromAddress: string,
  senderName: string
): string {
  // 1. Try known domain mapping first
  const domain = extractDomain(fromAddress);
  if (domain && DOMAIN_TO_COMPANY[domain]) {
    return DOMAIN_TO_COMPANY[domain];
  }

  // 2. Try extracting from subject/body using patterns
  const combined = `${subject} ${body}`;
  for (const pattern of COMPANY_EXTRACTION_PATTERNS) {
    const match = combined.match(pattern);
    if (match && match[1]) {
      const cleaned = cleanCompanyName(match[1]);
      if (cleaned && cleaned.length > 1 && cleaned.length < 50) {
        return cleaned;
      }
    }
  }

  // 3. Try deriving from email domain (skip ATS domains)
  if (domain && !ATS_DOMAINS.has(domain)) {
    const domainParts = domain.split('.');
    if (domainParts.length >= 2) {
      const name = domainParts[domainParts.length - 2];
      if (name.length > 2) {
        return name.charAt(0).toUpperCase() + name.slice(1);
      }
    }
  }

  // 4. Use sender display name as fallback
  if (senderName && !/noreply|no-reply|donotreply/i.test(senderName)) {
    const cleaned = senderName
      .replace(/careers?|jobs?|hiring|talent|recruit(ing|ment)?|team|hr/gi, '')
      .replace(/[<>@]/g, '')
      .trim();
    if (cleaned.length > 1) {
      return cleaned;
    }
  }

  return 'Unknown Company';
}

/**
 * Extract job title from email
 */
export function extractJobTitle(subject: string, body: string): string | null {
  const combined = `${subject} ${body}`;

  for (const pattern of JOB_TITLE_PATTERNS) {
    const match = combined.match(pattern);
    if (match && match[1]) {
      const title = match[1].trim();
      if (title.length > 3 && title.length < 100) {
        return title;
      }
    }
  }

  return null;
}

/**
 * Parse a complete email and extract all job application data
 */
export function parseJobEmail(
  subject: string,
  body: string,
  fromAddress: string,
  senderName: string
): ParsedEmail | null {
  if (!isJobRelatedEmail(subject, body, fromAddress)) {
    return null;
  }

  const { status, confidence } = detectStatus(subject, body);
  const companyName = extractCompanyName(subject, body, fromAddress, senderName);
  const jobTitle = extractJobTitle(subject, body);

  return {
    companyName,
    jobTitle,
    status,
    confidence,
  };
}

// ─── Gmail API Search Query Builder ──────────────────────────────────────────

/**
 * Build a Gmail search query to find job-related emails
 */
export function buildGmailSearchQuery(): string {
  const terms = [
    '"thank you for applying"',
    '"application received"',
    '"application confirmed"',
    '"we have received your application"',
    '"your application to"',
    '"your application for"',
    '"we regret to inform"',
    '"unfortunately"',
    '"not moving forward"',
    '"decided to move forward with"',
    '"schedule an interview"',
    '"phone screen"',
    '"technical interview"',
    '"coding challenge"',
    '"offer letter"',
    '"pleased to offer"',
    '"next steps"',
    '"under review"',
    '"reviewing your application"',
  ];

  // Use OR to combine all terms
  // Also filter from known job-related senders
  const senderFilter = '(from:careers OR from:jobs OR from:hiring OR from:talent OR from:recruit OR from:noreply)';
  const termFilter = `(${terms.join(' OR ')})`;

  return `${termFilter} OR ${senderFilter}`;
}

// ─── Utility Functions ───────────────────────────────────────────────────────

function extractDomain(email: string): string | null {
  const match = email.match(/@(.+)$/);
  return match ? match[1].toLowerCase() : null;
}

function cleanCompanyName(raw: string): string {
  return raw
    .replace(/\b(Inc|LLC|Ltd|Corp|Corporation|Co|Company|Group|Holdings|Technologies|Technology|Solutions|Services|International)\b\.?/gi, '')
    .replace(/[,;:!?'"()[\]{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
