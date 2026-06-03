import { useCallback, useEffect, useRef } from "react";
import { type Landmark } from "./poseUtils";
import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision";
import {
  CANVAS_CONTEXT_OPTIONS,
  DRAWING_STYLES,
  POSE_CONFIG,
  POSE_CONNECTIONS,
  POSE_MODEL_URL,
  WASM_CDN_URL,
} from "@/constants/pose";

export function usePoseDetection(onResults: (landmarks: Landmark[]) => void) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const rafRef = useRef<number | null>(null);
  const poseLandmarkerRef = useRef<PoseLandmarker | null>(null);
  const isMountedRef = useRef(true);
  const landmarksRef = useRef<Landmark[]>([]);
  const isLandmarksDetectedRef = useRef(false);
  const detectPose = useRef<() => void>(() => {});
  const onResultsRef = useRef(onResults);

  useEffect(() => {
    onResultsRef.current = onResults;
  }, [onResults]);

  // eslint-disable-next-line react-hooks/refs
  detectPose.current = () => {
    const poseLandmarker = poseLandmarkerRef.current;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = contextRef.current;

    if (!poseLandmarker || !video || !canvas || !ctx) {
      rafRef.current = requestAnimationFrame(detectPose.current);
      return;
    }

    if (video.readyState < 2) {
      rafRef.current = requestAnimationFrame(detectPose.current);
      return;
    }

    try {
      // eslint-disable-next-line react-hooks/purity
      const now = performance.now();
      const results = poseLandmarker.detectForVideo(video, now);

      const landmarks = results.landmarks?.[0];

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (landmarks?.length) {
        drawPose(landmarks, ctx, canvas.width, canvas.height);

        // latest callback
        onResultsRef.current(landmarks);

        isLandmarksDetectedRef.current = true;
      } else {
        isLandmarksDetectedRef.current = false;
      }
    } catch (error) {
      console.error("Detection error:", error);
    } finally {
      rafRef.current = requestAnimationFrame(detectPose.current);
    }
  };

  const initializePoseLandmarker = useCallback(async () => {
    console.log("initialize pose landmarker");
    if (poseLandmarkerRef.current) {
      return poseLandmarkerRef.current;
    }
    try {
      const vision = await FilesetResolver.forVisionTasks(WASM_CDN_URL);
      const poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: POSE_MODEL_URL,
        },
        runningMode: "VIDEO",
        ...POSE_CONFIG,
      });
      poseLandmarkerRef.current = poseLandmarker;
      return poseLandmarker;
    } catch (error) {
      console.error("Error initializing pose landmarker", error);
      throw error;
    }
  }, []);

  const handleStopDetection = useCallback(async () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (contextRef.current && canvasRef.current) {
      contextRef.current.clearRect(
        0,
        0,
        canvasRef.current.width,
        canvasRef.current.height,
      );
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    if (isMountedRef.current) {
      isLandmarksDetectedRef.current = false;
    }
  }, []);

  const drawPose = useCallback(
    (
      landmarks: Landmark[],
      ctx: CanvasRenderingContext2D,
      width: number,
      height: number,
    ) => {
      if (!landmarks?.length) return;
      landmarksRef.current = landmarks;
      const {
        connectionColor,
        connectionWidth,
        landmarkColor,
        landmarkRadius,
        confidenceThreshold,
      } = DRAWING_STYLES;

      // Draw connections
      ctx.strokeStyle = connectionColor;
      ctx.lineWidth = connectionWidth;
      ctx.lineCap = "round";

      for (const [startIdx, endIdx] of POSE_CONNECTIONS) {
        const start = landmarks[startIdx];
        const end = landmarks[endIdx];

        if (
          start?.visibility &&
          start.visibility > confidenceThreshold &&
          end?.visibility &&
          end.visibility > confidenceThreshold
        ) {
          ctx.beginPath();
          ctx.moveTo(start.x * width, start.y * height);
          ctx.lineTo(end.x * width, end.y * height);
          ctx.stroke();
        }
      }

      // Draw landmarks
      ctx.fillStyle = landmarkColor;

      for (const landmark of landmarks) {
        if (landmark.visibility && landmark.visibility > confidenceThreshold) {
          ctx.beginPath();
          ctx.arc(
            landmark.x * width,
            landmark.y * height,
            landmarkRadius,
            0,
            2 * Math.PI,
          );
          ctx.fill();
        }
      }
    },
    [],
  );

  // const detectPose = useCallback(() => {
  //   const poseLandmarker = poseLandmarkerRef.current;
  //   const video = videoRef.current;
  //   const canvas = canvasRef.current;
  //   const ctx = contextRef.current!;
  //   if (!poseLandmarker || !video || !canvas || !ctx) {
  //     rafRef.current = requestAnimationFrame(detectPose);
  //     return;
  //   }
  //   if (video.readyState < 2) {
  //     rafRef.current = requestAnimationFrame(detectPose);
  //     return;
  //   }

  //   try {
  //     const now = performance.now();
  //     const results = poseLandmarker.detectForVideo(video, now);

  //     const landmarks = results.landmarks?.[0];
  //     ctx.clearRect(0, 0, canvas.width, canvas.height);

  //     if (landmarks?.length) {
  //       drawPose(landmarks, ctx, canvas.width, canvas.height);
  //       onResults(landmarks);
  //       isLandmarksDetectedRef.current = true;
  //     } else {
  //       isLandmarksDetectedRef.current = false;
  //     }
  //   } catch (error) {
  //     console.error("Detection error:", error);
  //   } finally {
  //     rafRef.current = requestAnimationFrame(detectPose);
  //   }
  // }, [drawPose, onResults]);

  const handleStartDetection = useCallback(async () => {
    await handleStopDetection();
    try {
      await initializePoseLandmarker();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (!videoRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        throw new Error("Video element not mounted");
      }

      videoRef.current.srcObject = stream;
      await videoRef.current.play();

      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (canvas) {
        canvas.width = video.videoWidth || 1280;
        canvas.height = video.videoHeight || 720;
        contextRef.current = canvas.getContext(
          "2d",
          CANVAS_CONTEXT_OPTIONS,
        ) as CanvasRenderingContext2D;
      }

      isLandmarksDetectedRef.current = true;

      rafRef.current = requestAnimationFrame(detectPose.current);

      console.log("start detection");
    } catch (error) {
      console.error("Error starting detection", error);
      isLandmarksDetectedRef.current = false;

      await handleStopDetection();
    }
  }, [handleStopDetection, initializePoseLandmarker]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (poseLandmarkerRef.current) {
        poseLandmarkerRef.current.close?.();
      }
    };
  }, []);

  return {
    videoRef,
    streamRef,
    canvasRef,
    landmarksRef,
    isLandmarksDetectedRef,
    handleStartDetection,
  };
}
