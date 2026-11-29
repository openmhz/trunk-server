import React, { useMemo, useEffect } from "react";
import { useCallLink } from "./CallLinks";
import { skipToken } from '@reduxjs/toolkit/query'
import { useGetSystemsQuery, useGetTalkgroupsQuery } from '../../features/api/apiSlice'
import {  useParams } from 'react-router-dom';
import { Divider, Title } from "@mantine/core";
import { IconAlertTriangle, IconClockFilled, IconCalendar, IconCube, IconArrowsExchange, IconDownload, IconAt } from "@tabler/icons-react";
import "../CallPlayer.css";

// ----------------------------------------------------
function CallInfoPane(props) {


  let srcList = "";
  let callLength = "-";
  let callFreq = "-";
  let callDate = "-";
  let callTime = "-";
  let talkgroupNum = "-";
  let patches = [];
  let patchString = "";
  let header = "Call Info"
  let title = ""
  let callEmergnecy = (<> </>);
  const currentCall = props.call ? props.call : false;
  const { callLink, callDownload, callTweet } = useCallLink(props.call)
  const { data: allSystems, isSuccess } = useGetSystemsQuery();
  let { shortName } = useParams();
  if (!shortName && currentCall) {
    shortName = currentCall.shortName;
  }

  const { data: talkgroupsData, isSuccess: isTalkgroupsSuccess } = useGetTalkgroupsQuery(shortName ? shortName : skipToken);

  if (currentCall) {
    if ((talkgroupsData) && talkgroupsData.talkgroups[currentCall.talkgroupNum]) {
      header = talkgroupsData.talkgroups[currentCall.talkgroupNum].description;
      title = talkgroupsData.talkgroups[currentCall.talkgroupNum].description;
    } else {
      title = `TG: ${currentCall.talkgroupNum}`;
    }
    const time = new Date(currentCall.time);
    callTime = time.toLocaleTimeString();
    callDate = time.toLocaleDateString();
    if (currentCall.freq) {
      const freq = currentCall.freq / 1000000;
      callFreq = Math.round(freq * 1000) / 1000;
    }
    srcList = currentCall.srcList.map((source, index) => <span key={index}>{source.src}[{source.pos}] {source.tag ? "(" + source.tag + ")" : ""}</span>);
    callLength = currentCall.len;
    talkgroupNum = currentCall.talkgroupNum;
    patches = currentCall.patches;

    if (currentCall.emergency) {
      callEmergnecy = (<div><IconAlertTriangle size={14} stroke={2.5} color="#db2828" aria-hidden style={{ verticalAlign: "-2px" }} /> Emergency </div>)
    }
    
    if(patches && (patches.length > 1)) {
      patchString = patches.join(", ");
    }
    else{
      patchString = "No Patches";
    }

  }
  let system = false;
  if (allSystems) {
    system =  allSystems.systems.find((system) => system.shortName === shortName)
  } 

/*
  let system = useMemo(() => {
    if (allSystems) {
      return allSystems.systems.find((system) => system.shortName === currentCall.shortName)
    } else {
      return false;
    }
  }, [allSystems, currentCall.shortName])*/

  useEffect(() => {
    // When audio starts playing...
    if ('mediaSession' in navigator) {

      navigator.mediaSession.metadata = new MediaMetadata({
        title: title,
        album: 'OpenMHz',
        artist: system ? system.name : "",
        artwork: [
          { src: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
          { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/android-chrome-192x192.png', sizes: '512x512', type: 'image/png' },
        ]
      });
    }
  }, [currentCall])




  return (
    <>
      <Title order={1} className="header">{header}</Title>
      {callEmergnecy}
      <div className="call-info__sources">
        {srcList}
      </div>
      <Divider color="rgba(34, 36, 38, 0.15)" my={14} />
      <div className="call-info__stats">
        <div className="call-info__stat">
          <div className="call-info__stat-label">Seconds</div>
          <div className="call-info__stat-value">{callLength}</div>
        </div>
        <div className="call-info__stat">
          <div className="call-info__stat-label">Talkgroup</div>
          <div className="call-info__stat-value">{talkgroupNum}</div>
        </div>
      </div>
      <div className="call-info__list">
        <div>
          <IconClockFilled size={14} aria-hidden />
          <div>
            {callTime}
          </div>
        </div>
        <div>
          <IconCalendar size={14} stroke={2.25} aria-hidden />
          <div>
            {callDate}
          </div>
        </div>
        <div>
          <IconCube size={14} stroke={2.25} aria-hidden />
          <div>
            {callFreq} MHz
          </div>
        </div>
        <div>
          <IconArrowsExchange size={14} stroke={2.25} aria-hidden />
          <div>
            {patchString}
          </div>
        </div>
      </div>
      <Divider color="rgba(34, 36, 38, 0.15)" my={11} />
      <div className="call-info__links">
        <a href={callDownload}><IconDownload size={15} stroke={2.5} aria-hidden />Download</a>
        <a href={callLink}><IconAt size={15} stroke={2.5} aria-hidden />Link</a>
      </div>
    </>
  );
}

export default CallInfoPane;
