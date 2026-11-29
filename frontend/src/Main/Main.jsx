import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link, useNavigate } from 'react-router-dom'
import SystemCard from "../System/SystemCard";
import SupportModal from "../Common/SupportModal";
import "./Main.css";
import { useMediaQuery } from "@mantine/hooks";
import {
  Button,
  Container,
  Divider,
  Drawer,
  ActionIcon,
  Box,
  Group,
  Stack,
  Text,
  Title,
  Loader,
  SimpleGrid,
} from '@mantine/core'
import {
  IconMenu2,
  IconHeadphones,
  IconArrowRight,
  IconHeartFilled,
  IconMicrophone2,
  IconBrandApple,
  IconVolume,
  IconListDetails,
  IconCalendarCheck,
  IconRocket,
} from '@tabler/icons-react'
import { AreaClosed, Line, Bar } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { GridRows, GridColumns } from '@visx/grid';
import { scaleTime, scaleLinear } from '@visx/scale';
import {  Tooltip, TooltipWithBounds, defaultStyles } from '@visx/tooltip';
import { useTooltip, useTooltipInPortal } from '@visx/tooltip';
import { localPoint } from '@visx/event';
import { LinearGradient } from '@visx/gradient';
import { max, extent, bisector } from 'd3-array';
import { timeFormat } from 'd3-time-format';
import {  AxisLeft } from '@visx/axis';
import { useGetSystemsQuery, useGetSiteStatsQuery } from "../features/api/apiSlice";

/* Neither Semantic UI nor Mantine offer a ready-made responsive navbar; the page picks the desktop or mobile layout by width. */

const HomepageHeading = ({ mobile }) => (
  <Container size={700} style={{ paddingBottom: '0px' }} >
    <Title
      order={1}
      className="header"
      style={{
        fontSize: mobile ? 28 : 56,
        lineHeight: 1.28,
        color: "#FFF",
        fontWeight: 'normal',
        marginBottom: 0,
        marginTop: mobile ? 42 : 0,
      }}
    >Share the Air</Title>
    <Title
      order={2}
      className="header"
      style={{
        fontSize: mobile ? 21 : 23.8,
        lineHeight: 1.28,
        color: "#FFF",
        fontWeight: 'normal',
        marginTop: mobile ? 10.5 : 32,
        marginBottom: mobile ? 10.5 : 0,
      }}
    >Listen to Police and Fire radio from across the US</Title>
  </Container>
)

/*
General flow:

- componentDidMount(): it will call fetchSystem() this will perform an HTTP request if Systems does not exist, and then add System to Props
*/

const DesktopContainer = (props) => {
  const { children } = props

  return (
    <>
      <div className="relative">
        <div className="static-gradient blue absolute z-0" >
          <div className="static-gradient-bg absolute z-5"></div>
        </div>
        <div className="hero-segment" style={{ height: '400px' }}>
          <nav className="hero-menu">
            <Container className="hero-menu__inner">
              <div className="hero-menu__item hero-menu__brand">{process.env.REACT_APP_SITE_NAME}</div>
              <Link to="/systems" className="hero-menu__item">Listen</Link>
              <Link to="/events" className="hero-menu__item">Events</Link>
              <Link to="/about" className="hero-menu__item">About</Link>
              <a href={`${process.env.REACT_APP_ACCOUNT_SERVER}/register`} className="hero-menu__item">Contribute</a>
            </Container>
          </nav>
          <HomepageHeading />
        </div>
      </div>

      {children}
    </>
  )
}

