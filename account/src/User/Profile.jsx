import  { useState, } from "react";
import { useSelector, useDispatch } from 'react-redux'
import UserForm from "./UserForm";
import { Title, Text, Button } from "@mantine/core";
import TextContainer from "../App/TextContainer";
import Notice from "../App/Notice";
import { updateProfile } from "../features/user/userSlice";

const Profile = (props) => {
  const [message, setMessage] = useState("");
  const user = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const handleProfileSubmit = async (updatedUser) => {
      updatedUser.userId = user.userId

      const result = await dispatch(updateProfile(updatedUser)).unwrap();
      if (result.success) {
      setMessage("");
    } else {
      setMessage(typeof result.message === "string" ? result.message : "Unable to update profile.");
    }
  }


    // The Key on UserForm get updated when the user is loaded. This forces the Component to be completely redrawn, otherwise the changes in the Prop are not copied to State.
		return(
			<TextContainer>
        <Notice title="Ready to share recordings?">
          <Text>Add and manage your radio systems in the admin area.</Text>
          <div>
            <Button component="a" href={process.env.REACT_APP_ADMIN_SERVER} color="blue">Manage your radio systems</Button>
          </div>
        </Notice>
        <Title order={1} pt="md" mb="md">Update Profile</Title>
      <UserForm onSubmit={handleProfileSubmit} user={user} isEditing={true} requestMessage={message} isWaiting={props.isWaiting} key={user.userId}/>
			</TextContainer>
		)
}

export default Profile
