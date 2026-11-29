import React from "react"
import Navigation from "./Navigation"
import { Routes, Route, Link } from 'react-router-dom';

import { Title, Text } from "@mantine/core";
import { TextContainer } from "@openmhz/shared/ui";
import Restricted from "./Restricted"

import Login from "../User/Login"
import Register from "../User/Register"
import Profile from "../User/Profile"
import ConfirmEmail from "../User/ConfirmEmail"
import WaitConfirmEmail from "../User/WaitConfirmEmail"
import SentConfirmEmail from "../User/SentConfirmEmail"
import SendResetPassword from "../User/SendResetPassword"
import ResetPassword from "../User/ResetPassword"
import Terms from "../User/Terms"

const NotFound = () => (
	<TextContainer>
		<Title order={1} mb="sm">Page not found</Title>
		<Text mb="sm">We couldn't find the page you were looking for.</Text>
		<Link to="/">Go to your account</Link>
	</TextContainer>
)

const App = (params) => {
	return (
		<div>
			<Navigation />
			<Routes>
				<Route exact path="/" element={<Restricted><Profile /></Restricted>} />
				<Route path="/login" element={<Login />} />
				<Route path="/register" element={<Register />} />
				<Route path="/wait-confirm-email" element={<WaitConfirmEmail />} />
				<Route path="/sent-confirm-email" element={<SentConfirmEmail />} />
				<Route path="/send-reset-password" element={<SendResetPassword />} />
				<Route path="/reset-password/:userId/:token" element={<ResetPassword />} />
				<Route path="/confirm-email/:userId/:token" element={<ConfirmEmail />} />
				<Route path="/terms" element={<Restricted><Terms /></Restricted>} />
				<Route path="/profile" element={<Restricted><Profile /></Restricted>} />
				<Route path="*" element={<NotFound />} />
			</Routes>
		</div>
	)
};

export default App
