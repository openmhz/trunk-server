import { Table } from "@mantine/core";


  const SystemRow = (props) => {
    const { system } = props;
    var location = "";
    let lastActive = "";
    if (system.lastActive) {
        lastActive = new Date(system.lastActive).toLocaleDateString();
    }

    if (system) {


      switch (system.systemType) {
        case "state":
          location = system.state;
          break;
        case "city":
          location = system.city + ", " + system.state;
          break;
        case "county":
          location = system.county + ", " + system.state;
          break;
        case "international":
          location = system.country;
          break;
        default:
          location = "unknown";
      }
    }

    return (
        <Table.Tr>
        <Table.Td>{system.shortName}</Table.Td>
        <Table.Td>{system.name}</Table.Td>
        <Table.Td>{system.description}</Table.Td>
        <Table.Td>{location}</Table.Td>
        <Table.Td>{lastActive}</Table.Td>
     </Table.Tr>
    )
  }

  export default SystemRow;
