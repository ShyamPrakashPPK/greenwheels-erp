import { isAuthenticated, userResource } from "@/data/user"
import { createRouter, createWebHistory } from "vue-router"
import { session } from "./data/session"

const routes = [
	{
		name: "Login",
		path: "/account/login",
		component: () => import("@/pages/Login.vue"),
	},
	{
		path: "/",
		component: () => import("@/components/AppLayout.vue"),
		children: [
			{
				path: "",
				name: "Dashboard",
				component: () => import("@/pages/Dashboard.vue"),
			},
			{
				path: "master-data",
				name: "MasterDataList",
				component: () => import("@/pages/MasterDataList.vue"),
			},
			{
				path: "master-data/create",
				name: "MasterDataNew",
				component: () => import("@/pages/MasterDataForm.vue"),
				meta: { isNewDocument: true },
			},
			{
				path: "master-data/:name",
				name: "MasterDataDetail",
				component: () => import("@/pages/MasterDataForm.vue"),
				props: true,
				beforeEnter(to) {
					// "new" used to be the create URL; redirect so we never fetch name=new
					if (to.params.name === "new") {
						return { name: "MasterDataNew", replace: true }
					}
				},
			},
		],
	},
]

const router = createRouter({
	history: createWebHistory("/greenwheels"),
	routes,
})

router.beforeEach(async (to, from, next) => {
	try {
		if (!userResource.fetched && !userResource.loading) {
			await userResource.fetch()
		} else if (userResource.loading && userResource.promise) {
			await userResource.promise
		}
	} catch {
		// Guest session is expected before login
	}

	session.user = userResource.data || session.user
	const loggedIn = isAuthenticated()

	if (to.name === "Login" && loggedIn) {
		next({ name: "Dashboard" })
	} else if (to.name !== "Login" && !loggedIn) {
		next({ name: "Login" })
	} else {
		next()
	}
})

export default router
