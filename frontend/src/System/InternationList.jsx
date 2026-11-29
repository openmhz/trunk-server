import { SimpleGrid, Title } from "@mantine/core";
import { useNavigate } from 'react-router-dom'
import SystemCard from "./SystemCard";


const InternationList = ({ other, onContactClick }) => {

    const navigate = useNavigate();
    let international = [];
    international.push((<Title key="header" order={2} className="header systems-heading" id="international">International</Title>))
    international.push((
        <SimpleGrid key="group" cols={{ base: 1, sm: 4 }} spacing="md">
            {other &&
                other.map((system) => {
                    return <SystemCard system={system} key={system.shortName} onClick={(e) => navigate("/system/" + system.shortName)} onContactClick={onContactClick} />
                })}
        </SimpleGrid>
    ))
    return <>{international}</>;
}

export default InternationList;
