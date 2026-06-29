import router from "@/router"
import { createResource } from "frappe-ui"

export const userResource = createResource({
	url: "greenwheels.api.session.get_session_user",
	auto: true,
	onError(error) {
		if (error?.exc_type === "AuthenticationError") {
			router.push({ name: "Login" })
		}
	},
})

export function isAuthenticated() {
	const user = userResource.data || sessionUserFromCookie()
	return !!user && user !== "Guest"
}

export function sessionUserFromCookie() {
	const cookies = new URLSearchParams(document.cookie.split("; ").join("&"))
	let user = cookies.get("user_id")
	if (user === "Guest") {
		user = null
	}
	return user
}
