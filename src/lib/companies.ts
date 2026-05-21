// ---------------------------------------------------------------------------
// Company-to-Industry Classification Database
// ---------------------------------------------------------------------------

/**
 * Supported industry categories.
 */
export type Industry =
  | 'faang'
  | 'fintech'
  | 'ecommerce'
  | 'saas'
  | 'startup'
  | 'consulting'
  | 'healthcare'
  | 'other';

/**
 * Human-readable labels for each industry.
 */
export const INDUSTRY_LABELS: Record<Industry, string> = {
  faang: 'FAANG / Big Tech',
  fintech: 'Fintech',
  ecommerce: 'E-commerce',
  saas: 'SaaS / Cloud',
  startup: 'Startups',
  consulting: 'Consulting',
  healthcare: 'Healthcare',
  other: 'Other',
};

/**
 * Chart colours for each industry (designed for both dark & light themes).
 */
export const INDUSTRY_COLORS: Record<Industry, string> = {
  faang: '#4285f4',
  fintech: '#00d4aa',
  ecommerce: '#ff6d00',
  saas: '#7c4dff',
  startup: '#ff4081',
  consulting: '#ffab00',
  healthcare: '#00bfa5',
  other: '#78909c',
};

// ---------------------------------------------------------------------------
// Company entry shape
// ---------------------------------------------------------------------------

export interface CompanyEntry {
  industry: Industry;
  careersUrl?: string;
  domain?: string;
}

// ---------------------------------------------------------------------------
// COMPANY_DATABASE — 200+ real companies
// Keys are normalised to lowercase. Values include the industry, an optional
// careers page URL, and an optional primary domain.
// ---------------------------------------------------------------------------

