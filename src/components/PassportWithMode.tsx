import { useEffect, useRef, useState } from 'react';
import { getTimeOfDay, type TimeOfDay } from '../utils';

interface PassportWithModeProps {
  x: number;
  y: number;
  size: number;
  userName?: string;
  displayName?: string;
}

export default function PassportWithMode({ x: _x, y: _y, size, userName, displayName }: PassportWithModeProps) {
  const actualDisplayName = displayName || userName;
  const [mode, setMode] = useState<'video' | 'image'>('image');
  const [showDropdown, setShowDropdown] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [webcamError, setWebcamError] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(getTimeOfDay());

  // Update time of day every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeOfDay(getTimeOfDay());
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  // Reset webcam error when switching to video mode
  useEffect(() => {
    if (mode === 'video') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setWebcamError(false);
    }
  }, [mode]);

  // Acquire the webcam stream while in video mode, release it otherwise.
  useEffect(() => {
    if (mode !== 'video') return;

    let cancelled = false;
    let mediaStream: MediaStream | null = null;

    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((acquired) => {
        if (cancelled) {
          acquired.getTracks().forEach((track) => track.stop());
          return;
        }
        mediaStream = acquired;
        setStream(acquired);
      })
      .catch(() => {
        if (cancelled) return;
        setWebcamError(true);
        // Fall back to image mode if the webcam is unavailable.
        setMode('image');
      });

    return () => {
      cancelled = true;
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
      }
      setStream(null);
    };
  }, [mode]);

  // Attach the stream once the <video> element is mounted.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !stream) return;

    video.srcObject = stream;
    video.play().catch(() => {
      /* Autoplay can be rejected until metadata is ready; ignore. */
    });
  }, [stream, mode]);

  // Get initials from display name
  const getInitials = (name?: string) => {
    if (!name) return '??';
    const words = name.split(' ');
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const initials = getInitials(actualDisplayName);

  // Calculate dynamic colors based on time of day
  const imageModeBg = timeOfDay.isNight ? '#2a5a8f' : '#4a90e2';
  const dropdownBg = timeOfDay.isNight ? '#1a1a1a' : '#333333';
  const textColor = timeOfDay.isNight ? '#e0e0e0' : '#ffffff';
  const shadowIntensity = timeOfDay.isNight ? '0 4px 12px rgba(0,0,0,0.5)' : '0 2px 8px rgba(0,0,0,0.3)';
  const nightOverlay = timeOfDay.darkness > 0.2 ? `rgba(0, 0, 30, ${timeOfDay.darkness * 0.3})` : 'transparent';

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
      }}
    >
      {/* Video mode display */}
      {mode === 'video' && (
        <>
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: '8px',
              pointerEvents: 'none',
            }}
          />
          {/* Night overlay for video */}
          {timeOfDay.darkness > 0.2 && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundColor: nightOverlay,
                borderRadius: '8px',
                pointerEvents: 'none',
              }}
            />
          )}
          {webcamError && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundColor: dropdownBg,
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: textColor,
                fontSize: '12px',
              }}
            >
              Camera Error
            </div>
          )}
        </>
      )}

      {/* Image mode display */}
      {mode === 'image' && (
        <div
          style={{
            width: '100%',
            height: '100%',
            backgroundColor: imageModeBg,
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: `${size / 2}px`,
            color: textColor,
            fontWeight: 'bold',
            position: 'relative',
          }}
        >
          {initials}
          {/* Night overlay */}
          {timeOfDay.darkness > 0.2 && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundColor: nightOverlay,
                borderRadius: '8px',
                pointerEvents: 'none',
              }}
            />
          )}
        </div>
      )}

      {/* Three dots menu button */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '20px',
          height: '20px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '16px',
          color: textColor,
          fontWeight: 'bold',
          pointerEvents: 'auto',
          textShadow: timeOfDay.isNight ? '0 0 4px rgba(255,255,255,0.5)' : 'none',
        }}
        onClick={() => setShowDropdown(!showDropdown)}
      >
        ⋯
      </div>

      {/* Dropdown menu */}
      {showDropdown && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: '-130px',
            backgroundColor: dropdownBg,
            borderRadius: '8px',
            padding: '8px',
            minWidth: '120px',
            boxShadow: shadowIntensity,
            pointerEvents: 'auto',
            border: timeOfDay.isNight ? '1px solid rgba(255,255,255,0.1)' : 'none',
          }}
        >
          <div
            style={{
              padding: '8px',
              cursor: 'pointer',
              color: mode === 'video' ? '#00ff00' : textColor,
              borderRadius: '4px',
              pointerEvents: 'auto',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = timeOfDay.isNight ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
            onClick={() => {
              setMode('video');
              setShowDropdown(false);
            }}
          >
            Video Mode
          </div>
          <div
            style={{
              padding: '8px',
              cursor: 'pointer',
              color: mode === 'image' ? '#00ff00' : textColor,
              borderRadius: '4px',
              pointerEvents: 'auto',
              transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = timeOfDay.isNight ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.05)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
            onClick={() => {
              setMode('image');
              setShowDropdown(false);
            }}
          >
            Image Mode
          </div>
        </div>
      )}
    </div>
  );
}
