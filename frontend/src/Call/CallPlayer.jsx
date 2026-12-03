import React, { useEffect, useState, useRef, useCallback } from "react";
import { useParams } from 'react-router-dom';
import MediaPlayer from "./components/MediaPlayer";
import SupportModal from "../Common/SupportModal";
import CallInfo from "./components/CallInfo";
import StarUndo from "./components/StarUndo";
import ListCalls from "./components/ListCalls";
import { useSelector, useDispatch } from 'react-redux'
import { useGetTalkgroupsQuery } from '../features/api/apiSlice'
import { playedCall, failedCall } from "../features/calls/callsSlice";
import { setCurrentCallId } from "../features/callPlayer/callPlayerSlice";
import { planNext, isLateArrival, pendingLateIds, isPlaybackStalled } from "./playback";
import { useInView } from 'react-intersection-observer';
import { Alert, Container, Group, UnstyledButton } from "@mantine/core";
import { IconCornerRightUp, IconDownload, IconAt, IconPlayerPlayFilled } from "@tabler/icons-react";
import queryString from '../query-string';
import { useCallLink } from "./components/CallLinks";
import "./CallPlayer.css";


// ----------------------------------------------------
function CallPlayer(props) {

  const { shortName } = useParams();
  const system = props.system;
  const selectCallId = props.selectCallId;
  const callsData = props.callsData;
  const handleNewer = props.handleNewer;
  const handleOlder = props.handleOlder;
  const { ref: loadOlderRef, inView: loadOlderInView } = useInView({
    /* Optional options */
    threshold: 0.5
  });
  const { ref: loadNewerRef, inView: loadNewerInView } = useInView({
    /* Optional options */
    threshold: 0.5
  });

  const backgroundAutoplay = useSelector((state) => state.callPlayer.backgroundAutoplay);
  const { data: talkgroupsData, isSuccess: isTalkgroupsSuccess } = useGetTalkgroupsQuery(shortName);
  const [statusVisible, setStatusVisible] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  const [currentCall, setCurrentCall] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [silenceCount, setSilenceCount] = useState(0);
  const [needsTap, setNeedsTap] = useState(false); // autoplay was blocked by the browser
  const [selectedInitialCall, setSelectedInitialCall] = useState(false);
  const { callLink, callDownload, callTweet } = useCallLink(currentCall)

  const dispatch = useDispatch();
  const stickyRef = useRef(); // lets us get the Y Scroll offset for the Call List
  const positionRef = useRef(); // lets us get the Y Scroll offset for the Call List
  const startedAtRef = useRef(0);       // when the current call was started
  const lastProgressRef = useRef(0);    // last time its audio advanced
  const attemptRef = useRef(0);         // increments for every call we start
  const failedAttemptRef = useRef(-1);  // attempt that was already reported as failed
  const lateIdsRef = useRef([]);        // live calls that started before the call playing when they arrived
  const resumeIdRef = useRef(null);     // call to carry on from once the late calls have played
  const userPausedRef = useRef(false);  // paused by the user (not just finished): new live calls wait

  let currentCallId = false;

  if (currentCall) {
    currentCallId = currentCall._id;
  }

  // Start playing a call. Every path that changes the current call goes through here.
  const startCall = useCallback((call) => {
    attemptRef.current += 1;
    startedAtRef.current = Date.now();
    lastProgressRef.current = 0;
    userPausedRef.current = false;
    setCurrentCall(call);
    dispatch(setCurrentCallId(call._id));
    dispatch(playedCall(call._id));
    setIsPlaying(true);
  }, [dispatch]);

  // Forget queued late calls and the resume point.
  const clearLateQueue = () => {
    lateIdsRef.current = [];
    resumeIdRef.current = null;
  }

  // The user picked a call, so they have left the live flow: autoplay continues from their pick.
  const playCall = useCallback((data) => {
    clearLateQueue();
    startCall(data.call);
  }, [startCall]);

  // Next call for autoplay: queued late calls first, then the next newer call.
  const nextCallId = (fromId) => {
    lateIdsRef.current = pendingLateIds(lateIdsRef.current, callsData.entities);
    const plan = planNext({ ids: callsData.ids, entities: callsData.entities, currentId: fromId, lateIds: lateIdsRef.current, resumeId: resumeIdRef.current });
    resumeIdRef.current = plan.resumeId;
    return plan.nextId;
  }

  useEffect(() => () => {
    dispatch(setCurrentCallId(false));
  }, []);

  const handlePlayPause = (playing, info) => {
    setIsPlaying(playing);
    userPausedRef.current = !playing && !(info && info.ended);
    if (playing) {
      setNeedsTap(false);
      lastProgressRef.current = Date.now();
    }
  }

  const handleProgress = () => {
    lastProgressRef.current = Date.now();
  }

  const handleAutoPlay = (currentAutoPlay) => {
    if (currentAutoPlay) clearLateQueue();
    setAutoPlay(!currentAutoPlay);
  }

  // The browser refused to start audio without a user gesture: don't pretend to be playing.
  const handleAutoplayBlocked = () => {
    setIsPlaying(false);
    setNeedsTap(true);
  }

  // Audio failed to load/decode/play, or stalled: mark it, then move on to the next call.
  const handleCallFailed = () => {
    if (!currentCallId) return;
    if (failedAttemptRef.current === attemptRef.current) return; // already handled
    failedAttemptRef.current = attemptRef.current;
    console.log("Call failed, skipping: " + currentCallId);
    dispatch(failedCall(currentCallId));
    setIsPlaying(false);
    if (callsData && autoPlay) {
      const nextId = nextCallId(currentCallId);
      if (nextId) startCall(callsData.entities[nextId]);
    }
  }

  // Watchdog: a call that is "playing" but makes no progress for its length + 10s has failed.
  const handleCallFailedRef = useRef(handleCallFailed);
  handleCallFailedRef.current = handleCallFailed;
  const currentLen = currentCall ? currentCall.len : 0;
  useEffect(() => {
    if (!isPlaying || !currentCallId) return;
    const timer = setInterval(() => {
      if (isPlaybackStalled({
        isPlaying: true,
        startedAt: startedAtRef.current,
        lastProgressAt: lastProgressRef.current,
        now: Date.now(),
        lengthSec: currentLen
      })) {
        handleCallFailedRef.current();
      }
    }, 2000);
    return () => clearInterval(timer);
  }, [isPlaying, currentCallId, currentLen]);

  /* This function gets called whenever the currently playing call ends.*/

  const callEnded = () => {
    if (callsData) {
      if (autoPlay) {
        const nextId = nextCallId(currentCallId);
        if (nextId) {
          console.log("Autoplaying next call: " + nextId);
          startCall(callsData.entities[nextId]);
        } else if (backgroundAutoplay) {
          // there are no more calls to play, but we want to keep playing something so the webpage is not put to sleep, so we play silence!
          // The silence is not counted as "playing", so a new live call is never held up by it.
          setIsPlaying(false);
          setSilenceCount(silenceCount + 1);
        } else {
          // there are no more calls to play and backgroundAutoplay is disabled
          setIsPlaying(false);
        }
      } else {
        setIsPlaying(false);
      }
    } else {
      console.log("Somehow called, callEnded() but callsData was false");
    }
  }

  useEffect(() => {
    if (loadNewerInView && callsData && (callsData.ids.length > 0)) {
      handleNewer();
    }
  }, [loadNewerInView]);


  useEffect(() => {
    if (loadOlderInView && callsData && (callsData.ids.length > 0)) {
      handleOlder();
    }
  }, [loadOlderInView]);

  // This handles when a Call is specified in the URI
  useEffect(() => {
    if (props.initialCallId && callsData) {
      const call = callsData.entities[props.initialCallId];
      if (call && !selectedInitialCall) {
        const time = new Date(call.time);

        console.log("Playing Initial Call: " + call._id + " Start Time: " + time.toLocaleTimeString());
        setSelectedInitialCall(true); // signals that it has selected the initial call - you only want to do this once
        startCall(call);
      }
    }
  }, [props.initialCallId, callsData])

  // Triggered when a new call is selected in the parent component.
  // This happens when a new call comes over the socket
  // When a call is set to CurrentCall, it will automatically start playing
  // we should only set the selectCallId to be the current call when AutoPlay is selected
  // and when there isn't another call already playing.
  // A call that started before the one being listened to is "late": walking newer would
  // skip it, so it is queued (or, when idle, played) and autoplay then resumes where it was.
  useEffect(() => {
    console.log("New selected call: " + selectCallId + " IsPlaying: " + isPlaying + " autoPlay: " + autoPlay);
    if (!selectCallId || !callsData || !autoPlay) return;
    const call = callsData.entities[selectCallId];
    if (!call) return;
    const listeningTo = (resumeIdRef.current && callsData.entities[resumeIdRef.current]) || currentCall;
    const late = isLateArrival(call, listeningTo);
    // A paused call stays paused: a new live call doesn't take over, and autoplay
    // carries on from the paused call when the user resumes it.
    if (!isPlaying && !userPausedRef.current) {
      const time = new Date(call.time);
      console.log("Playing Selected Call: " + call._id + " Start Time: " + time.toLocaleTimeString());
      if (late && !resumeIdRef.current) resumeIdRef.current = currentCall._id;
      startCall(call);
    } else if (late && !lateIdsRef.current.includes(call._id)) {
      console.log("Queued late call: " + call._id);
      lateIdsRef.current = [...lateIdsRef.current, call._id];
    }
  }, [selectCallId])

  useEffect(() => {
    if (system && system.status && system.status.length > 0) {
      setStatusVisible(true);
    }
  }, [system])

  useEffect(() => {
    const requestWakeLock = async () => {
      try {
        const wakeLock = await navigator.wakeLock.request("screen");
      } catch (err) {
        // the wake lock request fails - usually system related, such being low on battery
        console.log(`${err.name}, ${err.message}`);
      }
    };
    
    requestWakeLock();
  }, []);

  const handleStatusDismiss = () => {
    setStatusVisible(false);
  }

  let autoplayClassName = "button-item";
  if (autoPlay) {
    autoplayClassName += " active";
  }
  return (
    <div ref={positionRef}>
      <Container className="main container" px={0}>
        {statusVisible &&
          <div className="calls-status">
            <Alert color="yellow" withCloseButton closeButtonLabel="Dismiss" onClose={handleStatusDismiss} title="System Status">{system.status}</Alert>
          </div>
        }
        <div className="calls-list" style={{ minHeight: '100vh' }} >
          <div ref={loadNewerRef} />
          <ListCalls callsData={callsData} activeCallId={currentCallId} talkgroups={talkgroupsData ? talkgroupsData.talkgroups : false} playCall={playCall} />
          <div ref={loadOlderRef} style={{ height: 50 }} />
        </div>
        <div className="calls-rail desktop-only">
          <CallInfo call={currentCall} />
        </div>
      </Container>

      <StarUndo talkgroups={talkgroupsData ? talkgroupsData.talkgroups : false} />
      {needsTap &&
        <div style={{ position: 'fixed', bottom: 63, left: 0, right: 0, textAlign: 'center', zIndex: 1000, pointerEvents: 'none' }}>
          <Alert color="blue" display="inline-block" py={10} px={21}>
            <Group gap={6} wrap="nowrap"><IconPlayerPlayFilled size={14} aria-hidden /> Tap play to start listening</Group>
          </Alert>
        </div>
      }
      <div className="player-bar">
        <div className="item-container">
          <UnstyledButton className={autoplayClassName} onClick={() => handleAutoPlay(autoPlay)} aria-label="Autoplay" aria-pressed={autoPlay}><IconCornerRightUp size={16} stroke={2.5} aria-hidden /><span className="desktop-only">Autoplay</span></UnstyledButton>
          <div className="mediaplayer">
            <MediaPlayer call={currentCall} playSilence={silenceCount} onEnded={callEnded} onPlayPause={handlePlayPause} onFailed={handleCallFailed} onAutoplayBlocked={handleAutoplayBlocked} onProgress={handleProgress} />
          </div>
          <div className="link-item desktop-only" >
            <a href={callDownload}><IconDownload size={16} stroke={2.5} aria-hidden />Download</a>
          </div>
          <div className="link-item desktop-only">
            <a href={callLink}><IconAt size={16} stroke={2.5} aria-hidden />Link</a>
          </div>
        </div>
      </div>
    </div>
  );
}


export default CallPlayer;
