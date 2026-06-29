<template>
	<div class="space-y-4">
		<div class="flex items-center justify-between">
			<div class="relative w-full max-w-sm">
				<Input
					v-model="search"
					type="text"
					placeholder="Search by name or project..."
					class="w-full"
				/>
			</div>
			<Button variant="solid" @click="$router.push({ name: 'MasterDataNew' })">
				+ New Master Data
			</Button>
		</div>

		<div class="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
			<div v-if="list.loading" class="px-6 py-10 text-center text-sm text-gray-500">
				Loading master data...
			</div>
			<div
				v-else-if="!filteredRows.length"
				class="px-6 py-10 text-center text-sm text-gray-500"
			>
				No master data records found.
			</div>
			<div v-else class="overflow-x-auto">
				<table class="min-w-full divide-y divide-gray-200">
					<thead class="bg-gray-50">
						<tr>
							<th
								v-for="column in columns"
								:key="column.key"
								class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"
							>
								{{ column.label }}
							</th>
							<th class="px-4 py-3" />
						</tr>
					</thead>
					<tbody class="divide-y divide-gray-100 bg-white">
						<tr
							v-for="row in filteredRows"
							:key="row.name"
							class="cursor-pointer transition hover:bg-gray-50"
							@click="openRecord(row.name)"
						>
							<td class="px-4 py-3 text-sm font-medium text-gray-900">
								{{ row.name }}
							</td>
							<td class="px-4 py-3 text-sm text-gray-700">
								{{ row.project_name || row.project || "—" }}
							</td>
							<td class="px-4 py-3 text-sm text-gray-700">
								{{ row.company || "—" }}
							</td>
							<td class="px-4 py-3 text-sm text-gray-700">
								<Badge :theme="statusTheme(row.docstatus)">
									{{ statusLabel(row.docstatus) }}
								</Badge>
							</td>
							<td class="px-4 py-3 text-sm text-gray-500">
								{{ formatDate(row.modified) }}
							</td>
							<td class="px-4 py-3 text-right">
								<Button variant="ghost" @click.stop="openRecord(row.name)">
									Open
								</Button>
							</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>
	</div>
</template>

<script setup>
import { createResource } from "frappe-ui"
import { computed, ref } from "vue"
import { useRouter } from "vue-router"

const router = useRouter()
const search = ref("")

const columns = [
	{ key: "name", label: "ID" },
	{ key: "project", label: "Project" },
	{ key: "company", label: "Company" },
	{ key: "status", label: "Status" },
	{ key: "modified", label: "Modified" },
]

const list = createResource({
	url: "frappe.client.get_list",
	params: {
		doctype: "Master Data",
		fields: [
			"name",
			"project",
			"project_name",
			"company",
			"docstatus",
			"modified",
		],
		order_by: "modified desc",
		limit_page_length: 100,
	},
	auto: true,
})

const filteredRows = computed(() => {
	const rows = list.data || []
	const query = search.value.trim().toLowerCase()
	if (!query) return rows
	return rows.filter((row) => {
		return [row.name, row.project, row.project_name, row.company]
			.filter(Boolean)
			.some((value) => String(value).toLowerCase().includes(query))
	})
})

function openRecord(name) {
	router.push({ name: "MasterDataDetail", params: { name } })
}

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

function formatDate(value) {
	if (!value) return "—"
	return new Date(value).toLocaleString()
}
</script>
