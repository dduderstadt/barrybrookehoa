export const HOA_EMAIL = 'barrybrookehoa@gmail.com';
export const HOA_NAME = 'Barry Brooke HOA';
export const HOA_SITE_URL = 'https://barrybrookehoa.com';
export const HOA_PAYMENT_URL = 'https://app.autobooks.co/pay/barry-brooke-homeowners-assoc';

export interface Announcement {
  title: string;
  /** Date shown with the announcement, written as YYYY-MM-DD. */
  date: string;
  body: string;
}

/**
 * Announcements shown on the home page, newest date first.
 *
 * To add one, copy the example below into the list and replace the placeholder
 * text. To take one down, delete it from the list. When the list is empty, the
 * home page hides the announcements section.
 *
 * Example (placeholder, not real HOA news):
 *
 *   {
 *     title: "Placeholder title",
 *     date: "2026-01-31",
 *     body: "Placeholder text for the announcement.",
 *   },
 */
export const ANNOUNCEMENTS: Announcement[] = [];
