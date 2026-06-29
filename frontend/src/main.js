import { createApp } from "vue"

import App from "./App.vue"
import router from "./router"
import LineItemsTable from "./components/LineItemsTable.vue"
import { initSocket } from "./socket"
import { initBoot } from "./utils/boot"

import {
	Alert,
	Badge,
	Button,
	Dialog,
	ErrorMessage,
	FeatherIcon,
	FormControl,
	Input,
	TextInput,
	frappeRequest,
	pageMetaPlugin,
	resourcesPlugin,
	setConfig,
	toast,
} from "frappe-ui"
import { Link } from "frappe-ui/frappe"

import "./index.css"

const globalComponents = {
	Button,
	TextInput,
	Input,
	FormControl,
	ErrorMessage,
	Dialog,
	Alert,
	Badge,
	Link,
	FeatherIcon,
	LineItemsTable,
}

async function bootstrap() {
	await initBoot()

	const app = createApp(App)

	setConfig("resourceFetcher", frappeRequest)
	setConfig("fallbackErrorHandler", (error) => {
		toast.error(error.messages?.[0] || error.message || "Something went wrong")
	})

	app.config.globalProperties.$toast = toast

	app.use(router)
	app.use(resourcesPlugin)
	app.use(pageMetaPlugin)

	const socket = initSocket()
	app.config.globalProperties.$socket = socket

	for (const key in globalComponents) {
		app.component(key, globalComponents[key])
	}

	app.mount("#app")
}

bootstrap()
