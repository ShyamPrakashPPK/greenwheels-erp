<template>
	<div class="flex h-screen bg-gray-50">
		<aside
			class="flex shrink-0 flex-col border-r border-gray-200 bg-white text-gray-900 shadow-sm transition-[width] duration-200 ease-in-out"
			:class="sidebarCollapsed ? 'w-16' : 'w-64'"
		>
			<div
				class="flex items-center border-b border-gray-200 px-3 py-4"
				:class="sidebarCollapsed ? 'justify-center' : 'gap-3 px-5'"
			>
				<img
					:src="iconUrl"
					alt="Green Wheels"
					class="h-9 w-9 shrink-0 rounded-lg"
				/>
				<div v-if="!sidebarCollapsed" class="min-w-0">
					<div class="text-sm font-semibold leading-tight text-gray-900">
						Green Wheels
					</div>
					<div class="text-xs text-gray-500">Transport & Contracting</div>
				</div>
			</div>

			<nav class="flex-1 space-y-1 px-2 py-4">
				<router-link
					v-for="item in navItems"
					:key="item.name"
					:to="item.to"
					:title="sidebarCollapsed ? item.label : undefined"
					class="flex items-center rounded-lg py-2.5 text-sm font-medium text-gray-700 transition-colors"
					:class="[
						sidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-3',
						isActive(item)
							? 'bg-emerald-50 text-emerald-900'
							: 'hover:bg-gray-100 hover:text-gray-900',
					]"
				>
					<FeatherIcon :name="item.iconName" class="h-4 w-4 shrink-0" />
					<span v-if="!sidebarCollapsed">{{ item.label }}</span>
				</router-link>
			</nav>

			<div
				class="border-t border-gray-200 px-3 py-4 text-xs text-gray-600"
				:class="sidebarCollapsed ? 'text-center' : 'px-5'"
			>
				<div
					v-if="!sidebarCollapsed"
					class="truncate font-medium text-gray-900"
				>
					{{ session.user }}
				</div>
				<button
					type="button"
					class="text-gray-600 underline-offset-2 hover:text-gray-900 hover:underline"
					:class="sidebarCollapsed ? '' : 'mt-2'"
					:title="sidebarCollapsed ? 'Log out' : undefined"
					@click="session.logout.submit()"
				>
					<FeatherIcon
						v-if="sidebarCollapsed"
						name="log-out"
						class="mx-auto h-4 w-4"
					/>
					<span v-else>Log out</span>
				</button>
			</div>
		</aside>

		<div class="flex min-w-0 flex-1 flex-col">
			<header
				class="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4"
			>
				<div class="flex items-center gap-3">
					<button
						type="button"
						class="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
						:aria-label="sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
						@click="toggleSidebar"
					>
						<FeatherIcon
							:name="sidebarCollapsed ? 'chevrons-right' : 'chevrons-left'"
							class="h-5 w-5"
						/>
					</button>
					<div>
						<h1 class="text-lg font-semibold text-gray-900">{{ pageTitle }}</h1>
						<p v-if="pageSubtitle" class="text-sm text-gray-500">
							{{ pageSubtitle }}
						</p>
					</div>
				</div>
			</header>

			<main class="flex-1 overflow-auto p-6">
				<router-view />
			</main>
		</div>
	</div>
</template>

<script setup>
import { FeatherIcon } from "frappe-ui"
import { computed, ref } from "vue"
import { useRoute } from "vue-router"
import { session } from "@/data/session"
import iconUrl from "@/assets/icon.svg"

const SIDEBAR_STORAGE_KEY = "greenwheels-sidebar-collapsed"

const route = useRoute()
const sidebarCollapsed = ref(
	localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true"
)

function toggleSidebar() {
	sidebarCollapsed.value = !sidebarCollapsed.value
	localStorage.setItem(SIDEBAR_STORAGE_KEY, String(sidebarCollapsed.value))
}

const navItems = [
	{
		name: "Dashboard",
		label: "Dashboard",
		to: { name: "Dashboard" },
		iconName: "home",
	},
	{
		name: "MasterDataList",
		label: "Master Data",
		to: { name: "MasterDataList" },
		iconName: "database",
	},
]

function isActive(item) {
	if (item.name === "MasterDataList") {
		return (
			route.name === "MasterDataList" ||
			route.name === "MasterDataNew" ||
			route.name === "MasterDataDetail"
		)
	}
	return route.name === item.name
}

const pageTitle = computed(() => {
	switch (route.name) {
		case "Dashboard":
			return "Dashboard"
		case "MasterDataList":
			return "Master Data"
		case "MasterDataNew":
			return "New Master Data"
		case "MasterDataDetail":
			return route.params.name
		default:
			return "Green Wheels"
	}
})

const pageSubtitle = computed(() => {
	switch (route.name) {
		case "Dashboard":
			return "Overview of your operations"
		case "MasterDataList":
			return "Manage project master records"
		case "MasterDataNew":
			return "Create a new master data record"
		case "MasterDataDetail":
			return "Edit master data record"
		default:
			return ""
	}
})
</script>
