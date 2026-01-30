import { Link } from "react-router-dom";
import "./style.css";
import { useEffect, useState, useRef } from "react";

const SERVER = import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function Home() {
	const [videos, setVideos] = useState(null);

	useEffect(() => {
		let mounted = true;
		async function load() {
			try {
				const res = await fetch(`${SERVER}/videos`);
				const data = await res.json();
				if (mounted) setVideos(data);
			} catch (err) {
				console.error("Failed to load videos", err);
				if (mounted) setVideos([]);
			}
		}
		load();
		return () => (mounted = false);
	}, []);

	// quick upload from home: hidden file input and upload function
	async function quickUpload(file) {
		if (!file) return;
		const fd = new FormData();
		fd.append("video", file);
		fd.append("title", file.name);
		fd.append("description", "Uploaded from Home quick-upload");
		try {
			const res = await fetch(`${SERVER}/upload`, { method: "POST", body: fd });
			if (!res.ok) throw new Error("Upload failed");
			// refresh list
			const updated = await (await fetch(`${SERVER}/videos`)).json();
			setVideos(updated);
		} catch (err) {
			console.error("Quick upload failed", err);
			alert("فشل في رفع الفيديو");
		}
	}

		const fileInputRef = useRef(null);

		return (
			<div className="home">
				<h1>الصفحة الأولى</h1>

				<div className="home-actions">
					<button
						onClick={() => fileInputRef.current && fileInputRef.current.click()}
						className="btn"
					>
						إضافة فيديو (مباشر)
					</button>
					<input
						ref={fileInputRef}
						type="file"
						accept="video/*"
						style={{ display: "none" }}
						onChange={(e) => quickUpload(e.target.files?.[0])}
					/>
				</div>

				{videos === null ? (
					<p>جاري التحميل...</p>
				) : videos.length === 0 ? (
					<>
						<p>
							لا توجد فيديوهات حتى الآن. يمكنك إضافة فيديو <Link to="/upload">من هنا</Link>.
						</p>
					</>
				) : (
					<div className="videos-list">
						{videos.map((v) => (
							<div key={v.id} className="video-item">
								<h3>{v.title}</h3>
								<video controls src={`${SERVER}${v.url}`} className="thumb" />
								{v.description && <p className="desc">{v.description}</p>}
							</div>
						))}
					</div>
				)}
			</div>
		);
}