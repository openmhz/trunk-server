import { SimpleGrid, Title } from "@mantine/core";
import { useNavigate } from 'react-router-dom'
import SystemCard from "./SystemCard";


const TrendingList = ({ popularSystems, onContactClick }) => {

  const navigate = useNavigate();
  let trending = [];
  trending.push((<Title key="header" order={2} className="header systems-heading" id="trending">Trending</Title>))
  trending.push((
      <SimpleGrid key="group" cols={{ base: 1, sm: 4 }} spacing="md">
          {popularSystems &&
              popularSystems.map((system) => {
                  return <SystemCard system={system} key={system.shortName} onClick={(e) => navigate("/system/" + system.shortName)} onContactClick={onContactClick} />
              })}
      </SimpleGrid>
  ))
  return <>{trending}</>;
}

export default TrendingList;
