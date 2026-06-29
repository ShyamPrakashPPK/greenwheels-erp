<template>
	<div class="space-y-6">
		<div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
			<div
				v-for="stat in stats"
				:key="stat.label"
				class="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
			>
				<div class="text-sm font-medium text-gray-500">{{ stat.label }}</div>
				<div class="mt-2 text-3xl font-semibold text-gray-900">
					<span v-if="stat.loading" class="text-gray-300">—</span>
					<span v-else>{{ stat.value }}</span>
				</div>
			</div>
		</div>

		<div class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
			<h2 class="text-base font-semibold text-gray-900">Welcome back</h2>
			<p class="mt-2 max-w-2xl text-sm text-gray-600">
				Use the sidebar to open Master Data and manage project records, purchase
				orders, and delivery orders from one place.
			</p>
			<div class="mt-5">
				<Button variant="solid" @click="$router.push({ name: 'MasterDataList' })">
					Go to Master Data
				</Button>
			</div>
		</div>

		<div class="rounded-xl border border-gray-200 bg-white shadow-sm">
			<div class="border-b border-gray-200 px-6 py-4">
				<h2 class="text-base font-semibold text-gray-900">Recent Master Data</h2>
			</div>
			<div v-if="recent.loading" class="px-6 py-8 text-sm text-gray-500">
				Loading recent records...
			</div>
			<div v-else-if="!recent.data?.length" class="px-6 py-8 text-sm text-gray-500">
				No master data records yet.
			</div>
			<div v-else class="divide-y divide-gray-100">
				<router-link
					v-for="row in recent.data"
					:key="row.name"
					:to="{ name: 'MasterDataDetail', params: { name: row.name } }"
					class="flex items-center justify-between px-6 py-4 transition hover:bg-gray-50"
				>
					<div>
						<div class="font-medium text-gray-900">{{ row.name }}</div>
						<div class="text-sm text-gray-500">
							{{ row.project_name || row.project || "No project" }}
						</div>
					</div>
					<Badge :theme="statusTheme(row.docstatus)">
						{{ statusLabel(row.docstatus) }}
					</Badge>
				</router-link>
			</div>
		</div>
	</div>
</template>

<script setup>
import { createResource } from "frappe-ui"
import { computed } from "vue"

const recent = createResource({
	url: "frappe.client.get_list",
	params: {
		doctype: "Master Data",
		fields: ["name", "project", "project_name", "company", "docstatus", "modified"],
		order_by: "modified desc",
		limit_page_length: 5,
	},
	auto: true,
})

const counts = createResource({
	url: "frappe.client.get_count",
	params: {
		doctype: "Master Data",
	},
	auto: true,
})

const draftCount = createResource({
	url: "frappe.client.get_count",
	params: {
		doctype: "Master Data",
		filters: [["docstatus", "=", 0]],
	},
	auto: true,
})

const submittedCount = createResource({
	url: "frappe.client.get_count",
	params: {
		doctype: "Master Data",
		filters: [["docstatus", "=", 1]],
	},
	auto: true,
})

const stats = computed(() => [
	{
		label: "Total Records",
		value: counts.data ?? 0,
		loading: counts.loading,
	},
	{
		label: "Draft",
		value: draftCount.data ?? 0,
		loading: draftCount.loading,
	},
	{
		label: "Submitted",
		value: submittedCount.data ?? 0,
		loading: submittedCount.loading,
	},
	{
		label: "Welcome",
		value: "Green Wheels",
		loading: false,
	},
])

function statusLabel(docstatus) {
	if (docstatus === 1) return "Submitted"
	if (docstatus === 2) return "Cancelled"
	return "Draft"
}

function statusTheme(docstatus) {
	if (docstatus === 1) return "green"
	if (docstatus === 2) return "red"
	return "orange"
}
</script>
