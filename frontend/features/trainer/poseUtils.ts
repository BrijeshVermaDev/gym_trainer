import { POSE_CONFIG } from "@/constants/pose";
import { ExerciseType, WorkoutStage } from "@/types";

export interface Landmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

// ─────────────────────────────────────────────────────────────
// Angle Calculation
// ─────────────────────────────────────────────────────────────

export function calculateAngle(a: Landmark, b: Landmark, c: Landmark): number {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);

  let angle = Math.abs((radians * 180.0) / Math.PI);

  if (angle > 180) angle = 360 - angle;

  return Math.round(angle);
}

// ─────────────────────────────────────────────────────────────
// MediaPipe Landmarks
// ─────────────────────────────────────────────────────────────

export const POSE_LANDMARKS = {
  NOSE: 0,

  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,

  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,

  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,

  LEFT_HIP: 23,
  RIGHT_HIP: 24,

  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,

  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
};

// ─────────────────────────────────────────────────────────────
// Result Interface
// ─────────────────────────────────────────────────────────────

export interface AngleResult {
  angle: number;
  stage: WorkoutStage;
  didCompleteRep: boolean;
  feedback: string;
  isFormCorrect: boolean;
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function isLandmarkVisible(point?: Landmark): boolean {
  return (
    !!point && (point.visibility ?? 0) > POSE_CONFIG.minPoseDetectionConfidence
  );
}

function getAngle(a: Landmark, b: Landmark, c: Landmark): number | null {
  if (!isLandmarkVisible(a) || !isLandmarkVisible(b) || !isLandmarkVisible(c)) {
    return null;
  }

  return calculateAngle(a, b, c);
}

// ─────────────────────────────────────────────────────────────
// UPRIGHT ROW ANALYZER
// ─────────────────────────────────────────────────────────────

export function analyzeUpright(
  landmarks: Landmark[],
  prevStage: WorkoutStage,
): AngleResult {
  const leftShoulder = landmarks[POSE_LANDMARKS.LEFT_SHOULDER];

  const leftElbow = landmarks[POSE_LANDMARKS.LEFT_ELBOW];

  const leftWrist = landmarks[POSE_LANDMARKS.LEFT_WRIST];

  const rightShoulder = landmarks[POSE_LANDMARKS.RIGHT_SHOULDER];

  const rightElbow = landmarks[POSE_LANDMARKS.RIGHT_ELBOW];

  const rightWrist = landmarks[POSE_LANDMARKS.RIGHT_WRIST];

  const nose = landmarks[POSE_LANDMARKS.NOSE];

  const leftHip = landmarks[POSE_LANDMARKS.LEFT_HIP];

  const rightHip = landmarks[POSE_LANDMARKS.RIGHT_HIP];

  // Missing landmarks
  if (
    !leftShoulder ||
    !leftElbow ||
    !leftWrist ||
    !rightShoulder ||
    !rightElbow ||
    !rightWrist
  ) {
    return {
      angle: 0,
      stage: prevStage,
      didCompleteRep: false,
      feedback:
        "Body properly detect nahi ho raha. Ensure karo ki upper body poori camera frame me visible ho.",
      isFormCorrect: false,
    };
  }

  const leftAngle = getAngle(leftShoulder, leftElbow, leftWrist);

  const rightAngle = getAngle(rightShoulder, rightElbow, rightWrist);

  if (leftAngle === null || rightAngle === null) {
    return {
      angle: 0,
      stage: prevStage,
      didCompleteRep: false,
      feedback:
        "Important joints clearly visible nahi hain. Camera adjust karo taaki elbows aur wrists frame me aayein.",
      isFormCorrect: false,
    };
  }

  const avgAngle = Math.round((leftAngle + rightAngle) / 2);

  let stage = prevStage;
  let didCompleteRep = false;

  // Stage Detection
  if (avgAngle >= 150) {
    stage = WorkoutStage.DOWN;
  } else if (avgAngle <= 40) {
    if (prevStage === WorkoutStage.DOWN) {
      didCompleteRep = true;
    }

    stage = WorkoutStage.UP;
  }

  // ─────────────────────────────────────────────────────────
  // FORM CHECKS
  // ─────────────────────────────────────────────────────────

  // Wrist above nose
  if (nose && (leftWrist.y < nose.y || rightWrist.y < nose.y)) {
    return {
      angle: avgAngle,
      stage,
      didCompleteRep,
      feedback:
        `Upright row ke during wrists nose se upar chale gaye (elbow angle: ${avgAngle}°). ` +
        `Bar ko sirf chin tak pull karo. Zyada upar le jaana shoulder rotator cuff par strain daalta hai.`,
      isFormCorrect: false,
    };
  }

  // Bar not high enough
  if (
    stage === WorkoutStage.UP &&
    (leftWrist.y > leftShoulder.y - 0.05 ||
      rightWrist.y > rightShoulder.y - 0.05)
  ) {
    return {
      angle: avgAngle,
      stage,
      didCompleteRep,
      feedback:
        `Upright row me bar enough height tak nahi gaya (elbow angle: ${avgAngle}°). ` +
        `Wrists ko kam se kam shoulder/chin height tak aana chahiye full rep ke liye.`,
      isFormCorrect: false,
    };
  }

  // Elbows not leading
  if (
    stage !== WorkoutStage.DOWN &&
    (leftElbow.y > leftWrist.y - 0.03 || rightElbow.y > rightWrist.y - 0.03)
  ) {
    return {
      angle: avgAngle,
      stage,
      didCompleteRep,
      feedback:
        `Upright row me elbows movement ko lead nahi kar rahe (elbow angle: ${avgAngle}°). ` +
        `Elbows hamesha wrists se upar hone chahiye.`,
      isFormCorrect: false,
    };
  }

  // Shoulder imbalance
  if (Math.abs(leftShoulder.y - rightShoulder.y) > 0.12) {
    const highSide = leftShoulder.y < rightShoulder.y ? "left" : "right";

    return {
      angle: avgAngle,
      stage,
      didCompleteRep,
      feedback:
        `Upright row ke during ${highSide} shoulder zyada upar hai (elbow angle: ${avgAngle}°). ` +
        `Dono shoulders ko level rakho.`,
      isFormCorrect: false,
    };
  }

  // Arms not extended
  if (
    stage === WorkoutStage.DOWN &&
    leftHip &&
    rightHip &&
    leftWrist.y < leftHip.y - 0.05 &&
    rightWrist.y < rightHip.y - 0.05
  ) {
    return {
      angle: avgAngle,
      stage,
      didCompleteRep,
      feedback:
        `Starting position me arms fully extend nahi ho rahe (elbow angle: ${avgAngle}°). ` +
        `Bar ko hip level tak neeche lao.`,
      isFormCorrect: false,
    };
  }

  return {
    angle: avgAngle,
    stage,
    didCompleteRep,
    feedback: "Good Posture",
    isFormCorrect: true,
  };
}

// ─────────────────────────────────────────────────────────────
// SQUAT ANALYZER
// ─────────────────────────────────────────────────────────────

export function analyzeSquat(
  landmarks: Landmark[],
  prevStage: WorkoutStage,
): AngleResult {
  const leftHip = landmarks[POSE_LANDMARKS.LEFT_HIP];
  const leftKnee = landmarks[POSE_LANDMARKS.LEFT_KNEE];
  const leftAnkle = landmarks[POSE_LANDMARKS.LEFT_ANKLE];

  const rightHip = landmarks[POSE_LANDMARKS.RIGHT_HIP];
  const rightKnee = landmarks[POSE_LANDMARKS.RIGHT_KNEE];
  const rightAnkle = landmarks[POSE_LANDMARKS.RIGHT_ANKLE];

  const leftShoulder = landmarks[POSE_LANDMARKS.LEFT_SHOULDER];

  const rightShoulder = landmarks[POSE_LANDMARKS.RIGHT_SHOULDER];

  const leftVisible =
    isLandmarkVisible(leftHip) &&
    isLandmarkVisible(leftKnee) &&
    isLandmarkVisible(leftAnkle);

  const rightVisible =
    isLandmarkVisible(rightHip) &&
    isLandmarkVisible(rightKnee) &&
    isLandmarkVisible(rightAnkle);

  if (!leftVisible && !rightVisible) {
    return {
      angle: 0,
      stage: prevStage,
      didCompleteRep: false,
      feedback:
        "Lower body properly detect nahi ho rahi. Ensure karo ki hips, knees aur ankles visible ho.",
      isFormCorrect: false,
    };
  }

  const leftAngle = leftVisible
    ? getAngle(leftHip!, leftKnee!, leftAnkle!)
    : null;

  const rightAngle = rightVisible
    ? getAngle(rightHip!, rightKnee!, rightAnkle!)
    : null;

  if (leftAngle === null && rightAngle === null) {
    return {
      angle: 0,
      stage: prevStage,
      didCompleteRep: false,
      feedback: "Leg joints clearly visible nahi hain. Camera reposition karo.",
      isFormCorrect: false,
    };
  }

  const angle =
    leftAngle !== null && rightAngle !== null
      ? Math.round((leftAngle + rightAngle) / 2)
      : (leftAngle ?? rightAngle)!;

  const activeSide =
    leftAngle !== null && rightAngle !== null
      ? "both"
      : leftAngle !== null
        ? "left"
        : "right";

  const activeHip = activeSide === "right" ? rightHip : leftHip;

  const activeShoulder = activeSide === "right" ? rightShoulder : leftShoulder;

  let stage = prevStage;
  let didCompleteRep = false;

  if (angle < 90) {
    stage = WorkoutStage.DOWN;
  } else if (angle > 160) {
    if (prevStage === WorkoutStage.DOWN) {
      didCompleteRep = true;
    }

    stage = WorkoutStage.UP;
  }

  // Knee valgus
  if (stage === WorkoutStage.DOWN) {
    const leftCaving = leftVisible && leftKnee!.x > leftAnkle!.x + 0.05;

    const rightCaving = rightVisible && rightKnee!.x < rightAnkle!.x - 0.05;

    if (leftCaving || rightCaving) {
      const side =
        leftCaving && rightCaving
          ? "dono knees"
          : leftCaving
            ? "left knee"
            : "right knee";

      return {
        angle,
        stage,
        didCompleteRep,
        feedback:
          `Squat ke bottom position me ${side} andar collapse ho raha hai (knee angle: ${angle}°). ` +
          `Knees ko toes ki line me outward push karo.`,
        isFormCorrect: false,
      };
    }
  }

  // Shallow squat
  if (stage === WorkoutStage.DOWN && angle > 100) {
    return {
      angle,
      stage,
      didCompleteRep,
      feedback:
        `Squat depth enough nahi hai (knee angle: ${angle}°). ` +
        `Thighs ko floor ke parallel tak lao.`,
      isFormCorrect: false,
    };
  }

  // Excessive lean
  if (activeShoulder && activeHip && stage === WorkoutStage.DOWN) {
    const torsoLean =
      Math.abs(activeShoulder.x - activeHip.x) /
      Math.abs(activeShoulder.y - activeHip.y);

    if (torsoLean > 0.5) {
      return {
        angle,
        stage,
        didCompleteRep,
        feedback:
          `Squat me body zyada aage lean kar rahi hai (knee angle: ${angle}°). ` +
          `Chest up rakho aur spine neutral maintain karo.`,
        isFormCorrect: false,
      };
    }
  }

  // Incomplete extension
  if (stage === WorkoutStage.UP && angle < 160) {
    return {
      angle,
      stage,
      didCompleteRep,
      feedback:
        `Top position par legs fully extend nahi ho rahe (knee angle: ${angle}°). ` +
        `Har rep ke baad poori tarah seedhe khade ho.`,
      isFormCorrect: false,
    };
  }

  return {
    angle,
    stage,
    didCompleteRep,
    feedback: "",
    isFormCorrect: true,
  };
}

// ─────────────────────────────────────────────────────────────
// MAIN ANALYZER
// ─────────────────────────────────────────────────────────────

export function analyzeExercise(
  exerciseType: ExerciseType,
  landmarks: Landmark[],
  prevStage: WorkoutStage,
): AngleResult {
  switch (exerciseType) {
    case ExerciseType.SQUAT:
      return analyzeSquat(landmarks, prevStage);

    case ExerciseType.UPRIGHT:
      return analyzeUpright(landmarks, prevStage);

    default:
      return {
        angle: 0,
        stage: prevStage,
        didCompleteRep: false,
        feedback: "",
        isFormCorrect: true,
      };
  }
}
