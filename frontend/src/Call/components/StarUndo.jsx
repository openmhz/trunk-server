import React, { useEffect } from "react";
import { Alert, Button, Group } from "@mantine/core";
import { IconStarFilled } from "@tabler/icons-react";
import { useDispatch, useSelector } from 'react-redux'
import { removeStar, dismissRecentStar } from "../../features/calls/callsSlice";

// How long the "Starred … Undo" notice stays up after starring a call.
export const STAR_UNDO_MS = 8000;

// After starring a call, briefly show which call it was with an Undo button. Rows move
// while calls play, so a tap can land on the wrong call and the row may be gone before
// it is noticed; this lets the star be taken back without finding the row again.
const StarUndo = ({ talkgroups }) => {
  const recentStar = useSelector((state) => state.calls.recentStar);
  const dispatch = useDispatch();

  const seq = recentStar ? recentStar.seq : 0;
  useEffect(() => {
    if (!seq) return;
    const timer = setTimeout(() => dispatch(dismissRecentStar()), STAR_UNDO_MS);
    return () => clearTimeout(timer);
  }, [seq, dispatch]);

  if (!recentStar) return null;

  const tg = talkgroups && talkgroups[recentStar.talkgroupNum];
  const name = tg ? tg.description : recentStar.talkgroupNum;
  const time = new Date(recentStar.time).toLocaleTimeString();

  const handleUndo = () => {
    dispatch(removeStar(recentStar.id));
    dispatch(dismissRecentStar());
  }

  return (
    <div style={{ position: 'fixed', bottom: 63, left: 0, right: 0, textAlign: 'center', zIndex: 1001, pointerEvents: 'none' }}>
      <Alert color="yellow" display="inline-block" py={8} px={16} style={{ pointerEvents: 'auto' }} role="status">
        <Group gap={10} wrap="nowrap">
          <IconStarFilled size={14} color="#fbbd08" aria-hidden />
          <span>Starred {name} · {time}</span>
          <Button size="compact-sm" variant="default" onClick={handleUndo}>Undo</Button>
        </Group>
      </Alert>
    </div>
  );
}

export default StarUndo;
