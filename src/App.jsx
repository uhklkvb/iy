import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "./home";
import Second from "./second";
import Nav from "./Nav";
import Login from "./Login";
import Upload from "./Upload";

function isAuthenticated() {
		try {
			return !!localStorage.getItem("user");
		} catch {
			return false;
		}
}

export default function App() {
	return (
		<Router>
			<Nav />
			<Routes>
				<Route path="/" element={<Home />} />
				<Route path="/second" element={<Second />} />
				<Route path="/login" element={<Login />} />
				<Route
					path="/upload"
					element={isAuthenticated() ? <Upload /> : <Navigate to="/login" replace />}
				/>
			</Routes>
		</Router>
	);
}
