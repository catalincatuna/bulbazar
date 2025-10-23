import React, {useEffect, useRef, useState} from "react";
import {toast} from "sonner";
import {Property} from "@/model/property.ts";
import {Constants} from "@/core/constants.ts";
import {useLanguage} from "@/contexts/language.context.tsx";
import {useAuth} from "@/contexts/auth.context";
import {TestCallManager} from "@/pages/properties/utils/TestCallManager.ts";

import {useAudioDevices} from "@/core/hooks/useAudioDevices";
import {AudioInputSelector} from "@/pages/properties/tabs/call-test/AudioInputSelector.tsx";
import {AudioOutputSelector} from "@/pages/properties/tabs/call-test/AudioOutputSelector.tsx";
import {CallControls} from "./call-test/CallControls";
import {CallTitle} from "@/pages/properties/tabs/call-test/CallTitle.tsx";
import {PropertyAvatarStatus} from "@/pages/properties/tabs/call-test/PropertyAvatarStatus.tsx";
import {CallState, SpeakingState, TerminateCallSessionMonitor} from "@bulbazar/libs";

export interface PropertyTestTabProps {
    property: Property;
    isActive: boolean;
}

const hangupSound = "/hangup.mp3";
const phoneCalling = "/phone-calling.mp3";
const callBusy = "/call-busy.mp3";

const buttonLabels = {
    ready: "call.actionLabel.ready",
    starting: "call.actionLabel.starting",
    started: "call.actionLabel.started",
    ended: "call.actionLabel.ended",
    noCredit: "call.actionLabel.noCredit",
} as const;

