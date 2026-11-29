import { Text } from "@mantine/core";

const StateLinkList = ({ states }) => {
    let stateList = [];
    if (states) {
        let keys = Object.keys(states);
        keys.sort();


        for (var i = 0; i < keys.length; ++i) {
            const state = keys[i];
            stateList.push((
                <Text key={"short-"+state} className="header state-link" fw={700}>
                    <a href={"#" + state}>{state}</a>
                </Text>
            ))
        }
    }
    return <>{stateList}</>;
}

export default StateLinkList
