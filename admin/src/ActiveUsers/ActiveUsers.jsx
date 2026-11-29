import { Container, Title, Text } from "@mantine/core";
import { useGetActiveUsersQuery, } from '../features/api/apiSlice'



// ----------------------------------------------------
const ActiveUsers = () => {
  const { data: users, isSuccess } = useGetActiveUsersQuery();

    return (
      <Container>
        <Title order={1} mb="md">Email of Active Users</Title>


        <Title order={3} mb="xs">List</Title>
        <Text mb="md">
          {users &&
            users.map((user) =>

            <span key={user.email}>{user.firstName} {user.lastName} &lt;{user.email}&gt;, </span>
          )}
        </Text>

        <Title order={3} mb="xs">CSV</Title>
        <Text>
          First Name, Last Name, Email
          {users &&
            users.map((user) =>
           <span key={user.email}>{user.firstName}, {user.lastName}, {user.email} <br/></span>

          )}
        </Text>
      </Container>
    );

}

export default ActiveUsers;
