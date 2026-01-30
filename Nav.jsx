import { Link, useNavigate } from "react-router-dom";
import "./style.css";

export default function Nav() {
	const raw = localStorage.getItem("user");
	const user = raw ? JSON.parse(raw) : null;
	const navigate = useNavigate();

	function handleLogout() {
		localStorage.removeItem("user");
		navigate("/", { replace: true });
	}

	return (
		<nav className="main-nav">
			<Link to="/">الصفحة الرئيسية</Link>
			<Link to="/upload">رفع فيديو</Link>
			{user ? (
				<div className="nav-right">
					<span className="username">مرحباً، {user.name}</span>
					<button onClick={handleLogout} className="btn-logout">خروج</button>
				</div>
			) : (
				<Link to="/login" className="login-link">تسجيل دخول</Link>
			)}
		</nav>
	);
}
