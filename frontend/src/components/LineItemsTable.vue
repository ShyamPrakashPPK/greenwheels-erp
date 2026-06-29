<template>
	<div class="space-y-3">
		<div class="overflow-x-auto rounded-lg border border-gray-200">
			<table class="min-w-full divide-y divide-gray-200 text-sm">
				<thead class="bg-gray-50">
					<tr>
						<th
							v-for="column in columns"
							:key="column.key"
							class="px-3 py-2 text-left font-medium text-gray-600"
						>
							{{ column.label }}
						</th>
						<th class="px-3 py-2" />
					</tr>
				</thead>
				<tbody class="divide-y divide-gray-100 bg-white">
					<tr v-if="!modelValue.length">
						<td :colspan="columns.length + 1" class="px-3 py-6 text-center text-gray-500">
							No items added yet.
						</td>
					</tr>
					<tr v-for="(row, index) in modelValue" :key="index">
						<td v-for="column in columns" :key="column.key" class="px-3 py-2 align-top">
							<Link
								v-if="column.type === 'link'"
								:model-value="row[column.key]"
								:doctype="column.linkDoctype"
								:disabled="disabled"
								:placeholder="column.placeholder || 'Select'"
								@update:model-value="(value) => updateRow(index, column.key, value)"
							/>
							<Input
								v-else
								:model-value="row[column.key]"
								:type="column.type || 'text'"
								:disabled="disabled"
								@update:model-value="(value) => updateRow(index, column.key, value)"
							/>
						</td>
						<td class="px-3 py-2 align-top">
							<Button
								v-if="!disabled"
								variant="ghost"
								@click="removeRow(index)"
							>
								Remove
							</Button>
						</td>
					</tr>
				</tbody>
			</table>
		</div>
		<Button v-if="!disabled" variant="outline" @click="addRow">+ Add row</Button>
	</div>
</template>

<script setup>
import {
	fetchDeliveryItemDetails,
	fetchPurchaseItemDetails,
	recalculateRowAmounts,
} from "@/utils/masterData"
import { toast } from "frappe-ui"

const props = defineProps({
	modelValue: {
		type: Array,
		default: () => [],
	},
	columns: {
		type: Array,
		required: true,
	},
	childDoctype: {
		type: String,
		required: true,
	},
	disabled: {
		type: Boolean,
		default: false,
	},
	defaultRow: {
		type: Object,
		default: () => ({}),
	},
	itemDetailsContext: {
		type: Object,
		default: () => ({}),
	},
})

const emit = defineEmits(["update:modelValue"])

function addRow() {
	emit("update:modelValue", [
		...props.modelValue,
		{ doctype: props.childDoctype, ...props.defaultRow },
	])
}

function removeRow(index) {
	const rows = [...props.modelValue]
	rows.splice(index, 1)
	emit("update:modelValue", rows)
}

function replaceRow(index, row) {
	const rows = props.modelValue.map((existing, rowIndex) =>
		rowIndex === index ? row : existing,
	)
	emit("update:modelValue", rows)
}

async function enrichRow(index, row) {
	if (!row.item_code || props.disabled) return

	try {
		let enriched = row
		if (props.childDoctype === "Purchase Order Item") {
			enriched = await fetchPurchaseItemDetails(row, props.itemDetailsContext)
		} else if (props.childDoctype === "Delivery Note Item") {
			enriched = await fetchDeliveryItemDetails(row, props.itemDetailsContext)
		}
		replaceRow(index, enriched)
	} catch (error) {
		toast.error(error?.messages?.[0] || error?.message || "Failed to load item details")
	}
}

async function updateRow(index, key, value) {
	let row = { ...props.modelValue[index], [key]: value }

	if (key === "qty" || key === "rate") {
		row = recalculateRowAmounts(row)
	}

	replaceRow(index, row)

	if (key === "item_code" && value) {
		await enrichRow(index, row)
	} else if ((key === "qty" || key === "rate") && row.item_code) {
		replaceRow(index, recalculateRowAmounts(row))
	}
}
</script>
