// OralLink Design Tokens
export const COLORS = {
  lightBlue: '#E2F0F6',
  darkTeal: '#153543',
  lightGray: '#F7F7F7',
  blue: '#49A3CC',
  gray: '#D1D5DB',
  coral: '#FF6F59',
  green: '#A3D9A5',
  white: '#FFFFFF',
} as const;

// Airtable IDs
export const AIRTABLE = {
  BASE_ID: process.env.AIRTABLE_BASE_ID || 'appS0SeEmjrtNYcIG',
  TABLES: {
    CLIENTS: 'tbl4yCDp1KnCSGHZM',
    TASKS: 'tbldt0lsrKzPJBt6i',
    TEAM: 'tbl38zi1EdOYSVHTf',
  },
  FIELDS: {
    // Tasks table
    TASK: 'fldAUDoNyDdxdKonq',
    TASK_CLIENTS: 'fldFXXKzU5Wcw9SIh',
    TASK_RESPONSIBLE: 'fld6watjR7v0bq7ef',
    TASK_DUE_DATE: 'fldfhIUTQAWsVCIlh',
    TASK_STATUS: 'fldk2YWG5pSF4AtkV',
    TASK_PRIORITY: 'fldftvYX4gX9y3Dby',
    TASK_TYPE: 'fld6xJGXMtvJsiTr2',
    TASK_DESCRIPTION: 'fldGc1eYxA8Wh6kUe',
    TASK_NOTIFICATION_SENT: 'fldmHjBalWFA290wV',
    TASK_SOURCE_INPUT: 'fldmVSKd9AqXjJhQC',
    TASK_CREATED_BY: 'fldDjwNasmlBRqKll',
    // Clients table
    CLIENT_NAME: 'fldPsiV6zBEI4QJD9',
    CLIENT_STATUS: 'fldpG3pEiQHzNxWfB',
    CLIENT_NOTES: 'fldayk1MiygtAmbfW',
    CLIENT_NEXT_FOLLOWUP: 'fldrYWVJOwp33QDM6',
    CLIENT_PILOT_DATE: 'fldv3FHTtbhYRWIG5',
    CLIENT_LAUNCH_DATE: 'fldT5S39Ez6a2nFkO',
    CLIENT_SCANS_MONTH: 'fldEeK6ajyZIkoRsl',
    CLIENT_RESPONSIBLE: 'fldJlDktDTUeVEBgd',
    CLIENT_CONTACT_NAME: 'fldr8GFuibA7VUWYS',
    CLIENT_TYPE: 'fldeQ8DgQjiWW7DIT',
    CLIENT_PRICE: 'fldRsR0OBwpoZnX4R',
    CLIENT_BILLING_CYCLE: 'fldbpszRVxJyRHo0U',
    CLIENT_DATE_CREATED: 'fldpEqVjbTLh3anbZ',
    CLIENT_CONTACT_EMAIL: 'fldFfilMdwdiVbhhF',
    CLIENT_BILLING_EMAIL: 'fldMSDYd5t3SUAeSa',
    CLIENT_UEN: 'fldEPeQNiaMU21vuw',
    CLIENT_EMAIL_DOMAIN: 'fldAcLlXkhd5K1eqU',
    CLIENT_WELCOME_EMAIL_SENT: 'fldvvSR0vPNxZdcFE',
    CLIENT_WELCOME_EMAIL_DATE: 'fldSBp7zJKVRnQUZD',
    CLIENT_TASKS: 'fldDQv9uYFZwSuFTc',
    // Team table
    TEAM_NAME: 'fldJGyR9jcnZdZUx3',
    TEAM_ROLE: 'fld3pPjabHj6ap0oi',
    TEAM_EMAIL: 'fldzbie6sd4ux5WQ3',
    TEAM_PHONE: 'fldTvYQx1gbA9pMaK',
  },
} as const;

/**
 * Field NAMES for use in Airtable filterByFormula strings.
 * filterByFormula always requires field names, NOT field IDs.
 * (returnFieldsByFieldId only affects r.get() return values, not formula parsing.)
 */
export const FIELD_NAMES = {
  // Tasks
  TASK_DUE_DATE: 'Due Date',
  TASK_NOTIFICATION_SENT: 'Notification Sent',
  TASK_STATUS: 'Status',
  // Clients
  CLIENT_NEXT_FOLLOWUP: 'Next Follow-up',
  CLIENT_STATUS: 'Status',
} as const;

// Permission levels (highest to lowest)
export type PermissionLevel = 'admin' | 'member' | 'intern';

const PERMISSION_HIERARCHY: Record<PermissionLevel, number> = {
  admin: 3,
  member: 2,
  intern: 1,
};

/** Check if a permission level meets the required minimum */
export function hasPermission(userLevel: PermissionLevel, required: PermissionLevel): boolean {
  return PERMISSION_HIERARCHY[userLevel] >= PERMISSION_HIERARCHY[required];
}

// Team members for auth
export const TEAM_MEMBERS = [
  { name: 'Marco', role: 'COO', permission: 'admin' as PermissionLevel, email: 'marco@orallink.health', recordId: 'reccUGXtnEVZUWj6X' },
  { name: 'Jeremy', role: 'CFO', permission: 'member' as PermissionLevel, email: 'jeremy@orallink.health', recordId: 'rec6dRcjDvG5l1WTg' },
  { name: 'Glenn', role: 'CEO', permission: 'member' as PermissionLevel, email: 'glenn@orallink.health', recordId: 'recBToP1ZSFnooWIL' },
  { name: 'Gerald', role: 'COO', permission: 'member' as PermissionLevel, email: 'gerald@orallink.health', recordId: 'rec1TBtic3r5086Oq' },
  { name: 'Matthew', role: 'Intern', permission: 'intern' as PermissionLevel, email: 'matthew@orallink.health', recordId: 'recdYW5szjOfXWSKH' },
  { name: 'Yee Kai', role: 'Intern', permission: 'intern' as PermissionLevel, email: 'yeekai@orallink.health', recordId: 'recCwwb5ou2nBZ4wW' },
  { name: 'Palaash', role: 'Intern', permission: 'intern' as PermissionLevel, email: 'palaash@orallink.health', recordId: 'rec0W0S4PGoTia4T3' },
] as const;

export const JWT_SECRET = process.env.JWT_SECRET || 'orallink-taskflow-dev-secret';