const MobileContainer = (props) => {

  const [sidebarOpened, setSidebarOpened] = useState(false);

  const handleToggle = () => setSidebarOpened(!sidebarOpened)

  const { children } = props

  return (
    <div style={{ minHeight: '100vh' }}>
      <Drawer opened={sidebarOpened} onClose={() => setSidebarOpened(false)} position="left" size={260}
        withCloseButton={false} padding={0} id="menu-bar"
        styles={{ content: { backgroundColor: '#365474' } }}>
        <nav className="mobile-menu">
          <div className="mobile-menu__item mobile-menu__item--active">Home</div>
          <div className="mobile-menu__item"><Link to="/systems">Systems</Link></div>
          <div className="mobile-menu__item"><Link to="/about">About</Link></div>
          <div className="mobile-menu__item"><a href={`${process.env.REACT_APP_ACCOUNT_SERVER}/register`}>Contribute</a></div>
        </nav>
      </Drawer>

      <div className='relative'>
        <div className="static-gradient blue absolute z-0">
          <div className="static-gradient-bg absolute"></div>
        </div>
        <div className="hero-segment" style={{ minHeight: 350, height: '300px' }}>
          <Container>
            <Group gap={0} className="hero-menu__inner" wrap="nowrap">
              <ActionIcon variant="transparent" color="white" size={44} radius={0} onClick={handleToggle} aria-label="Open menu">
                <IconMenu2 size={20} aria-hidden />
              </ActionIcon>
              <div className="hero-menu__item hero-menu__brand">{process.env.REACT_APP_SITE_NAME}</div>
            </Group>
          </Container>
          <HomepageHeading mobile />
        </div>
      </div>
      {children}
    </div>
  )
}

const ResponsiveContainer = ({ children }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)', true, { getInitialValueInEffect: false });
  return (
    <div>
      {isDesktop
        ? <DesktopContainer>{children}</DesktopContainer>
        : <MobileContainer>{children}</MobileContainer>}
    </div>
  )
}

