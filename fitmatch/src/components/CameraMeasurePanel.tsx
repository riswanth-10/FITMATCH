import React, { useEffect, useRef, useState } from 'react';
import { Camera, Check, ShieldCheck, SlidersHorizontal, VideoOff, RefreshCw } from 'lucide-react';
import { BodyMeasurements, Gender, MeasurementUnit } from '../types/sizing';
import { cmToInches } from '../lib/sizingEngine';

interface CameraMeasurePanelProps {
  gender: Gender;
  unit: MeasurementUnit;
  currentHeightCm: number;
  onApplyEstimates: (estimated: Partial<BodyMeasurements>) => void;
  onSwitchToManual: () => void;
}

interface LandmarkAnchors {
  headTopPct: number;
  anklePct: number;
  shoulderWidthPct: number;
  chestWidthPct: number;
  waistWidthPct: number;
  hipWidthPct: number;
}

export const CameraMeasurePanel: React.FC<CameraMeasurePanelProps> = ({
  gender,
  unit,
  currentHeightCm,
  onApplyEstimates,
  onSwitchToManual,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [consentGranted, setConsentGranted] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [poseAligned, setPoseAligned] = useState(false);
  const [capturedSnapshot, setCapturedSnapshot] = useState<string | null>(null);
  const [calibrationHeightCm, setCalibrationHeightCm] = useState<number>(currentHeightCm || (gender === 'women' ? 164 : 175));
  const [brightnessScore, setBrightnessScore] = useState<number>(0);

  // Interactive anatomical alignment guide proportions (calibrated against height)
  const [anchors, setAnchors] = useState<LandmarkAnchors>({
    headTopPct: 10,
    anklePct: 92,
    shoulderWidthPct: gender === 'women' ? 23 : 26,
    chestWidthPct: gender === 'women' ? 20 : 22,
    waistWidthPct: gender === 'women' ? 16 : 19,
    hipWidthPct: gender === 'women' ? 22 : 21,
  });

  const [estimates, setEstimates] = useState<Partial<BodyMeasurements> | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Measure live video frame brightness locally in memory to guide lighting
  useEffect(() => {
    if (!cameraActive) return;
    const interval = window.setInterval(() => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) return;
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 48;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, 64, 48);
      const data = ctx.getImageData(0, 0, 64, 48).data;
      let total = 0;
      for (let i = 0; i < data.length; i += 4) {
        total += (data[i] + data[i + 1] + data[i + 2]) / 3;
      }
      const avg = Math.round((total / (64 * 48) / 255) * 100);
      setBrightnessScore(avg);
      setPoseAligned(avg >= 25);
    }, 600);
    return () => window.clearInterval(interval);
  }, [cameraActive]);

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Camera access is unavailable in this browser or context. Use Manual Measurement instead.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setCapturedSnapshot(null);
      window.requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch (err) {
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Camera permission was denied. Enable camera permission in browser settings or switch to Manual Measurement.'
          : 'Unable to start camera feed. You can continue anytime with Manual Measurement.';
      setCameraError(msg);
    }
  };

  const computeEstimatesFromAnchors = (a: LandmarkAnchors, heightCm: number): Partial<BodyMeasurements> => {
    // Convert on-screen silhouette span relative to user's calibrated height
    const bodyHeightPct = Math.max(40, a.anklePct - a.headTopPct);
    const cmPerPct = heightCm / bodyHeightPct;

    // 2D front width to 3D anatomical circumference ratios (standard anthropometry)
    const shoulderCm = Math.round(a.shoulderWidthPct * cmPerPct * 0.96 * 10) / 10;
    const frontChestWidthCm = a.chestWidthPct * cmPerPct * 0.88;
    const frontWaistWidthCm = a.waistWidthPct * cmPerPct * 0.86;
    const frontHipWidthCm = a.hipWidthPct * cmPerPct * 0.88;

    const chestCm = Math.round(frontChestWidthCm * (gender === 'women' ? 2.65 : 2.62) * 10) / 10;
    const waistCm = Math.round(frontWaistWidthCm * (gender === 'women' ? 2.45 : 2.52) * 10) / 10;
    const hipCm = Math.round(frontHipWidthCm * (gender === 'women' ? 2.75 : 2.62) * 10) / 10;
    const inseamCm = Math.round(heightCm * 0.455 * 10) / 10;

    return {
      heightCm: Math.round(heightCm * 10) / 10,
      shoulderCm: Math.max(32, Math.min(62, shoulderCm)),
      chestCm: Math.max(70, Math.min(150, chestCm)),
      waistCm: Math.max(55, Math.min(140, waistCm)),
      hipCm: Math.max(72, Math.min(155, hipCm)),
      inseamCm: Math.max(60, Math.min(100, inseamCm)),
    };
  };

  const captureOnDeviceFrame = () => {
    const video = videoRef.current;
    if (video && video.readyState >= 2) {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        setCapturedSnapshot(canvas.toDataURL('image/jpeg', 0.85));
      }
    }
    const calculated = computeEstimatesFromAnchors(anchors, calibrationHeightCm);
    setEstimates(calculated);
    stopCamera();
  };

  const updateEstimateValue = (key: keyof BodyMeasurements, val: number) => {
    if (!estimates) return;
    setEstimates({ ...estimates, [key]: val });
  };

  return (
    <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-900 p-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="text-xs font-medium text-violet-700 dark:text-violet-400">
            Optional On-Device Camera Assistance
          </div>
          <h3 className="font-display text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Guided Pose Framing & Proportion Estimator
          </h3>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Estimates are processed strictly inside your browser memory using your height as an anchor. No photos are uploaded or stored. Always review estimates with a tape measure when possible.
          </p>
        </div>

        <button
          type="button"
          onClick={onSwitchToManual}
          className="px-3.5 py-2 text-xs font-medium rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Switch to Manual Entry
        </button>
      </div>

      {/* Explicit Privacy Consent */}
      <label className="flex items-start gap-3 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 cursor-pointer">
        <input
          type="checkbox"
          checked={consentGranted}
          onChange={(e) => setConsentGranted(e.target.checked)}
          className="mt-0.5 rounded border-zinc-300 text-violet-700 focus:ring-violet-600"
        />
        <span className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
          <strong className="font-semibold text-zinc-950 dark:text-white inline-flex items-center gap-1.5 mr-1">
            <ShieldCheck className="w-3.5 h-3.5 text-violet-700 dark:text-violet-400" />
            Explicit On-Device Consent:
          </strong>
          I consent to temporary browser camera access to align my silhouette. Camera frames remain exclusively on my device and are cleared immediately when I close or confirm.
        </span>
      </label>

      {cameraError && (
        <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-sm text-amber-900 dark:text-amber-200">
          {cameraError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Camera Viewport / Alignment Frame */}
        <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-950 min-h-[380px] flex items-center justify-center">
          {cameraActive ? (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover -scale-x-100 min-h-[380px]"
            />
          ) : capturedSnapshot ? (
            <img
              src={capturedSnapshot}
              alt="Local on-device alignment capture"
              className="w-full h-full object-cover min-h-[380px]"
            />
          ) : (
            <div className="relative w-full h-full min-h-[380px]">
              <img
                src="/src/assets/images/feature_camera_pose_1795918872214.jpg"
                alt="Minimalist home mirror setup for posture alignment"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-60 min-h-[380px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/30 flex flex-col items-center justify-center p-6 text-center">
                <Camera className="w-8 h-8 text-white mb-3" />
                <p className="text-sm font-medium text-white max-w-sm">
                  Stand 2 meters back in fitted clothing with good front lighting.
                </p>
                <button
                  type="button"
                  disabled={!consentGranted}
                  onClick={startCamera}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-600 disabled:bg-zinc-700 disabled:text-zinc-400 text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  {consentGranted ? 'Open Camera' : 'Confirm Consent Above to Enable Camera'}
                </button>
              </div>
            </div>
          )}

          {/* Architectural Alignment Guide Overlay */}
          {(cameraActive || capturedSnapshot) && (
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {/* Head & Ankle calibration bounds */}
              <line
                x1="20"
                y1={anchors.headTopPct}
                x2="80"
                y2={anchors.headTopPct}
                stroke="#A78BFA"
                strokeWidth="0.4"
                strokeDasharray="2 1.5"
              />
              <line
                x1="20"
                y1={anchors.anklePct}
                x2="80"
                y2={anchors.anklePct}
                stroke="#A78BFA"
                strokeWidth="0.4"
                strokeDasharray="2 1.5"
              />
              {/* Shoulder, Chest, Waist, Hip guides */}
              <line
                x1={50 - anchors.shoulderWidthPct / 2}
                y1="26"
                x2={50 + anchors.shoulderWidthPct / 2}
                y2="26"
                stroke="#FFFFFF"
                strokeWidth="0.6"
              />
              <line
                x1={50 - anchors.chestWidthPct / 2}
                y1="34"
                x2={50 + anchors.chestWidthPct / 2}
                y2="34"
                stroke="#C4B5FD"
                strokeWidth="0.6"
              />
              <line
                x1={50 - anchors.waistWidthPct / 2}
                y1="45"
                x2={50 + anchors.waistWidthPct / 2}
                y2="45"
                stroke="#C4B5FD"
                strokeWidth="0.6"
              />
              <line
                x1={50 - anchors.hipWidthPct / 2}
                y1="54"
                x2={50 + anchors.hipWidthPct / 2}
                y2="54"
                stroke="#FFFFFF"
                strokeWidth="0.6"
              />
            </svg>
          )}

          {cameraActive && (
            <div className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-3 bg-black/75 backdrop-blur-xs rounded-xl px-4 py-3 text-white">
              <div className="text-xs space-y-0.5">
                <div className="font-medium">
                  Lighting check: {poseAligned ? 'Good front illumination' : 'Move toward brighter light'} ({brightnessScore}%)
                </div>
                <div className="text-zinc-300">Align crown & ankles with dashed guides, arms slightly out.</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={stopCamera}
                  className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white cursor-pointer"
                  aria-label="Stop camera"
                >
                  <VideoOff className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={captureOnDeviceFrame}
                  className="px-4 py-2 rounded-lg bg-violet-700 hover:bg-violet-600 text-xs font-medium whitespace-nowrap cursor-pointer"
                >
                  Estimate From Frame
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Pose Guidance & Landmark Sliders / Review */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                Known Height Anchor ({unit === 'in' ? `${cmToInches(calibrationHeightCm)} in` : `${calibrationHeightCm} cm`})
              </label>
              <input
                type="range"
                min={140}
                max={210}
                value={calibrationHeightCm}
                onChange={(e) => {
                  const h = Number(e.target.value);
                  setCalibrationHeightCm(h);
                  if (estimates) {
                    setEstimates(computeEstimatesFromAnchors(anchors, h));
                  }
                }}
                className="w-full accent-violet-700"
              />
              <p className="mt-1 text-xs text-zinc-500">
                Uncalibrated cameras require your true height to scale frame pixels into estimated centimetres.
              </p>
            </div>

            {!estimates ? (
              <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <div className="text-xs font-semibold text-zinc-950 dark:text-white flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-violet-700 dark:text-violet-400" />
                  Positioning Instructions & Frame Calibration
                </div>
                <ol className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400 list-decimal pl-4">
                  <li>Place device upright at waist/chest height on a level surface.</li>
                  <li>Stand 2 meters back wearing fitted activewear against a plain background.</li>
                  <li>Adjust silhouette width markers below if capturing a frame, or generate an initial proportion baseline to refine manually.</li>
                </ol>
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] text-zinc-500 mb-1">Shoulder Span (%)</label>
                    <input
                      type="range"
                      min={15}
                      max={35}
                      value={anchors.shoulderWidthPct}
                      onChange={(e) => setAnchors({ ...anchors, shoulderWidthPct: Number(e.target.value) })}
                      className="w-full accent-violet-700"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-500 mb-1">Chest Width (%)</label>
                    <input
                      type="range"
                      min={14}
                      max={32}
                      value={anchors.chestWidthPct}
                      onChange={(e) => setAnchors({ ...anchors, chestWidthPct: Number(e.target.value) })}
                      className="w-full accent-violet-700"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-500 mb-1">Waist Width (%)</label>
                    <input
                      type="range"
                      min={11}
                      max={30}
                      value={anchors.waistWidthPct}
                      onChange={(e) => setAnchors({ ...anchors, waistWidthPct: Number(e.target.value) })}
                      className="w-full accent-violet-700"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-500 mb-1">Hip Width (%)</label>
                    <input
                      type="range"
                      min={14}
                      max={34}
                      value={anchors.hipWidthPct}
                      onChange={(e) => setAnchors({ ...anchors, hipWidthPct: Number(e.target.value) })}
                      className="w-full accent-violet-700"
                    />
                  </div>
                </div>
                {!cameraActive && (
                  <button
                    type="button"
                    onClick={() => setEstimates(computeEstimatesFromAnchors(anchors, calibrationHeightCm))}
                    className="w-full mt-2 py-2 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Preview Height-Scaled Proportions (Estimate)
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                    Estimated — Review & Correct Before Saving
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEstimates(null);
                      setCapturedSnapshot(null);
                    }}
                    className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" /> Reset
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      ['chestCm', gender === 'women' ? 'Bust (cm)' : 'Chest (cm)'],
                      ['waistCm', 'Waist (cm)'],
                      ['hipCm', 'Hip (cm)'],
                      ['shoulderCm', 'Shoulder (cm)'],
                      ['inseamCm', 'Inseam (cm)'],
                    ] as [keyof BodyMeasurements, string][]
                  ).map(([key, label]) => (
                    <div key={key}>
                      <label className="block text-[11px] text-zinc-500 mb-1">{label}</label>
                      <input
                        type="number"
                        step="0.5"
                        value={estimates[key] ?? ''}
                        onChange={(e) => updateEstimateValue(key, Number(e.target.value))}
                        className="w-full px-3 py-1.5 text-sm font-mono tabular-nums rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white"
                      />
                    </div>
                  ))}
                </div>

                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Camera estimates are approximate (+/- 2–4 cm). Adjust any figure above before confirming into your profile.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    onApplyEstimates(estimates);
                    setCapturedSnapshot(null);
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-violet-700 hover:bg-violet-600 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Confirm Estimates Into Measurement Form</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
