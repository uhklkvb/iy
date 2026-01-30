import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./style.css";

const SERVER = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function Upload() {
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [file, setFile] = useState(null);
	const [loading, setLoading] = useState(false);
	const navigate = useNavigate();

	function handleFileChange(e) {
		setFile(e.target.files?.[0] ?? null);
	}

	async function handleSubmit(e) {
		e.preventDefault();
		if (!file) return alert("اختر ملف فيديو");
		setLoading(true);

		try {
			const fd = new FormData();
			fd.append("video", file);
			fd.append("title", title);
			fd.append("description", description);

			const res = await fetch(`${SERVER}/upload`, {
				method: "POST",
				body: fd,
			});

			if (!res.ok) throw new Error("Upload failed");
			await res.json();
			navigate("/", { replace: true });
		} catch (err) {
			console.error(err);
			alert("فشل في رفع الفيديو");
		} finally {
			setLoading(false);
		}
	}

	return (
		<div className="upload">
			<h2>رفع فيديو</h2>
			<form onSubmit={handleSubmit} className="upload-form">
				<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="عنوان الفيديو" required />
				<textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="وصف (اختياري)" />
				<input type="file" accept="video/*" onChange={handleFileChange} required />
				<button type="submit" disabled={loading}>{loading ? "جارٍ الرفع..." : "رفع"}</button>
			</form>
			<p className="note">الفيديو سيُرفع إلى خادم محلي وسيكون متاحاً للمستخدمين الآخرين.</p>
		</div>
	);
}
