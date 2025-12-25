
import { useState, useCallback, useRef, useEffect } from 'react';

export function useFlashlight() {
  const [isSupported, setIsSupported] = useState<boolean | null>(null);
  const [isOn, setIsOn] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  const trackRef = useRef<MediaStreamTrack | null>(null);

  const initFlashlight = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      const track = stream.getVideoTracks()[0];
      const capabilities = track.getCapabilities() as any;

      if (!capabilities.torch) {
        setIsSupported(false);
        track.stop();
        return false;
      }

      streamRef.current = stream;
      trackRef.current = track;
      setIsSupported(true);
      return true;
    } catch (err) {
      console.error("Flashlight Error:", err);
      setIsSupported(false);
      return false;
    }
  }, []);

  const toggleTorch = useCallback(async (state: boolean) => {
    if (!trackRef.current) {
        const success = await initFlashlight();
        if (!success) return;
    }
    
    try {
      await trackRef.current?.applyConstraints({
        advanced: [{ torch: state }] as any
      });
      setIsOn(state);
    } catch (e) {
      console.error("Failed to toggle torch", e);
    }
  }, [initFlashlight]);

  useEffect(() => {
    return () => {
      if (trackRef.current) {
        trackRef.current.stop();
      }
    };
  }, []);

  return { isSupported, isOn, toggleTorch, initFlashlight };
}
