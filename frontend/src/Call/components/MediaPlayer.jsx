import React, { useEffect, useState, useRef } from "react";
import { Badge, Group, HoverCard, UnstyledButton } from "@mantine/core";
import { IconVolume, IconVolume2, IconPlayerPlayFilled, IconPlayerPauseFilled } from "@tabler/icons-react";
import WaveSurfer from "wavesurfer.js";

import "./MediaPlayer.css";

// The bottom player bar: one WaveSurfer for as long as the bar is on the page.
// Each call (and the silence clip) is loaded into that same instance; nothing
// is created or destroyed per call, and no plugins are used, so a page left
// open for hours holds only the call that is playing. The ticks where the
// radio source changes are drawn here, over the waveform.

const SILENCE_URL = "/silence.m4a";

const WAVE_OPTIONS = {
  height: 25,
  barWidth: 3,
  barGap: 3,
  barRadius: 6,
  waveColor: "#E81B39",
  autoplay: true,
};

// The source that is talking at `time`: the last one whose start has passed.
function sourceAt(srcList, time) {
  let index = 0;
  for (let i = 1; i < srcList.length; i++) {
    if (time > srcList[i].pos) index = i;
  }
  return index;
}

const MediaPlayer = (props) => {
  const { call, playSilence } = props;
  const [volume, setVolume] = useState(1);
  const [sourceIndex, setSourceIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playTime, setPlayTime] = useState(0);
  const [markers, setMarkers] = useState([]); // source changes, as % of the call's length

  const containerRef = useRef(null);
  const wsRef = useRef(null);
  // The silence clip keeps the page/audio session alive. It is never reported to the
  // parent as "playing", so it can't hold up a new live call.
  const silenceRef = useRef(false);
  const callIdRef = useRef(false);
  callIdRef.current = call ? call._id : false;
  // WaveSurfer's handlers are registered once, so they read the latest call and
  // callbacks from here.
  const latest = useRef({});
  latest.current = { call, props };

  const reportFailure = (err) => {
    if (silenceRef.current) return; // the silence clip is allowed to fail quietly
    if (err && err.name === "AbortError") return; // a newer load replaced this one
    console.log("Playback error: " + (err && err.message ? err.message : err));
    setIsPlaying(false);
    const { onFailed } = latest.current.props;
    onFailed && onFailed(err);
  };

  // Create the one WaveSurfer, and destroy it when the bar leaves the page.
  useEffect(() => {
    const ws = WaveSurfer.create({ ...WAVE_OPTIONS, container: containerRef.current });
    wsRef.current = ws;

    const onReady = () => {
      setIsPlaying(false);
      if (silenceRef.current) {
        setMarkers([]);
        Promise.resolve(ws.play()).catch(() => {});
        return;
      }
      const { call } = latest.current;
      const duration = ws.getDuration();
      setMarkers(call && duration > 0
        ? call.srcList.filter((src) => src.pos >= 0 && src.pos < duration).map((src) => (src.pos / duration) * 100)
        : []);
      // Start the call ourselves so a rejected play() (autoplay blocked, bad media) is visible.
      // The media element's own 'error' event is forwarded by wavesurfer as its 'error' event.
      const forCallId = callIdRef.current;
      try {
        const played = ws.play();
        if (played && played.catch) {
          played.catch((err) => {
            if (callIdRef.current !== forCallId) return; // stale: another call is loaded now
            if (err && err.name === "AbortError") return;
            if (err && err.name === "NotAllowedError") {
              setIsPlaying(false);
              const { onAutoplayBlocked } = latest.current.props;
              onAutoplayBlocked && onAutoplayBlocked();
            } else {
              reportFailure(err);
            }
          });
        }
      } catch (err) {
        reportFailure(err);
      }
    };

    const onPlay = () => {
      if (silenceRef.current) return; // silence doesn't count as playing
      setIsPlaying(true);
      latest.current.props.onPlayPause(true);
    };

    // The media element also fires 'pause' when a call plays to the end; `ended` tells
    // that apart from a real pause (the button, headphones, the lock screen).
    const onPause = () => {
      if (silenceRef.current) return;
      setIsPlaying(false);
      const media = ws.getMediaElement();
      latest.current.props.onPlayPause(false, { ended: Boolean(media && media.ended) });
    };

    const onProgress = () => {
      if (silenceRef.current || !ws.isPlaying()) return;
      const { call, props } = latest.current;
      const currentTime = ws.getCurrentTime();
      props.onProgress && props.onProgress();
      setIsPlaying(true);
      if (call) setSourceIndex(sourceAt(call.srcList, currentTime));
      setPlayTime(Math.floor(currentTime));
    };

    const unsubscribe = [
      ws.on("ready", onReady),
      ws.on("play", onPlay),
      ws.on("pause", onPause),
      ws.on("audioprocess", onProgress),
      ws.on("finish", () => { const { onEnded } = latest.current.props; onEnded && onEnded(); }),
      ws.on("error", (err) => reportFailure(err)),
    ];
    return () => {
      unsubscribe.forEach((un) => un());
      ws.destroy();
      wsRef.current = null;
    };
  }, []);

  // Load each new call into the same WaveSurfer.
  const callUrl = call ? call.url : null;
  useEffect(() => {
    silenceRef.current = false; // a real call replaces whatever silence was playing
    setSourceIndex(0);
    setPlayTime(0);
    setMarkers([]);
    if (callUrl && wsRef.current) {
      // failures arrive through the 'error' event as well; don't report them twice
      Promise.resolve(wsRef.current.load(callUrl)).catch(() => {});
    }
  }, [callUrl, call && call._id]);

  // The call page asks for silence between calls to keep the audio session alive.
  useEffect(() => {
    setSourceIndex(0);
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: "Waiting for Call...",
        album: "OpenMHz",
        artwork: [
          { src: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
          { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "/android-chrome-192x192.png", sizes: "512x512", type: "image/png" },
        ],
      });
    }
    if (playSilence > 0 && wsRef.current) {
      silenceRef.current = true;
      setMarkers([]);
      Promise.resolve(wsRef.current.load(SILENCE_URL)).catch(() => {});
    }
  }, [playSilence]);

  useEffect(() => {
    if (wsRef.current) wsRef.current.setVolume(volume);
  }, [volume]);

  const onPlayPause = () => {
    const ws = wsRef.current;
    if (!ws) return;
    if (ws.isPlaying()) {
      ws.pause();
    } else {
      // a user tap is the gesture the browser wants; swallow aborts from a racing load
      Promise.resolve(ws.play()).catch(() => {});
    }
  };

  let sourceId = "-";
  let sourceTag = "";
  if (call && call.srcList.length > sourceIndex) {
    const src = call.srcList[sourceIndex];
    sourceId = src.src;
    if (src.tag !== undefined && src.tag !== null && src.tag !== "") {
      sourceTag = src.tag;
    }
  }

  return (
    <div className="mediaplayer-container">

      <div className="icon-button-item desktop-only" >
        <HoverCard position="top" withArrow shadow="md" openDelay={50} closeDelay={150}>
          <HoverCard.Target>
            <UnstyledButton className="volume-button" aria-label="Volume"><IconVolume size={15} stroke={2.5} aria-hidden /></UnstyledButton>
          </HoverCard.Target>
          <HoverCard.Dropdown>
            <Group gap={0} wrap="nowrap">
              <IconVolume2 size={15} stroke={2.5} className="volume-icon" aria-hidden />
              <input
                className="volume-slider"
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={volume}
                aria-label="Volume"
                onChange={event => {
                  setVolume(event.target.valueAsNumber)
                }}
              />
              <IconVolume size={15} stroke={2.5} className="volume-icon" aria-hidden />
            </Group>
          </HoverCard.Dropdown>
        </HoverCard>
      </div>

      <UnstyledButton className="icon-button-item" onClick={onPlayPause} aria-label={isPlaying ? "Pause" : "Play"}>
        {
          isPlaying
            ? (<IconPlayerPauseFilled size={18} aria-hidden />)
            : (<IconPlayerPlayFilled size={18} aria-hidden />)
        }
      </UnstyledButton>

      <div className="mediaplayer-item">
        <div className="waveform">
          <div ref={containerRef} />
          {markers.map((left, i) => (
            <span key={i} className="waveform-marker" style={{ left: left + "%" }} aria-hidden />
          ))}
        </div>
      </div>

      <div className="label-item">
        <Group gap={5} justify="center" wrap="nowrap">
          <Badge className="player-label" color="#1b1c1d" radius="sm" tt="none" size="md">
            {playTime}
            Sec
          </Badge>
          <Badge className="player-label desktop-only tag-label" color="#1b1c1d" radius="sm" tt="none" size="md">
            {sourceTag !== "" ? sourceTag : sourceId}
          </Badge>
        </Group>

      </div>
    </div>
  )
}

export default MediaPlayer;