const BetterSiteStatsChart = ({siteStats}) => {
  //const props = {data};

  const background = '#9f0000'; //'#3b6978';
  const background2 = '#9f0000'; //'#204051';
  const accentColor = '#edffea';
  const accentColorDark = '#ff7543'; //#75daad';
  const tooltipStyles = {
    ...defaultStyles,
    background,
    border: '1px solid white',
    color: 'white',
};
const formatDate = timeFormat("%b %d, %H:%MM");
// accessors
const getDate = (d) => {
  return d.x;
}
const getCallActivity = (d) => {
  return parseInt(d.y);
}
const {
  tooltipData,
  tooltipLeft,
  tooltipTop,
  tooltipOpen,
  showTooltip,
  hideTooltip,
} = useTooltip();

  const width = 500;
  const height = 250;
  const { containerRef, TooltipInPortal } = useTooltipInPortal({
    // use TooltipWithBounds
    detectBounds: true,
    // when tooltip containers are scrolled, this will correctly update the Tooltip position
    scroll: true,
})
  const bisectDate = bisector((d) => d.x).left;

  const getMouseData = (event) => {
    const coords = localPoint(event.target.ownerSVGElement, event);
    const { x } = coords;

    const x0 = dateScale.invert(x);
    const index = bisectDate(calls, x0, 1);
    const d0 = calls[index - 1];
    const d1 = calls[index];
    let d = d0;
    if (d1 && getDate(d1)) {
        d = x0.valueOf() - getDate(d0).valueOf() > getDate(d1).valueOf() - x0.valueOf() ? d1 : d0;
    }

    return { data: d, coords }
}

const handleMouseOver = (event, datum) => {
    const { coords, data } = getMouseData(event);
    showTooltip({
        tooltipLeft: coords.x,
        tooltipTop: callActivityScale(getCallActivity(data)),
        tooltipData: data
    });
};
  // bounds
  const margin = { top: 10, right: 0, bottom: 0, left: 25 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const calls = useMemo(
      () => {
              let callTotals = []; 
              const now = new Date();
              var MS_PER_MINUTE = 60000;
          
              for (let j = 0; j < siteStats.length; j++) {
                  let spotsBack = siteStats.length - j;
                  let time = new Date(now - spotsBack * 15 * MS_PER_MINUTE);
                  callTotals.push({ y: siteStats[j], x: time });
              }
              callTotals.sort((a,b) => a.x-b.x);
              return callTotals
          
          


      }, [siteStats]
  );
  const dateScale = useMemo(
      () =>
          scaleTime({
              range: [margin.left, innerWidth + margin.left],
              domain: extent(calls, getDate),
          }),
      [innerWidth, margin.left, calls],
  );

  const callActivityScale = useMemo(
      () => {
          return scaleLinear({
              range: [innerHeight + margin.top, margin.top],
              domain: [0, (max(calls, getCallActivity) || 0)], // + innerHeight / 3],
              nice: true,
          })
      },
      [margin.top, innerHeight, calls],
  );

  return (
      // Set `ref={containerRef}` on the element corresponding to the coordinate system that
      // `left/top` (passed to `TooltipInPortal`) are relative to.

           <div style={{position: 'relative'}}>
          <svg ref={containerRef} width={width} height={height} >
              
              <rect
                  x={margin.left}
                  y={0}
                  width={width-margin.left-margin.right}
                  height={height}
                  fill="url(#area-background-gradient)"
                  rx={14}
              />

              <LinearGradient id="area-background-gradient" from={background} to={background2} />
              <LinearGradient id="area-gradient" from={accentColor} to={accentColor} toOpacity={0.1} />
              <GridRows
                  left={margin.left}
                  scale={callActivityScale}
                  width={innerWidth}
                  strokeDasharray="1,3"
                  stroke={accentColor}
                  strokeOpacity={0}
                  pointerEvents="none"
              />
              <GridColumns
                  top={margin.top}
                  scale={dateScale}
                  height={innerHeight}
                  strokeDasharray="1,3"
                  stroke={accentColor}
                  strokeOpacity={0.2}
                  pointerEvents="none"
              />
              <AreaClosed
                  data={calls}
                  x={(d) => dateScale(getDate(d)) ?? 0}
                  y={(d) => callActivityScale(getCallActivity(d)) ?? 0}
                  yScale={callActivityScale}
                  strokeWidth={1}
                  stroke="url(#area-gradient)"
                  fill="url(#area-gradient)"
                  curve={curveMonotoneX}

              />
              <Bar
                  x={margin.left}
                  y={margin.top}
                  width={innerWidth}
                  height={innerHeight}
                  fill="transparent"
                  rx={14}
                  onMouseMove={handleMouseOver}
                  onMouseOut={hideTooltip}
              />
              <AxisLeft scale={callActivityScale} left={margin.left}  numTicks={2} hideAxisLine={true} hideZero={true} />
              {tooltipData && (
                  <g>
                      <Line
                          from={{ x: tooltipLeft, y: margin.top }}
                          to={{ x: tooltipLeft, y: innerHeight + margin.top }}
                          stroke={accentColorDark}
                          strokeWidth={2}
                          pointerEvents="none"
                          strokeDasharray="5,2"
                      />
                      <circle
                          cx={tooltipLeft}
                          cy={tooltipTop + 1}
                          r={4}
                          fill="black"
                          fillOpacity={0.1}
                          stroke="black"
                          strokeOpacity={0.1}
                          strokeWidth={2}
                          pointerEvents="none"
                      />
                      <circle
                          cx={tooltipLeft}
                          cy={tooltipTop}
                          r={4}
                          fill={accentColorDark}
                          stroke="white"
                          strokeWidth={2}
                          pointerEvents="none"
                      />
                  </g>
              )}
          </svg>
          {tooltipOpen && (
              <div>
                  <TooltipWithBounds
                      key={Math.random()}
                      top={tooltipTop - 12}
                      left={tooltipLeft}
                      style={tooltipStyles}
                  >
                      {`${getCallActivity(tooltipData)}`}
                  </TooltipWithBounds>
                  <Tooltip
                      top={-28}
                      left={tooltipLeft}
                      style={{
                          ...defaultStyles,
                          minWidth: 72,
                          textAlign: 'center',
                          transform: 'translateX(-50%)',
                      }}
                  >
                      {formatDate(getDate(tooltipData))}
                  </Tooltip>
              </div>
          )}
          </div>

  )
};

const SiteStatsContainer = () => {
  const { data: siteStats, isSuccess: siteStatsSuccess } = useGetSiteStatsQuery();

  if (!siteStatsSuccess) {
    return <Stack align="center" gap="xs"><Loader size="lg" /><Text>Loading Site Stats</Text></Stack>;
  }

  return (
    <div>
      <Title order={2} mb={16} ff="var(--mantine-font-family)" fw={700}>Site Activity</Title>
      <BetterSiteStatsChart siteStats={siteStats.uploadsPerMin} />
      Calls per Minute
    </div>
  );
};


// ----------------------------------------------------
const Main = (props) => {

  const [visible, setVisible] = useState(true);
  const [currentSystem, setCurrentSystem] = useState(0);
  const navigate = useNavigate();
  const { data: systems, isSuccess } = useGetSystemsQuery();   //= selectAllSystems();
  const { data: siteStats, isSuccess: siteStatsSuccess } = useGetSiteStatsQuery();
  

  function useInterval(callback, delay) {
    const savedCallback = useRef();

    // Remember the latest callback.
    useEffect(() => {
      savedCallback.current = callback;
    }, [callback]);

    // Set up the interval.
    useEffect(() => {
      function tick() {
        savedCallback.current();
      }
      if (delay !== null) {
        let id = setInterval(tick, delay);
        return () => clearInterval(id);
      }
    }, [delay]);
  }

  const advanceSystem = () => {
    if (isSuccess) {
      let nextSystem = currentSystem + 1;
      if (nextSystem >= systems.systems.length) {
        nextSystem = 0;
      }
      setCurrentSystem(nextSystem);
      setVisible(!visible);
    }
    //this.setState({ visible: !this.state.visible, currentSystem });
  }

  useInterval(() => { advanceSystem() }, 3000)

  

  //https://stackoverflow.com/questions/36559661/how-can-i-dispatch-from-child-components-in-react-redux
  //https://stackoverflow.com/questions/42597602/react-onclick-pass-event-with-parameter

  let system = false;
  if (isSuccess) {
    system = systems.systems[currentSystem];
  }
  return (
    <>
      <ResponsiveContainer>
        <div style={{ top: '-120px', position: 'relative' }}>
          <div className="section" style={{ padding: ' 0em', minHeight: '350px' }}>
            <Group justify="center" align="flex-start" gap={0} className="hero-cards" style={{ marginRight: '0px' }}>
              <Box className="hero-col" style={{ paddingBottom: '4em', paddingTop: '2em' }}>
                {system && (
                  <div className={visible ? "pulse-a" : "pulse-b"} style={{ maxWidth: 290, margin: '0 auto' }}>
                    <SystemCard keepShort={true} system={system} key={system.shortName} onClick={(e) => navigate("/system/" + system.shortName)} />
                  </div>
                )}
              </Box>
              <Box className="hero-col" style={{ paddingBottom: '0em', paddingTop: '6em' }}>
                <Link to="/systems">
                  <Button size='xl' id="listen" className="swap-btn" aria-label="Listen">
                    <span className="swap-btn__a"><IconHeadphones size={20} aria-hidden /><IconArrowRight size={20} aria-hidden /></span>
                    <span className="swap-btn__b">Listen</span>
                  </Button>
                </Link>
              </Box>
            </Group>
          </div>
          <div className="section" style={{ padding: '0em' }}>
            <Group justify="center" style={{ paddingBottom: '4em', paddingTop: '2em' }}>
              <Button.Group>
                <SupportModal trigger={
                  <Button color='red.8' size="md" h={42} fz={16} className="swap-btn">
                    <span className="swap-btn__a"><IconHeartFilled size={16} aria-hidden style={{ marginRight: 8 }} />Donate</span>
                    <span className="swap-btn__b">Thank You</span>
                  </Button>
                } />
                <Button component="a" variant="default" size="md" h={42} fz={16} href="https://podcasts.apple.com/us/podcast/openmhz/id1675187518" leftSection={<IconMicrophone2 size={16} aria-hidden />}>
                  Events Podcast
                </Button>
                <Button component="a" variant="default" size="md" h={42} fz={16} href="https://apps.apple.com/us/app/openmhz/id6466666994" leftSection={<IconBrandApple size={16} aria-hidden />}>
                  iOS App
                </Button>
              </Button.Group>
            </Group>
          </div>

          <div className="section" style={{ padding: '0em' }}>
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing={0} style={{ textAlign: 'center' }}>
              <Box style={{ paddingBottom: '5em', paddingTop: '5em' }}>
                <SiteStatsContainer />
              </Box>
              <Box style={{ paddingBottom: '5em', paddingTop: '5em' }}>
                <Stack justify="center" align="center" gap="md" style={{ height: '100%' }}>
                  <Stack gap={0} align="center">
                    <Group gap={8} wrap="nowrap" className="stat-value">
                      <span>{siteStats?.activeSystems || 0}</span> <IconVolume size={40} stroke={2.25} aria-hidden />
                    </Group>
                    <Text fw={700} tt="uppercase" fz={14}>Active Systems</Text>
                  </Stack>
                  <Stack gap={0} align="center">
                    <Group gap={8} wrap="nowrap" className="stat-value">
                      <span>{siteStats?.totalClients || 0}</span> <IconHeadphones size={40} stroke={2.25} aria-hidden />
                    </Group>
                    <Text fw={700} tt="uppercase" fz={14}>People Listening</Text>
                  </Stack>
                </Stack>
              </Box>
            </SimpleGrid>
          </div>


          <div className="section" style={{ padding: '0em' }}>
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing={0} className="feature-cols" style={{ textAlign: 'center' }}>
              <Box className="feature-col" style={{ paddingBottom: '5em', paddingTop: '5em' }}>
                <Title order={3} className="header" fw={400} fz={28}>
                  <IconListDetails size={44} stroke={2.5} color="var(--mantine-color-orange-6)" style={{ verticalAlign: 'middle', marginRight: 8 }} aria-hidden />All The Calls
                </Title>
                <p style={{ fontSize: '1.33em' }}>Every call, on every talkgroup is recorded</p>
              </Box>
              <Box className="feature-col" style={{ paddingBottom: '5em', paddingTop: '5em' }}>
                <Title order={3} className="header" fw={400} fz={28}>
                  <IconCalendarCheck size={44} stroke={2.5} color="var(--mantine-color-orange-6)" style={{ verticalAlign: 'middle', marginRight: 8 }} aria-hidden />
                  Go back in time
                </Title>
                <p style={{ fontSize: '1.33em' }}>
                  Missed a call? Not a problem, everything is archived!
                </p>
              </Box>
            </SimpleGrid>
          </div>
          <div className="section" style={{ padding: '8em 0em' }}>
            <Container size={700} className="prose" style={{ '--mantine-font-size-md': '16px' }}>
              <Title order={3} className="header" fw={400} fz={28}>
                Don't just scan, hear it all!
              </Title>
              <p style={{ fontSize: '1.33em' }}>
                Most large cities use trunked radio systems to get the most use out of their assigned radio spectrum. With trunked systems, the transmission are constantly hopping to different frequencies. Using a cheap Software Defined Radio (SDR), it is possible capture all of the transmission on a system.
                Instead of scanning to a single frequency, SDR capturea wide swathes of spectrum, covering all of the frequencies a system could use.
              </p>
              <Divider
                labelPosition="center"
                label="Get Involved"
                classNames={{ label: 'header' }}
                styles={{ label: { fontSize: 14, color: 'rgba(0,0,0,.85)', letterSpacing: '0.05em' } }}
                style={{ margin: '3em 0em', textTransform: 'uppercase' }}
              />
              <Title order={3} className="header" fw={400} fz={28}>
                Want to record your local radio system?
              </Title>
              <p style={{ fontSize: '1.33em' }}>
                Join us! Record a local radio system and share it with the world. If you have a spare computer, it is easy to get started. With a $25 SDR or two, you can capture an entire system.
                It does take a little bit of work to get things setup, but we are here to help and answer questions.
              </p>
              <p style={{ fontSize: '1.33em' }}>
                <strong>Step 1:</strong> get Trunk Recorder running on your computer.{' '}
                <strong>Step 2:</strong> create a free account and add your system to start sharing.
              </p>
              <Group gap={4}>
                <a href="https://github.com/TrunkRecorder/trunk-recorder/blob/master/README.md">
                  <Button variant="default" size="md" h={42} fz={16}>
                    What you need first
                  </Button>
                </a>
                <a href={`${process.env.REACT_APP_ACCOUNT_SERVER}/register`}>
                  <Button size="md" h={42} fz={16}>
                    Add your radio system
                  </Button>
                </a>
              </Group>
            </Container>
          </div>
        </div>
        <div id="footer" className="site-footer" style={{ padding: '5em 0em' }}>
          <Container>
            <div className="footer-grid">
              <div />
              <Box className="footer-mid" style={{ textAlign: 'center' }}>
                <Link to="/terms"><Title order={3} className="header" c="white" fz={18}>Terms of Service</Title></Link>
                <Title order={4} className="header" c="white" fz={15} mt={16}>
                  The End <IconRocket size={16} style={{ verticalAlign: 'text-bottom' }} aria-hidden />
                </Title>
              </Box>
              <div />
            </div>
          </Container>
        </div>

      </ResponsiveContainer>
    </>);
}


export default Main;
