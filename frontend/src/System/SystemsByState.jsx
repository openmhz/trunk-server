import { SimpleGrid, Title } from "@mantine/core";
import { useNavigate } from 'react-router-dom'
import SystemCard from "./SystemCard";


const SystemsByState = ({ states, onContactClick }) => {
    const navigate = useNavigate();
    let systemsByState = [];

    if (states) {

        let keys = Object.keys(states);
        keys.sort();

        for (var i = 0; i < keys.length; ++i) {
            const state = keys[i];

            systemsByState.push((<Title key={"header-" +state} order={2} className="header systems-heading" id={state}>{state}</Title>))
            systemsByState.push((
                <SimpleGrid key={"group-" +state} cols={{ base: 1, sm: 4 }} spacing="md">
                    {states[state] &&
                        states[state].map((system) => {
                            return <SystemCard system={system} key={system.shortName} onClick={(e) => navigate("/system/" + system.shortName)} onContactClick={onContactClick} />
                        })}
                </SimpleGrid>
            ))
        }
    }
    return <>{systemsByState}</>;
}

export default SystemsByState;
