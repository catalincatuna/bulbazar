import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Notifier = (msg: string) => void;

export interface UseAudioDevicesOptions {
    /** Enumerate once on mount without opening the microphone (default: true) */
    autoEnumerate?: boolean;
    /** Optional notifiers so the hook stays UI-lib agnostic */
    onInfo?: Notifier;
    onWarn?: Notifier;
    onError?: Notifier;
}

export interface UseAudioDevices {
    // Permission
    hasMicPermission: boolean;
    requestMicPermission: () => Promise<boolean>;

    // Devices + selection
    audioInputs: MediaDeviceInfo[];
    audioOutputs: MediaDeviceInfo[];
    selectedInputId: string;
    setSelectedInputId: (id: string) => void;
    selectedOutputId: string;
    setSelectedOutputId: (id: string) => void;

    // Ops
    enumerateAudioDevices: () => Promise<void>;
    connectOutputDeviceToAudioElements: (deviceId: string, elements?: (HTMLMediaElement | null | undefined)[]) => Promise<void>;
}

export function useAudioDevices(opts: UseAudioDevicesOptions = {}): UseAudioDevices {
    const { autoEnumerate = true, onInfo, onWarn, onError } = opts;

    const [hasMicPermission, setHasMicPermission] = useState(false);

    const [audioInputs, setAudioInputs] = useState<MediaDeviceInfo[]>([]);
    const [audioOutputs, setAudioOutputs] = useState<MediaDeviceInfo[]>([]);
    const [selectedInputId, setSelectedInputId] = useState<string>("");
    const [selectedOutputId, setSelectedOutputId] = useState<string>("");

    const devicesInitializedRef = useRef(false);

    // --- helpers ---
    const queryMicPermission = useCallback(async (): Promise<PermissionState | "unknown"> => {
        try {
            // Safari may throw; swallow errors
            const anyNav: any = navigator as any;
            const res = await anyNav?.permissions?.query?.({ name: "microphone" as PermissionName });
            return res?.state ?? "unknown";
        } catch {
            return "unknown";
        }
    }, []);

    const enumerateAudioDevices = useCallback(async () => {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const inputs = devices.filter(d => d.kind === "audioinput");
            const outputs = devices.filter(d => d.kind === "audiooutput");

            setAudioInputs(inputs);
            setAudioOutputs(outputs);

            // Pick defaults if not set yet
            if (!selectedInputId && inputs.length > 0) setSelectedInputId(inputs[0].deviceId);
            if (!selectedOutputId && outputs.length > 0) setSelectedOutputId(outputs[0].deviceId);

            if (outputs.length === 0) onWarn?.("No audio output devices detected.");
        } catch (e) {
            onInfo?.("Microphone not enabled yet. Device labels may be hidden until you allow access.");
        }
    }, [onInfo, onWarn, selectedInputId, selectedOutputId]);

    const requestMicPermission = useCallback(async () => {
        try {
            const gum = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false,
                },
            });
            // Immediately stop the tracks; we just needed permission.
            gum.getTracks().forEach(t => t.stop());
            setHasMicPermission(true);
            await enumerateAudioDevices();
            onInfo?.("Microphone enabled");
            return true;
        } catch {
            onError?.("Microphone permission denied.");
            setHasMicPermission(false);
            return false;
        }
    }, [enumerateAudioDevices, onError, onInfo]);

    const connectOutputDeviceToAudioElements = useCallback(
        async (deviceId: string, elements?: (HTMLMediaElement | null | undefined)[]) => {
            if (!deviceId) return;
            if (!elements || elements.length === 0) return;

            const canSetSink = (el: HTMLMediaElement | null | undefined) =>
                !!el && typeof (el as any).setSinkId === "function";

            await Promise.all(
                elements.map(async el => {
                    if (canSetSink(el)) {
                        try {
                            await (el as any).setSinkId(deviceId);
                        } catch {
                            // Some devices/browsers may reject; ignore quietly
                        }
                    }
                })
            );
        },
        []);


    // --- mount / listeners ---
    useEffect(() => {
        let mounted = true;

        const init = async () => {
            if (!devicesInitializedRef.current && autoEnumerate) {
                // Don’t open the mic here; just enumerate.
                const state = await queryMicPermission();
                setHasMicPermission(state === "granted");
                await enumerateAudioDevices();
                devicesInitializedRef.current = true;
            }
        };

        init();

        const handleDeviceChange = () => {
            if (mounted) enumerateAudioDevices();
        };

        navigator.mediaDevices.addEventListener("devicechange", handleDeviceChange);
        return () => {
            mounted = false;
            navigator.mediaDevices.removeEventListener("devicechange", handleDeviceChange);
        };
    }, [autoEnumerate, enumerateAudioDevices, queryMicPermission]);

    // Re-apply sink to elements is left to the caller (we don’t track elements here)
    // Caller should call applyAudioOutputDevice(selectedOutputId, [refs...]) in an effect.

    return useMemo(
        () => ({
            hasMicPermission,
            requestMicPermission,
            audioInputs,
            audioOutputs,
            selectedInputId,
            setSelectedInputId,
            selectedOutputId,
            setSelectedOutputId,
            enumerateAudioDevices,
            connectOutputDeviceToAudioElements,
        }),
        [
            hasMicPermission,
            requestMicPermission,
            audioInputs,
            audioOutputs,
            selectedInputId,
            selectedOutputId,
            enumerateAudioDevices,
            connectOutputDeviceToAudioElements,
        ]
    );
}
