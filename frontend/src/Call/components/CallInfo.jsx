import React, { useState } from "react";
import { useDispatch } from 'react-redux'
import { useCallLink } from "./CallLinks";
import { useGetGroupsQuery, useGetTalkgroupsQuery } from '../../features/api/apiSlice'
import { Link, useLocation, useParams, useNavigate } from 'react-router-dom';
import { Tabs } from "@mantine/core";
import { IconInfoCircle, IconList } from "@tabler/icons-react";
import PlaylistBuilder from "./PlaylistBuilder"
import CallInfoPane from "./CallInfoPane"
import { setBuildingPlaylist } from '../../features/callPlayer/callPlayerSlice';
// ----------------------------------------------------
function CallInfo(props) {
  const { shortName } = useParams();
  const { data: talkgroupsData, isSuccess: isTalkgroupsSuccess } = useGetTalkgroupsQuery(shortName);
  const dispatch = useDispatch();

  let srcList = "";
  let callLength = "-";
  let callFreq = "-";
  let callDate = "-";
  let callTime = "-";
  let talkgroupNum = "-";
  let header = "Call Info"

  if (props.call) {
    const currentCall = props.call;
    if ((talkgroupsData) && talkgroupsData.talkgroups[currentCall.talkgroupNum]) {
      header = talkgroupsData.talkgroups[currentCall.talkgroupNum].description;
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

  }
  const { callLink, callDownload, callTweet } = useCallLink(props.call)
  const [activeTab, setActiveTab] = useState(0);
  const handleTabChange = (e, data) => { 
    if (data.activeIndex == 1) {
      dispatch(setBuildingPlaylist(true));
    } else {
      dispatch(setBuildingPlaylist(false));
    }
    setActiveTab(data.activeIndex);
  }

  return (
    <div>
      <Tabs unstyled keepMounted={false} value={activeTab == 1 ? 'list' : 'info'}
        onChange={(value) => handleTabChange(null, { activeIndex: value === 'list' ? 1 : 0 })}>
        <Tabs.List className="two-item-menu two-item-menu--top">
          <Tabs.Tab value="info" className="two-item-menu__item" leftSection={<IconInfoCircle size={15} stroke={2.5} aria-hidden />}>Call Info</Tabs.Tab>
          <Tabs.Tab value="list" className="two-item-menu__item" leftSection={<IconList size={15} stroke={2.5} aria-hidden />}>Create Event</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="info">
          <div className="call-info-pane">
            <CallInfoPane call={props.call} />
          </div>
        </Tabs.Panel>
        <Tabs.Panel value="list">
          <PlaylistBuilder />
        </Tabs.Panel>
      </Tabs>
    </div>
  );
}

export default CallInfo;
