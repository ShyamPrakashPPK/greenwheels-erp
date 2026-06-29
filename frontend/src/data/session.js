import router from "@/router"
import { createResource, toast } from "frappe-ui"
import { computed, reactive } from "vue"

import { sessionUserFromCookie, userResource } from "./user"

export const session = reactive({
	login: createResource({
		url: "login",
		makeParams({ email, password }) {
			return {
				usr: email,
				pwd: password,
			}
		},
		onSuccess() {
			userResource.reload()
			session.user = sessionUserFromCookie()
			session.login.reset()
			toast.success("Logged in successfully")
			router.replace({ name: "Dashboard" })
		},
		onError(error) {
			toast.error(error.messages?.[0] || "Invalid login credentials")
		},
	}),
	logout: createResource({
		url: "logout",
		onSuccess() {
			userResource.reset()
			session.user = sessionUserFromCookie()
			router.replace({ name: "Login" })
		},
	}),
	user: sessionUserFromCookie(),
	isLoggedIn: computed(() => {
		const user = userResource.data || session.user
		return !!user && user !== "Guest"
	}),
})