const PropertyTestTab = ({property, isActive}: PropertyTestTabProps) => {
    const {t} = useLanguage();
    const {principal, updateTrialSecondsLeft} = useAuth();
    const [callState, setCallState] = useState<CallState>("ready");
    const [audioDevicesLocked, setAudioDevicesLocked] = useState<boolean>(false);

    const hangupAudioRef = useRef<HTMLAudioElement | null>(null);
    const phoneCallingRef = useRef<HTMLAudioElement | null>(null);
    const callBusyRef = useRef<HTMLAudioElement | null>(null);

    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const [timeLeft, setTimeLeft] = useState(principal?.trialSecondsLeft || 0);
    const timeLeftRef = useRef(timeLeft);
    const [callWasRedirected, setCallWasRedirected] = useState<boolean>(false);

    useEffect(() => {
        timeLeftRef.current = timeLeft;
    }, [timeLeft]);

    const [speakingState, setSpeakingState] = useState<SpeakingState>("neither_speaking");

    // ── Audio devices hook (no mic on load)
    const {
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
    } = useAudioDevices({
        onInfo: toast.info,
        onWarn: toast.warning,
        onError: toast.error,
    });

    // Apply selected speaker to local audio elements
    useEffect(() => {
        connectOutputDeviceToAudioElements(selectedOutputId, [
            hangupAudioRef.current,
            phoneCallingRef.current,
            callBusyRef.current,
        ]);
    }, [selectedOutputId, connectOutputDeviceToAudioElements]);

    // If user has no credit, reflect it
    useEffect(() => {
        if ((principal?.trialSecondsLeft ?? 0) === 0) {
            // setCallState("noCredit"); // TODO
        }
    }, [principal?.trialSecondsLeft]);

    const callManagerRef = useRef<TestCallManager | null>(null);

    const startPlayRingAudio = () => phoneCallingRef.current?.play()?.catch?.(() => {
    });
    const startPlayHangoutAudio = () => hangupAudioRef.current?.play()?.catch?.(() => {
    });

    const stopPlayingRingAudio = () => {
        if (phoneCallingRef.current) {
            phoneCallingRef.current.pause();
            phoneCallingRef.current.currentTime = 0;
        }
    }

    useEffect(() => {
        callManagerRef.current?.updateAudioInputDevice(selectedInputId);
    }, [selectedInputId]);

    useEffect(() => {
        callManagerRef.current?.updateAudioOutputDevice(selectedOutputId);
    }, [selectedOutputId]);

    useEffect(() => {
        console.log('CALL STATE CHANGED:', callState);
        switch (callState) {
            case "ready":
                break;
            case "starting":
                startPlayRingAudio()
                break;
            case "started":
                stopPlayingRingAudio();
                break;
            case "ended":
                stopPlayingRingAudio();
                startPlayHangoutAudio();
                break;
        }
    }, [callState]);

    // Create/refresh call manager when identity/devices change
    useEffect(() => {
        if (!property?._id || !principal?.id) return;

        // teardown older instance
        callManagerRef.current?.destroy();

        const mgr = new TestCallManager({
            propertyId: property._id,
            language: property.defaultLanguage,
            inputDeviceId: selectedInputId,
            outputDeviceId: selectedOutputId,
        });

        mgr.onCallStatusChange().subscribe(callStatus => {
            setCallState(callStatus);
        })
        mgr.onCurrentSpeakerChange().subscribe(val => {
            setSpeakingState(val);
        });
        mgr.onToolCalled().subscribe(({tool, args}) => {
            console.log('TOOL CALLED:', tool);
            switch (tool) {
                case 'end_call' :
                case 'END_SESSION':
                    mgr.endCall();
                    break;
                case 'REDIRECT':
                    mgr.endCall();
                    setCallWasRedirected(true);
                    break;
            }
        })

        mgr.onError().subscribe(val => {
            // toast.error(val as unknown as string)
            console.log(val);
        })


        callManagerRef.current = mgr;

        // reflect no-credit
        if ((principal.trialSecondsLeft ?? 0) === 0) {
            // setCallState("noCredit");
        }

        return () => {
            mgr.destroy();

            stopPlayingRingAudio();
        };
    }, []);

    // Clean up when tab is not active
    useEffect(() => {
        if (!isActive) {
            if (timerRef.current) {
                if (principal?.id && principal.trialSecondsLeft !== timeLeft) {
                    updateTrialSecondsLeft(timeLeft);
                }
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
            if (
                (callState === "started" || callState === "starting") &&
                callManagerRef.current
            ) {
                toast.info("Call ended");
                callManagerRef.current.endCall();
            }
        }
    }, [isActive]); // eslint-disable-line react-hooks/exhaustive-deps

    // Start/stop session timer based on call state
    useEffect(() => {
        if (callState === "ready" || callState === "ended") {
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
            if (principal?.id && principal.trialSecondsLeft !== timeLeft) {
                updateTrialSecondsLeft(timeLeft);
            }
        } else if (callState === "started" && !timerRef.current) {
            startSessionTimer();
        }
    }, [callState]); // eslint-disable-line react-hooks/exhaustive-deps

    const startSessionTimer = () => {
        return;
        if (!property) return;

        timerRef.current = setInterval(() => {
            setTimeLeft((prev) => {
                if (callState === "ready") return prev;

                const next = prev - 1;
                if (next > 0) return next;

                // time up
                if (timerRef.current) {
                    clearInterval(timerRef.current);
                    timerRef.current = null;
                }
                if (callManagerRef.current) {
                    callManagerRef.current.endCall();
                }
                toast.info("Call ended because of time limit");
                return 0;
            });
        }, 1000);
    };

    const formatTime = (seconds: number) => {
        seconds = Math.floor(seconds);
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    };

    const startCall = async () => {
        setCallWasRedirected(false);
        setCallState("starting");
        // ask for mic only on user gesture
        if (!hasMicPermission) {
            const ok = await requestMicPermission();
            if (!ok) return;
            // refresh devices (labels) if needed
            await enumerateAudioDevices();
        }
        // startPlayRingAudio();
        await callManagerRef.current?.startCall();
    };

    const endCall = async () => {
        setCallState("ended");
        await callManagerRef.current?.endCall();
    };

    const handleInputDeviceChange = (id: string) => {
        setSelectedInputId(id);
    };

    const handleOutputDeviceChange = (id: string) => {
        setSelectedOutputId(id);
    };

    return (
        <div className="flex justify-center p-2">
            <audio ref={hangupAudioRef} src={hangupSound} preload="auto"/>
            <audio ref={phoneCallingRef} src={phoneCalling} preload="auto"/>
            <audio ref={callBusyRef} src={callBusy} preload="auto"/>

            {/* Main Card */}
            <div className="bg-white rounded-2xl p-6 max-w-md w-full flex flex-col items-center space-y-6">
                <div className="bg-white rounded-xl shadow p-6 w-full max-w-md mx-auto text-center">
                    <div className="flex flex-col mb-16 items-center relative">
                        {speakingState}
                        {/* Image */}
                        <PropertyAvatarStatus
                            src={property.thumbnail?.url}
                            placeholderSrc={Constants.PROPERTY_IMAGE_PLACEHOLDER}
                            alt="Property Thumbnail"
                            callState={callState}
                        />

                        {/* Title & Status */}
                        <CallTitle
                            title={property.name}
                            callState={callState}
                        />

                        <p className="text-sm text-neutral-500">{property.address}</p>

                        {/* Time Left Badge */}
                        <div className="w-fit flex justify-center bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full mt-4">
                            <span>{t("propertyTest.freeTimeLeft")}: </span>
                            <span className="font-semibold ml-1">{formatTime(Math.max(0, timeLeft))}</span>
                        </div>
                    </div>


                    {/* Call Controls */}
                    <CallControls
                        callState={callState}
                        speakingState={speakingState}
                        onPreflightEnumerate={enumerateAudioDevices}
                        onStart={startCall}
                        onEnd={endCall}
                    />
                    <p className="text-sm text-neutral-500 mt-2">{t(buttonLabels[callState])}</p>
                    {callWasRedirected && <div className="w-full mt-4 text-sm bg-red-200 px-4 py-1 rounded">Redirect is only available in real phone calls</div>}
                </div>

                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-900">
                    <p className="font-semibold text-blue-600 mb-1">
                        {t("propertyTest.assistantActive")}
                    </p>
                    <p>{t("propertyTest.assistantActiveDescription")}</p>
                </div>
            </div>

            {/* Audio Selectors */}
            <div className="ml-6 py-6 space-y-4">
                <AudioInputSelector
                    devices={audioInputs}
                    value={selectedInputId}
                    onChange={handleInputDeviceChange}
                    disabled={audioDevicesLocked}
                    onRefresh={enumerateAudioDevices}
                />

                <AudioOutputSelector
                    devices={audioOutputs}
                    value={selectedOutputId}
                    onChange={handleOutputDeviceChange}
                    disabled={audioDevicesLocked}
                    onRefresh={enumerateAudioDevices}
                />
            </div>
        </div>
    );
};

export default PropertyTestTab;