export const COMPANY_DATABASE: Record<string, CompanyEntry> = {
  // -----------------------------------------------------------------------
  // FAANG / Big Tech  (35+)
  // -----------------------------------------------------------------------
  google: {
    industry: 'faang',
    careersUrl: 'https://careers.google.com',
    domain: 'google.com',
  },
  alphabet: {
    industry: 'faang',
    careersUrl: 'https://careers.google.com',
    domain: 'abc.xyz',
  },
  amazon: {
    industry: 'faang',
    careersUrl: 'https://www.amazon.jobs',
    domain: 'amazon.com',
  },
  apple: {
    industry: 'faang',
    careersUrl: 'https://jobs.apple.com',
    domain: 'apple.com',
  },
  meta: {
    industry: 'faang',
    careersUrl: 'https://www.metacareers.com',
    domain: 'meta.com',
  },
  facebook: {
    industry: 'faang',
    careersUrl: 'https://www.metacareers.com',
    domain: 'facebook.com',
  },
  netflix: {
    industry: 'faang',
    careersUrl: 'https://jobs.netflix.com',
    domain: 'netflix.com',
  },
  microsoft: {
    industry: 'faang',
    careersUrl: 'https://careers.microsoft.com',
    domain: 'microsoft.com',
  },
  nvidia: {
    industry: 'faang',
    careersUrl: 'https://www.nvidia.com/en-us/about-nvidia/careers',
    domain: 'nvidia.com',
  },
  intel: {
    industry: 'faang',
    careersUrl: 'https://jobs.intel.com',
    domain: 'intel.com',
  },
  amd: {
    industry: 'faang',
    careersUrl: 'https://www.amd.com/en/corporate/careers',
    domain: 'amd.com',
  },
  ibm: {
    industry: 'faang',
    careersUrl: 'https://www.ibm.com/careers',
    domain: 'ibm.com',
  },
  oracle: {
    industry: 'faang',
    careersUrl: 'https://www.oracle.com/careers',
    domain: 'oracle.com',
  },
  cisco: {
    industry: 'faang',
    careersUrl: 'https://jobs.cisco.com',
    domain: 'cisco.com',
  },
  dell: {
    industry: 'faang',
    careersUrl: 'https://jobs.dell.com',
    domain: 'dell.com',
  },
  hp: {
    industry: 'faang',
    careersUrl: 'https://jobs.hp.com',
    domain: 'hp.com',
  },
  'hewlett packard': {
    industry: 'faang',
    careersUrl: 'https://jobs.hp.com',
    domain: 'hp.com',
  },
  hpe: {
    industry: 'faang',
    careersUrl: 'https://careers.hpe.com',
    domain: 'hpe.com',
  },
  qualcomm: {
    industry: 'faang',
    careersUrl: 'https://www.qualcomm.com/company/careers',
    domain: 'qualcomm.com',
  },
  uber: {
    industry: 'faang',
    careersUrl: 'https://www.uber.com/us/en/careers',
    domain: 'uber.com',
  },
  lyft: {
    industry: 'faang',
    careersUrl: 'https://www.lyft.com/careers',
    domain: 'lyft.com',
  },
  airbnb: {
    industry: 'faang',
    careersUrl: 'https://careers.airbnb.com',
    domain: 'airbnb.com',
  },
  twitter: {
    industry: 'faang',
    careersUrl: 'https://careers.twitter.com',
    domain: 'twitter.com',
  },
  x: {
    industry: 'faang',
    careersUrl: 'https://twitter.com/careers',
    domain: 'x.com',
  },
  snap: {
    industry: 'faang',
    careersUrl: 'https://careers.snap.com',
    domain: 'snap.com',
  },
  snapchat: {
    industry: 'faang',
    careersUrl: 'https://careers.snap.com',
    domain: 'snap.com',
  },
  pinterest: {
    industry: 'faang',
    careersUrl: 'https://www.pinterestcareers.com',
    domain: 'pinterest.com',
  },
  linkedin: {
    industry: 'faang',
    careersUrl: 'https://careers.linkedin.com',
    domain: 'linkedin.com',
  },
  spotify: {
    industry: 'faang',
    careersUrl: 'https://www.lifeatspotify.com',
    domain: 'spotify.com',
  },
  tesla: {
    industry: 'faang',
    careersUrl: 'https://www.tesla.com/careers',
    domain: 'tesla.com',
  },
  palantir: {
    industry: 'faang',
    careersUrl: 'https://www.palantir.com/careers',
    domain: 'palantir.com',
  },
  databricks: {
    industry: 'faang',
    careersUrl: 'https://www.databricks.com/company/careers',
    domain: 'databricks.com',
  },
  snowflake: {
    industry: 'faang',
    careersUrl: 'https://careers.snowflake.com',
    domain: 'snowflake.com',
  },
  samsung: {
    industry: 'faang',
    careersUrl: 'https://www.samsung.com/us/careers',
    domain: 'samsung.com',
  },
  sony: {
    industry: 'faang',
    careersUrl: 'https://www.sony.com/en/careers',
    domain: 'sony.com',
  },
  adobe: {
    industry: 'faang',
    careersUrl: 'https://www.adobe.com/careers.html',
    domain: 'adobe.com',
  },
  salesforce: {
    industry: 'saas',
    careersUrl: 'https://www.salesforce.com/company/careers',
    domain: 'salesforce.com',
  },
  tiktok: {
    industry: 'faang',
    careersUrl: 'https://careers.tiktok.com',
    domain: 'tiktok.com',
  },
  bytedance: {
    industry: 'faang',
    careersUrl: 'https://jobs.bytedance.com',
    domain: 'bytedance.com',
  },
  reddit: {
    industry: 'faang',
    careersUrl: 'https://www.redditinc.com/careers',
    domain: 'reddit.com',
  },
  discord: {
    industry: 'faang',
    careersUrl: 'https://discord.com/careers',
    domain: 'discord.com',
  },
  openai: {
    industry: 'faang',
    careersUrl: 'https://openai.com/careers',
    domain: 'openai.com',
  },
  anthropic: {
    industry: 'faang',
    careersUrl: 'https://www.anthropic.com/careers',
    domain: 'anthropic.com',
  },

  // -----------------------------------------------------------------------
  // Fintech  (30+)
  // -----------------------------------------------------------------------
  stripe: {
    industry: 'fintech',
    careersUrl: 'https://stripe.com/jobs',
    domain: 'stripe.com',
  },
  paypal: {
    industry: 'fintech',
    careersUrl: 'https://careers.pypl.com',
    domain: 'paypal.com',
  },
  square: {
    industry: 'fintech',
    careersUrl: 'https://careers.squareup.com',
    domain: 'squareup.com',
  },
  block: {
    industry: 'fintech',
    careersUrl: 'https://block.xyz/careers',
    domain: 'block.xyz',
  },
  plaid: {
    industry: 'fintech',
    careersUrl: 'https://plaid.com/careers',
    domain: 'plaid.com',
  },
  robinhood: {
    industry: 'fintech',
    careersUrl: 'https://robinhood.com/us/en/careers',
    domain: 'robinhood.com',
  },
  coinbase: {
    industry: 'fintech',
    careersUrl: 'https://www.coinbase.com/careers',
    domain: 'coinbase.com',
  },
  affirm: {
    industry: 'fintech',
    careersUrl: 'https://www.affirm.com/careers',
    domain: 'affirm.com',
  },
  klarna: {
    industry: 'fintech',
    careersUrl: 'https://www.klarna.com/careers',
    domain: 'klarna.com',
  },
  revolut: {
    industry: 'fintech',
    careersUrl: 'https://www.revolut.com/careers',
    domain: 'revolut.com',
  },
  chime: {
    industry: 'fintech',
    careersUrl: 'https://www.chime.com/careers',
    domain: 'chime.com',
  },
  sofi: {
    industry: 'fintech',
    careersUrl: 'https://www.sofi.com/careers',
    domain: 'sofi.com',
  },
  brex: {
    industry: 'fintech',
    careersUrl: 'https://www.brex.com/careers',
    domain: 'brex.com',
  },
  wise: {
    industry: 'fintech',
    careersUrl: 'https://www.wise.jobs',
    domain: 'wise.com',
  },
  transferwise: {
    industry: 'fintech',
    careersUrl: 'https://www.wise.jobs',
    domain: 'wise.com',
  },
  adyen: {
    industry: 'fintech',
    careersUrl: 'https://careers.adyen.com',
    domain: 'adyen.com',
  },
  jpmorgan: {
    industry: 'fintech',
    careersUrl: 'https://careers.jpmorgan.com',
    domain: 'jpmorgan.com',
  },
  'jp morgan': {
    industry: 'fintech',
    careersUrl: 'https://careers.jpmorgan.com',
    domain: 'jpmorgan.com',
  },
  'j.p. morgan': {
    industry: 'fintech',
    careersUrl: 'https://careers.jpmorgan.com',
    domain: 'jpmorgan.com',
  },
  'goldman sachs': {
    industry: 'fintech',
    careersUrl: 'https://www.goldmansachs.com/careers',
    domain: 'goldmansachs.com',
  },
  goldman: {
    industry: 'fintech',
    careersUrl: 'https://www.goldmansachs.com/careers',
    domain: 'goldmansachs.com',
  },
  'morgan stanley': {
    industry: 'fintech',
    careersUrl: 'https://www.morganstanley.com/careers',
    domain: 'morganstanley.com',
  },
  citadel: {
    industry: 'fintech',
    careersUrl: 'https://www.citadel.com/careers',
    domain: 'citadel.com',
  },
  'two sigma': {
    industry: 'fintech',
    careersUrl: 'https://www.twosigma.com/careers',
    domain: 'twosigma.com',
  },
  'jane street': {
    industry: 'fintech',
    careersUrl: 'https://www.janestreet.com/join-jane-street',
    domain: 'janestreet.com',
  },
  'de shaw': {
    industry: 'fintech',
    careersUrl: 'https://www.deshaw.com/careers',
    domain: 'deshaw.com',
  },
  'd.e. shaw': {
    industry: 'fintech',
    careersUrl: 'https://www.deshaw.com/careers',
    domain: 'deshaw.com',
  },
  visa: {
    industry: 'fintech',
    careersUrl: 'https://usa.visa.com/careers.html',
    domain: 'visa.com',
  },
  mastercard: {
    industry: 'fintech',
    careersUrl: 'https://careers.mastercard.com',
    domain: 'mastercard.com',
  },
  'american express': {
    industry: 'fintech',
    careersUrl: 'https://www.americanexpress.com/en-us/careers',
    domain: 'americanexpress.com',
  },
  amex: {
    industry: 'fintech',
    careersUrl: 'https://www.americanexpress.com/en-us/careers',
    domain: 'americanexpress.com',
  },
  'capital one': {
    industry: 'fintech',
    careersUrl: 'https://www.capitalonecareers.com',
    domain: 'capitalone.com',
  },
  nubank: {
    industry: 'fintech',
    careersUrl: 'https://international.nubank.com.br/careers',
    domain: 'nubank.com.br',
  },
  marqeta: {
    industry: 'fintech',
    careersUrl: 'https://www.marqeta.com/company/careers',
    domain: 'marqeta.com',
  },
  ramp: {
    industry: 'fintech',
    careersUrl: 'https://ramp.com/careers',
    domain: 'ramp.com',
  },
  mercury: {
    industry: 'fintech',
    careersUrl: 'https://mercury.com/jobs',
    domain: 'mercury.com',
  },
  'point72': {
    industry: 'fintech',
    careersUrl: 'https://point72.com/careers',
    domain: 'point72.com',
  },
  bloomberg: {
    industry: 'fintech',
    careersUrl: 'https://www.bloomberg.com/careers',
    domain: 'bloomberg.com',
  },

  // -----------------------------------------------------------------------
  // E-commerce  (25+)
  // -----------------------------------------------------------------------
  shopify: {
    industry: 'ecommerce',
    careersUrl: 'https://www.shopify.com/careers',
    domain: 'shopify.com',
  },
  ebay: {
    industry: 'ecommerce',
    careersUrl: 'https://careers.ebayinc.com',
    domain: 'ebay.com',
  },
  etsy: {
    industry: 'ecommerce',
    careersUrl: 'https://careers.etsy.com',
    domain: 'etsy.com',
  },
  walmart: {
    industry: 'ecommerce',
    careersUrl: 'https://careers.walmart.com',
    domain: 'walmart.com',
  },
  target: {
    industry: 'ecommerce',
    careersUrl: 'https://corporate.target.com/careers',
    domain: 'target.com',
  },
  wayfair: {
    industry: 'ecommerce',
    careersUrl: 'https://www.aboutwayfair.com/careers',
    domain: 'wayfair.com',
  },
  chewy: {
    industry: 'ecommerce',
    careersUrl: 'https://careers.chewy.com',
    domain: 'chewy.com',
  },
  instacart: {
    industry: 'ecommerce',
    careersUrl: 'https://instacart.careers',
    domain: 'instacart.com',
  },
  doordash: {
    industry: 'ecommerce',
    careersUrl: 'https://careers.doordash.com',
    domain: 'doordash.com',
  },
  grubhub: {
    industry: 'ecommerce',
    careersUrl: 'https://careers.grubhub.com',
    domain: 'grubhub.com',
  },
  wish: {
    industry: 'ecommerce',
    careersUrl: 'https://careers.wish.com',
    domain: 'wish.com',
  },
  mercadolibre: {
    industry: 'ecommerce',
    careersUrl: 'https://careers-meli.mercadolibre.com',
    domain: 'mercadolibre.com',
  },
  zalando: {
    industry: 'ecommerce',
    careersUrl: 'https://jobs.zalando.com',
    domain: 'zalando.com',
  },
  flipkart: {
    industry: 'ecommerce',
    careersUrl: 'https://www.flipkartcareers.com',
    domain: 'flipkart.com',
  },
  rakuten: {
    industry: 'ecommerce',
    careersUrl: 'https://global.rakuten.com/corp/careers',
    domain: 'rakuten.com',
  },
  coupang: {
    industry: 'ecommerce',
    careersUrl: 'https://www.coupang.jobs',
    domain: 'coupang.com',
  },
  postmates: {
    industry: 'ecommerce',
    careersUrl: 'https://www.uber.com/us/en/careers',
    domain: 'postmates.com',
  },
  gopuff: {
    industry: 'ecommerce',
    careersUrl: 'https://gopuff.com/go/careers',
    domain: 'gopuff.com',
  },
  shipt: {
    industry: 'ecommerce',
    careersUrl: 'https://www.shipt.com/careers',
    domain: 'shipt.com',
  },
  faire: {
    industry: 'ecommerce',
    careersUrl: 'https://www.faire.com/careers',
    domain: 'faire.com',
  },
  poshmark: {
    industry: 'ecommerce',
    careersUrl: 'https://poshmark.com/careers',
    domain: 'poshmark.com',
  },
  depop: {
    industry: 'ecommerce',
    careersUrl: 'https://www.depop.com/jobs',
    domain: 'depop.com',
  },
  fanatics: {
    industry: 'ecommerce',
    careersUrl: 'https://jobs.lever.co/fanatics',
    domain: 'fanatics.com',
  },
  thrasio: {
    industry: 'ecommerce',
    careersUrl: 'https://www.thrasio.com/careers',
    domain: 'thrasio.com',
  },
  'uber eats': {
    industry: 'ecommerce',
    careersUrl: 'https://www.uber.com/us/en/careers',
    domain: 'ubereats.com',
  },

  // -----------------------------------------------------------------------
  // SaaS / Cloud  (35+)
  // -----------------------------------------------------------------------
  servicenow: {
    industry: 'saas',
    careersUrl: 'https://www.servicenow.com/careers.html',
    domain: 'servicenow.com',
  },
  workday: {
    industry: 'saas',
    careersUrl: 'https://www.workday.com/en-us/company/careers.html',
    domain: 'workday.com',
  },
  hubspot: {
    industry: 'saas',
    careersUrl: 'https://www.hubspot.com/careers',
    domain: 'hubspot.com',
  },
  twilio: {
    industry: 'saas',
    careersUrl: 'https://www.twilio.com/company/jobs',
    domain: 'twilio.com',
  },
  datadog: {
    industry: 'saas',
    careersUrl: 'https://careers.datadoghq.com',
    domain: 'datadoghq.com',
  },
  cloudflare: {
    industry: 'saas',
    careersUrl: 'https://www.cloudflare.com/careers',
    domain: 'cloudflare.com',
  },
  atlassian: {
    industry: 'saas',
    careersUrl: 'https://www.atlassian.com/company/careers',
    domain: 'atlassian.com',
  },
  notion: {
    industry: 'saas',
    careersUrl: 'https://www.notion.so/careers',
    domain: 'notion.so',
  },
  figma: {
    industry: 'saas',
    careersUrl: 'https://www.figma.com/careers',
    domain: 'figma.com',
  },
  slack: {
    industry: 'saas',
    careersUrl: 'https://slack.com/careers',
    domain: 'slack.com',
  },
  zoom: {
    industry: 'saas',
    careersUrl: 'https://careers.zoom.us',
    domain: 'zoom.us',
  },
  dropbox: {
    industry: 'saas',
    careersUrl: 'https://jobs.dropbox.com',
    domain: 'dropbox.com',
  },
  box: {
    industry: 'saas',
    careersUrl: 'https://careers.box.com',
    domain: 'box.com',
  },
  airtable: {
    industry: 'saas',
    careersUrl: 'https://airtable.com/careers',
    domain: 'airtable.com',
  },
  asana: {
    industry: 'saas',
    careersUrl: 'https://asana.com/jobs',
    domain: 'asana.com',
  },
  monday: {
    industry: 'saas',
    careersUrl: 'https://monday.com/careers',
    domain: 'monday.com',
  },
  'monday.com': {
    industry: 'saas',
    careersUrl: 'https://monday.com/careers',
    domain: 'monday.com',
  },
  canva: {
    industry: 'saas',
    careersUrl: 'https://www.canva.com/careers',
    domain: 'canva.com',
  },
  miro: {
    industry: 'saas',
    careersUrl: 'https://miro.com/careers',
    domain: 'miro.com',
  },
  confluent: {
    industry: 'saas',
    careersUrl: 'https://www.confluent.io/careers',
    domain: 'confluent.io',
  },
  elastic: {
    industry: 'saas',
    careersUrl: 'https://www.elastic.co/careers',
    domain: 'elastic.co',
  },
  elasticsearch: {
    industry: 'saas',
    careersUrl: 'https://www.elastic.co/careers',
    domain: 'elastic.co',
  },
  mongodb: {
    industry: 'saas',
    careersUrl: 'https://www.mongodb.com/careers',
    domain: 'mongodb.com',
  },
  supabase: {
    industry: 'saas',
    careersUrl: 'https://supabase.com/careers',
    domain: 'supabase.com',
  },
  vercel: {
    industry: 'saas',
    careersUrl: 'https://vercel.com/careers',
    domain: 'vercel.com',
  },
  netlify: {
    industry: 'saas',
    careersUrl: 'https://www.netlify.com/careers',
    domain: 'netlify.com',
  },
  hashicorp: {
    industry: 'saas',
    careersUrl: 'https://www.hashicorp.com/careers',
    domain: 'hashicorp.com',
  },
  pagerduty: {
    industry: 'saas',
    careersUrl: 'https://careers.pagerduty.com',
    domain: 'pagerduty.com',
  },
  okta: {
    industry: 'saas',
    careersUrl: 'https://www.okta.com/company/careers',
    domain: 'okta.com',
  },
  auth0: {
    industry: 'saas',
    careersUrl: 'https://www.okta.com/company/careers',
    domain: 'auth0.com',
  },
  splunk: {
    industry: 'saas',
    careersUrl: 'https://www.splunk.com/en_us/careers.html',
    domain: 'splunk.com',
  },
  newrelic: {
    industry: 'saas',
    careersUrl: 'https://newrelic.com/about/culture',
    domain: 'newrelic.com',
  },
  'new relic': {
    industry: 'saas',
    careersUrl: 'https://newrelic.com/about/culture',
    domain: 'newrelic.com',
  },
  sentry: {
    industry: 'saas',
    careersUrl: 'https://sentry.io/careers',
    domain: 'sentry.io',
  },
  gitlab: {
    industry: 'saas',
    careersUrl: 'https://about.gitlab.com/jobs',
    domain: 'gitlab.com',
  },
  github: {
    industry: 'saas',
    careersUrl: 'https://github.com/about/careers',
    domain: 'github.com',
  },
  docker: {
    industry: 'saas',
    careersUrl: 'https://www.docker.com/career',
    domain: 'docker.com',
  },
  digitalocean: {
    industry: 'saas',
    careersUrl: 'https://www.digitalocean.com/careers',
    domain: 'digitalocean.com',
  },
  linode: {
    industry: 'saas',
    careersUrl: 'https://www.linode.com/company/careers',
    domain: 'linode.com',
  },
  fastly: {
    industry: 'saas',
    careersUrl: 'https://www.fastly.com/about/careers',
    domain: 'fastly.com',
  },
  contentful: {
    industry: 'saas',
    careersUrl: 'https://www.contentful.com/careers',
    domain: 'contentful.com',
  },
  amplitude: {
    industry: 'saas',
    careersUrl: 'https://amplitude.com/careers',
    domain: 'amplitude.com',
  },
  mixpanel: {
    industry: 'saas',
    careersUrl: 'https://mixpanel.com/jobs',
    domain: 'mixpanel.com',
  },
  segment: {
    industry: 'saas',
    careersUrl: 'https://segment.com/jobs',
    domain: 'segment.com',
  },
  braze: {
    industry: 'saas',
    careersUrl: 'https://www.braze.com/careers',
    domain: 'braze.com',
  },
  zendesk: {
    industry: 'saas',
    careersUrl: 'https://jobs.zendesk.com',
    domain: 'zendesk.com',
  },
  freshworks: {
    industry: 'saas',
    careersUrl: 'https://www.freshworks.com/company/careers',
    domain: 'freshworks.com',
  },
  intercom: {
    industry: 'saas',
    careersUrl: 'https://www.intercom.com/careers',
    domain: 'intercom.com',
  },
  docusign: {
    industry: 'saas',
    careersUrl: 'https://www.docusign.com/company/careers',
    domain: 'docusign.com',
  },

  // -----------------------------------------------------------------------
  // Consulting  (20+)
  // -----------------------------------------------------------------------
  deloitte: {
    industry: 'consulting',
    careersUrl: 'https://www2.deloitte.com/us/en/careers.html',
    domain: 'deloitte.com',
  },
  mckinsey: {
    industry: 'consulting',
    careersUrl: 'https://www.mckinsey.com/careers',
    domain: 'mckinsey.com',
  },
  'mckinsey & company': {
    industry: 'consulting',
    careersUrl: 'https://www.mckinsey.com/careers',
    domain: 'mckinsey.com',
  },
  bcg: {
    industry: 'consulting',
    careersUrl: 'https://careers.bcg.com',
    domain: 'bcg.com',
  },
  'boston consulting group': {
    industry: 'consulting',
    careersUrl: 'https://careers.bcg.com',
    domain: 'bcg.com',
  },
  bain: {
    industry: 'consulting',
    careersUrl: 'https://www.bain.com/careers',
    domain: 'bain.com',
  },
  'bain & company': {
    industry: 'consulting',
    careersUrl: 'https://www.bain.com/careers',
    domain: 'bain.com',
  },
  accenture: {
    industry: 'consulting',
    careersUrl: 'https://www.accenture.com/us-en/careers',
    domain: 'accenture.com',
  },
  pwc: {
    industry: 'consulting',
    careersUrl: 'https://www.pwc.com/us/en/careers.html',
    domain: 'pwc.com',
  },
  pricewaterhousecoopers: {
    industry: 'consulting',
    careersUrl: 'https://www.pwc.com/us/en/careers.html',
    domain: 'pwc.com',
  },
  ey: {
    industry: 'consulting',
    careersUrl: 'https://www.ey.com/en_us/careers',
    domain: 'ey.com',
  },
  'ernst & young': {
    industry: 'consulting',
    careersUrl: 'https://www.ey.com/en_us/careers',
    domain: 'ey.com',
  },
  kpmg: {
    industry: 'consulting',
    careersUrl: 'https://www.kpmg.us/careers.html',
    domain: 'kpmg.com',
  },
  capgemini: {
    industry: 'consulting',
    careersUrl: 'https://www.capgemini.com/careers',
    domain: 'capgemini.com',
  },
  infosys: {
    industry: 'consulting',
    careersUrl: 'https://www.infosys.com/careers',
    domain: 'infosys.com',
  },
  tcs: {
    industry: 'consulting',
    careersUrl: 'https://www.tcs.com/careers',
    domain: 'tcs.com',
  },
  'tata consultancy services': {
    industry: 'consulting',
    careersUrl: 'https://www.tcs.com/careers',
    domain: 'tcs.com',
  },
  wipro: {
    industry: 'consulting',
    careersUrl: 'https://careers.wipro.com',
    domain: 'wipro.com',
  },
  cognizant: {
    industry: 'consulting',
    careersUrl: 'https://careers.cognizant.com',
    domain: 'cognizant.com',
  },
  booz: {
    industry: 'consulting',
    careersUrl: 'https://www.bah.com/careers',
    domain: 'bah.com',
  },
  'booz allen': {
    industry: 'consulting',
    careersUrl: 'https://www.bah.com/careers',
    domain: 'bah.com',
  },
  'booz allen hamilton': {
    industry: 'consulting',
    careersUrl: 'https://www.bah.com/careers',
    domain: 'bah.com',
  },
  'oliver wyman': {
    industry: 'consulting',
    careersUrl: 'https://www.oliverwyman.com/careers.html',
    domain: 'oliverwyman.com',
  },
  'a.t. kearney': {
    industry: 'consulting',
    careersUrl: 'https://www.kearney.com/careers',
    domain: 'kearney.com',
  },
  kearney: {
    industry: 'consulting',
    careersUrl: 'https://www.kearney.com/careers',
    domain: 'kearney.com',
  },
  'roland berger': {
    industry: 'consulting',
    careersUrl: 'https://www.rolandberger.com/en/Join/',
    domain: 'rolandberger.com',
  },
  thoughtworks: {
    industry: 'consulting',
    careersUrl: 'https://www.thoughtworks.com/careers',
    domain: 'thoughtworks.com',
  },
  hcl: {
    industry: 'consulting',
    careersUrl: 'https://www.hcltech.com/careers',
    domain: 'hcltech.com',
  },
  'tech mahindra': {
    industry: 'consulting',
    careersUrl: 'https://careers.techmahindra.com',
    domain: 'techmahindra.com',
  },

  // -----------------------------------------------------------------------
  // Healthcare  (20+)
  // -----------------------------------------------------------------------
  unitedhealth: {
    industry: 'healthcare',
    careersUrl: 'https://careers.unitedhealthgroup.com',
    domain: 'uhg.com',
  },
  'unitedhealth group': {
    industry: 'healthcare',
    careersUrl: 'https://careers.unitedhealthgroup.com',
    domain: 'uhg.com',
  },
  uhg: {
    industry: 'healthcare',
    careersUrl: 'https://careers.unitedhealthgroup.com',
    domain: 'uhg.com',
  },
  optum: {
    industry: 'healthcare',
    careersUrl: 'https://www.optum.com/en/about-us/careers.html',
    domain: 'optum.com',
  },
  cvs: {
    industry: 'healthcare',
    careersUrl: 'https://jobs.cvshealth.com',
    domain: 'cvshealth.com',
  },
  'cvs health': {
    industry: 'healthcare',
    careersUrl: 'https://jobs.cvshealth.com',
    domain: 'cvshealth.com',
  },
  anthem: {
    industry: 'healthcare',
    careersUrl: 'https://careers.antheminc.com',
    domain: 'antheminc.com',
  },
  elevance: {
    industry: 'healthcare',
    careersUrl: 'https://careers.elevancehealth.com',
    domain: 'elevancehealth.com',
  },
  'elevance health': {
    industry: 'healthcare',
    careersUrl: 'https://careers.elevancehealth.com',
    domain: 'elevancehealth.com',
  },
  cigna: {
    industry: 'healthcare',
    careersUrl: 'https://jobs.cigna.com',
    domain: 'cigna.com',
  },
  humana: {
    industry: 'healthcare',
    careersUrl: 'https://careers.humana.com',
    domain: 'humana.com',
  },
  'epic systems': {
    industry: 'healthcare',
    careersUrl: 'https://careers.epic.com',
    domain: 'epic.com',
  },
  epic: {
    industry: 'healthcare',
    careersUrl: 'https://careers.epic.com',
    domain: 'epic.com',
  },
  cerner: {
    industry: 'healthcare',
    careersUrl: 'https://careers.oracle.com/cerner',
    domain: 'cerner.com',
  },
  'kaiser permanente': {
    industry: 'healthcare',
    careersUrl: 'https://www.kaiserpermanentejobs.org',
    domain: 'kaiserpermanente.org',
  },
  kaiser: {
    industry: 'healthcare',
    careersUrl: 'https://www.kaiserpermanentejobs.org',
    domain: 'kaiserpermanente.org',
  },
  aetna: {
    industry: 'healthcare',
    careersUrl: 'https://jobs.cvshealth.com',
    domain: 'aetna.com',
  },
  'johnson & johnson': {
    industry: 'healthcare',
    careersUrl: 'https://www.careers.jnj.com',
    domain: 'jnj.com',
  },
  jnj: {
    industry: 'healthcare',
    careersUrl: 'https://www.careers.jnj.com',
    domain: 'jnj.com',
  },
  pfizer: {
    industry: 'healthcare',
    careersUrl: 'https://www.pfizer.com/about/careers',
    domain: 'pfizer.com',
  },
  moderna: {
    industry: 'healthcare',
    careersUrl: 'https://www.modernatx.com/careers',
    domain: 'modernatx.com',
  },
  abbvie: {
    industry: 'healthcare',
    careersUrl: 'https://careers.abbvie.com',
    domain: 'abbvie.com',
  },
  'mayo clinic': {
    industry: 'healthcare',
    careersUrl: 'https://jobs.mayoclinic.org',
    domain: 'mayoclinic.org',
  },
  'cleveland clinic': {
    industry: 'healthcare',
    careersUrl: 'https://jobs.clevelandclinic.org',
    domain: 'clevelandclinic.org',
  },
  medtronic: {
    industry: 'healthcare',
    careersUrl: 'https://www.medtronic.com/us-en/about/careers.html',
    domain: 'medtronic.com',
  },
  'boston scientific': {
    industry: 'healthcare',
    careersUrl: 'https://jobs.bostonscientific.com',
    domain: 'bostonscientific.com',
  },
  veeva: {
    industry: 'healthcare',
    careersUrl: 'https://careers.veeva.com',
    domain: 'veeva.com',
  },
  'veeva systems': {
    industry: 'healthcare',
    careersUrl: 'https://careers.veeva.com',
    domain: 'veeva.com',
  },
  tempus: {
    industry: 'healthcare',
    careersUrl: 'https://www.tempus.com/careers',
    domain: 'tempus.com',
  },
  flatiron: {
    industry: 'healthcare',
    careersUrl: 'https://flatiron.com/careers',
    domain: 'flatiron.com',
  },
  'flatiron health': {
    industry: 'healthcare',
    careersUrl: 'https://flatiron.com/careers',
    domain: 'flatiron.com',
  },

  // -----------------------------------------------------------------------
  // Startup  (misc well-known startups / scale-ups)
  // -----------------------------------------------------------------------
  rippling: {
    industry: 'startup',
    careersUrl: 'https://www.rippling.com/careers',
    domain: 'rippling.com',
  },
  gusto: {
    industry: 'startup',
    careersUrl: 'https://gusto.com/about/careers',
    domain: 'gusto.com',
  },
  retool: {
    industry: 'startup',
    careersUrl: 'https://retool.com/careers',
    domain: 'retool.com',
  },
  linear: {
    industry: 'startup',
    careersUrl: 'https://linear.app/careers',
    domain: 'linear.app',
  },
  loom: {
    industry: 'startup',
    careersUrl: 'https://www.loom.com/careers',
    domain: 'loom.com',
  },
  webflow: {
    industry: 'startup',
    careersUrl: 'https://webflow.com/careers',
    domain: 'webflow.com',
  },
  scale: {
    industry: 'startup',
    careersUrl: 'https://scale.com/careers',
    domain: 'scale.com',
  },
  'scale ai': {
    industry: 'startup',
    careersUrl: 'https://scale.com/careers',
    domain: 'scale.com',
  },
  anduril: {
    industry: 'startup',
    careersUrl: 'https://www.anduril.com/careers',
    domain: 'anduril.com',
  },
  flexport: {
    industry: 'startup',
    careersUrl: 'https://www.flexport.com/careers',
    domain: 'flexport.com',
  },
  navan: {
    industry: 'startup',
    careersUrl: 'https://navan.com/careers',
    domain: 'navan.com',
  },
  tripactions: {
    industry: 'startup',
    careersUrl: 'https://navan.com/careers',
    domain: 'navan.com',
  },
  deel: {
    industry: 'startup',
    careersUrl: 'https://www.deel.com/careers',
    domain: 'deel.com',
  },
  lattice: {
    industry: 'startup',
    careersUrl: 'https://lattice.com/careers',
    domain: 'lattice.com',
  },
  'cockroach labs': {
    industry: 'startup',
    careersUrl: 'https://www.cockroachlabs.com/careers',
    domain: 'cockroachlabs.com',
  },
  cockroachdb: {
    industry: 'startup',
    careersUrl: 'https://www.cockroachlabs.com/careers',
    domain: 'cockroachlabs.com',
  },
  dbt: {
    industry: 'startup',
    careersUrl: 'https://www.getdbt.com/careers',
    domain: 'getdbt.com',
  },
  'dbt labs': {
    industry: 'startup',
    careersUrl: 'https://www.getdbt.com/careers',
    domain: 'getdbt.com',
  },
  snyk: {
    industry: 'startup',
    careersUrl: 'https://snyk.io/careers',
    domain: 'snyk.io',
  },
  wiz: {
    industry: 'startup',
    careersUrl: 'https://www.wiz.io/careers',
    domain: 'wiz.io',
  },
  lacework: {
    industry: 'startup',
    careersUrl: 'https://www.lacework.com/careers',
    domain: 'lacework.com',
  },
  vanta: {
    industry: 'startup',
    careersUrl: 'https://www.vanta.com/careers',
    domain: 'vanta.com',
  },
  roblox: {
    industry: 'startup',
    careersUrl: 'https://careers.roblox.com',
    domain: 'roblox.com',
  },
  duolingo: {
    industry: 'startup',
    careersUrl: 'https://careers.duolingo.com',
    domain: 'duolingo.com',
  },
  grammarly: {
    industry: 'startup',
    careersUrl: 'https://www.grammarly.com/jobs',
    domain: 'grammarly.com',
  },
  calendly: {
    industry: 'startup',
    careersUrl: 'https://careers.calendly.com',
    domain: 'calendly.com',
  },
};

