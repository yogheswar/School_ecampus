/**
 * SchoolImageRotator.jsx — Reusable rotating school image component
 *
 * Props:
 *   images   {string[]} — Array of image src URLs/imports (required)
 *   interval {number}   — Rotation interval in ms (default: 25000)
 *   watermark {boolean} — If true, renders as a fixed background watermark
 *                         with low opacity and pointer-events disabled
 *   className {string}  — Optional extra classes for the container
 *
 * Watermark mode usage (Login page background):
 *   <SchoolImageRotator images={schoolBranding.images} watermark />
 *
 * Standard usage (full-opacity display):
 *   <SchoolImageRotator images={schoolBranding.images} interval={15000} />
 *
 * Memory safety: interval is always cleared in useEffect cleanup.
 */

import { useEffect, useState } from 'react';
import { schoolBranding } from '../config/schoolBranding';

const IMAGE_ROTATION_INTERVAL = schoolBranding.imageRotationInterval; // 25000ms

export default function SchoolImageRotator({
  images,
  interval = IMAGE_ROTATION_INTERVAL,
  watermark = false,
  className = '',
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [prevIndex, setPrevIndex]       = useState(null);
  const [fading, setFading]             = useState(false);

  // Guard: if no images supplied, render nothing
  if (!images || images.length === 0) return null;

  // If only one image, no rotation needed — just render it
  const singleImage = images.length === 1;

  useEffect(() => {
    if (singleImage) return; // nothing to rotate

    const timer = setInterval(() => {
      setPrevIndex((prev) => (prev === null ? 0 : currentIndex));
      setFading(true);

      // After fade-out starts, switch the image mid-transition then fade in
      const switchTimer = setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
        setFading(false);
        setPrevIndex(null);
      }, 600); // 600ms mid-point of 800ms transition

      return () => clearTimeout(switchTimer);
    }, interval);

    return () => clearInterval(timer); // ← Memory leak prevention
  }, [images.length, interval, singleImage, currentIndex]);

  // -------------------------------------------------------------------------
  // Watermark mode — fixed position, very low opacity, no interaction
  // -------------------------------------------------------------------------
  if (watermark) {
    return (
      <div
        aria-hidden="true"
        className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}
        style={{ zIndex: 0 }}
      >
        {/* Current image */}
        <img
          key={currentIndex}
          src={images[currentIndex]}
          alt=""
          role="presentation"
          loading="lazy"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            opacity: fading ? 0 : 0.13,
            transition: 'opacity 800ms ease-in-out',
            userSelect: 'none',
          }}
        />

        {/* Dark overlay to keep text readable */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(135deg, rgba(15,23,42,0.88) 0%, rgba(15,23,42,0.72) 60%, rgba(15,23,42,0.82) 100%)',
          }}
        />
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Standard mode — visible image with cross-fade transition
  // -------------------------------------------------------------------------
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ position: 'relative' }}
    >
      {/* Previous image (fading out) */}
      {prevIndex !== null && (
        <img
          key={`prev-${prevIndex}`}
          src={images[prevIndex]}
          alt={`${schoolBranding.schoolName} campus`}
          loading="lazy"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            opacity: fading ? 0 : 1,
            transition: 'opacity 800ms ease-in-out',
          }}
        />
      )}

      {/* Current image (fading in) */}
      <img
        key={`curr-${currentIndex}`}
        src={images[currentIndex]}
        alt={`${schoolBranding.schoolName} campus`}
        loading="lazy"
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center',
          opacity: fading ? 0 : 1,
          transition: 'opacity 800ms ease-in-out',
        }}
      />
    </div>
  );
}

