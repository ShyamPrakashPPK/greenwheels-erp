import { io } from "socket.io-client"

let socket = null

export function initSocket() {
	if (typeof window === "undefined") {
		return null
	}

	try {
		const host = window.location.hostname
		const siteName = window.site_name || "mysite.local"
		const port = window.socketio_port || 9000
		const protocol = window.location.protocol === "https:" ? "https" : "http"
		const url = `${protocol}://${host}:${port}/${siteName}`

		socket = io(url, {
			withCredentials: true,
			reconnectionAttempts: 3,
			autoConnect: false,
		})
	} catch (error) {
		console.warn("Socket init skipped:", error)
	}

	return socket
}

export function useSocket() {
	return socket
}