// ---------------------------------------------------------------------------
// Classification helpers
// ---------------------------------------------------------------------------

/**
 * Normalise a company name for lookup: lowercase, trim, remove common
 * suffixes like "Inc.", "LLC", "Corp.", "Ltd.", etc.
 */
function normalise(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[.,]/g, '')
    .replace(
      /\b(inc|llc|ltd|limited|corp|corporation|co|company|group|technologies|technology|systems|solutions|services|labs|the)\b/gi,
      '',
    )
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Try to find an exact or fuzzy match in the database.
 * Strategy (in order):
 *  1. Exact match on normalised key
 *  2. A database key that starts with the normalised input
 *  3. The normalised input starts with a database key
 *  4. A database key is contained in the normalised input
 */
function lookup(normalised: string): CompanyEntry | undefined {
  // 1. Exact
  if (COMPANY_DATABASE[normalised]) return COMPANY_DATABASE[normalised];

  // 2-4. Fuzzy
  for (const key of Object.keys(COMPANY_DATABASE)) {
    if (key.startsWith(normalised) || normalised.startsWith(key)) {
      return COMPANY_DATABASE[key];
    }
  }

  // 5. Substring containment (key inside input)
  for (const key of Object.keys(COMPANY_DATABASE)) {
    if (key.length >= 3 && normalised.includes(key)) {
      return COMPANY_DATABASE[key];
    }
  }

  return undefined;
}

/**
 * Classify a company name into an industry.
 *
 * @param companyName - raw company name string (e.g. "Google LLC")
 * @returns `{ industry, careersUrl? }`
 *
 * @example
 * ```ts
 * classifyCompany('Google LLC');
 * // => { industry: 'faang', careersUrl: 'https://careers.google.com' }
 *
 * classifyCompany('Some Random Startup');
 * // => { industry: 'other' }
 * ```
 */
export function classifyCompany(
  companyName: string,
): { industry: Industry; careersUrl?: string } {
  const normalised = normalise(companyName);
  const entry = lookup(normalised);

  if (entry) {
    return {
      industry: entry.industry,
      ...(entry.careersUrl ? { careersUrl: entry.careersUrl } : {}),
    };
  }

  return { industry: 'other' };
}

// ---------------------------------------------------------------------------
// Re-exports for convenience
// ---------------------------------------------------------------------------

/** All known industries as an array. */
export const ALL_INDUSTRIES: Industry[] = [
  'faang',
  'fintech',
  'ecommerce',
  'saas',
  'startup',
  'consulting',
  'healthcare',
  'other',
];
