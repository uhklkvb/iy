import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./style.css";

export default function Login() {
	const [name, setName] = useState("");
	const navigate = useNavigate();

	function handleSubmit(e) {
		e.preventDefault();
		const user = { name };
		try {
			localStorage.setItem("user", JSON.stringify(user));
		} catch (err) {
			console.error("Failed to persist user", err);
		}
		navigate("/", { replace: true });
	}

	return (
		<div className="login">
			<h2>تسجيل الدخول</h2>
			<form onSubmit={handleSubmit} className="login-form">
				<input
					value={name}
					onChange={(e) => setName(e.target.value)}
					placeholder="اسم المستخدم"
					required
				/>
				<button type="submit">دخول</button>
			</form>
		</div>
	);
}
