/**
 * schoolBranding.js — Centralized school branding configuration
 *
 * Single source of truth for all school identity assets used across
 * the Student Portal.
 *
 * Future architecture note:
 *   When the Staff Portal is built, these static imports can be replaced
 *   with API URLs returned by a backend branding endpoint, e.g.:
 *     logo: `${API_BASE}/branding/logo/`
 *     images: (await api.get('/branding/images/')).data
 *
 * To add/remove campus photos, only edit the `images` array here.
 * Nothing else in the codebase needs to change.
 */

// Official Crescent Castle Public School logo (client-provided)
import logoImage from '../assets/branding/logo_image.png';

// Student/campus photo used as watermark on the login page right panel
import studentsPhoto from '../assets/branding/studentsphoto.png';

// Rotating campus photos for general branding use
import schoolPhoto1 from '../assets/branding/school_photo_1.jpg';
import schoolPhoto2 from '../assets/branding/school_photo_2.jpg';
import schoolPhoto3 from '../assets/branding/school_photo_3.jpg';

export const schoolBranding = {
  /** School name — used in alt text and aria labels */
  schoolName: 'Crescent Castle Public School',

  /**
   * Official school logo (logo_image.png).
   * Used in: Login page left panel, Sidebar header, mobile login header.
   */
  logo: logoImage,

  /**
   * Student photo watermark — used as a subtle background on the
   * right-side login content area. NOT used as the left panel background.
   */
  loginWatermark: studentsPhoto,

  /**
   * Campus / event photos that rotate in the general branding rotator.
   * Add, remove or reorder entries here as new client photos arrive.
   * Recommended: 3–10 landscape images (16:9 aspect ratio ideal).
   */
  images: [
    studentsPhoto,   // client-provided photo first
    schoolPhoto1,
    schoolPhoto2,
    schoolPhoto3,
  ],

  /**
   * Auto-rotation interval in milliseconds.
   * 25000 = 25 seconds as specified in requirements.
   * Change this single constant to adjust timing everywhere.
   */
  imageRotationInterval: 25000,
};

