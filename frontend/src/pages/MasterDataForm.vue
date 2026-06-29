<template>
	<div class="mx-auto max-w-5xl space-y-6">
		<div class="flex items-center justify-between">
			<Button variant="ghost" @click="$router.push({ name: 'MasterDataList' })">
				← Back to list
			</Button>
			<div class="flex items-center gap-2">
				<Badge v-if="doc.docstatus === 1" theme="green">Submitted</Badge>
				<Badge v-else-if="doc.docstatus === 2" theme="red">Cancelled</Badge>
				<Badge v-else theme="orange">Draft</Badge>
				<Button
					v-if="!isReadOnly"
					variant="solid"
					:loading="saving"
					@click="save"
				>
					Save
				</Button>
			</div>
		</div>

		<div
			v-if="validationErrors.length"
			class="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
		>
			<p class="font-medium">Please fix the following before saving:</p>
			<ul class="mt-2 list-disc space-y-1 pl-5">
				<li v-for="error in validationErrors" :key="error">{{ error }}</li>
			</ul>
		</div>

		<div v-if="loading" class="rounded-xl border bg-white p-8 text-sm text-gray-500">
			Loading master data...
		</div>

		<template v-else>
			<section class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
				<h2 class="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
					Basic Info
				</h2>
				<div class="grid gap-4 md:grid-cols-2">
					<Link
						v-model="project"
						doctype="Project"
						label="Project"
						:required="true"
						:disabled="isReadOnly"
						placeholder="Select Project"
					/>
					<Link
						v-model="company"
						doctype="Company"
						label="Company"
						:required="true"
						:disabled="isReadOnly"
						placeholder="Select Company"
					/>
				</div>
			</section>

			<section class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
				<h2 class="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
					Taxi PO
				</h2>
				<div class="mb-4 grid gap-4 md:grid-cols-2">
					<Link
						v-model="taxi"
						doctype="Supplier"
						label="Taxi Supplier"
						:required="true"
						:disabled="isReadOnly"
						placeholder="Select Supplier"
					/>
					<Input
						v-model="taxiDate"
						type="date"
						label="Date"
						:disabled="isReadOnly"
					/>
					<label class="flex items-center gap-2 text-sm text-gray-700 md:col-span-2">
						<input
							type="checkbox"
							:checked="!!doc.crusher_included"
							:disabled="isReadOnly"
							class="rounded border-gray-300"
							@change="setField('crusher_included', $event.target.checked ? 1 : 0)"
						/>
						Include crusher in taxi PO
					</label>
				</div>
				<div class="space-y-2">
					<label class="block text-sm font-medium text-gray-700">
						Items <span class="text-red-500">*</span>
					</label>
					<p class="text-xs text-gray-500">
						Select each item from the dropdown after typing to search.
					</p>
					<LineItemsTable
						v-model="taxiItems"
						:columns="poItemColumns"
						child-doctype="Purchase Order Item"
						:disabled="isReadOnly"
						:default-row="{ schedule_date: doc.taxi_date || '' }"
						:item-details-context="taxiItemContext"
					/>
				</div>
			</section>

			<section
				v-if="!doc.crusher_included"
				class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
			>
				<h2 class="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
					Crusher PO
				</h2>
				<div class="mb-4 grid gap-4 md:grid-cols-2">
					<Link
						v-model="crusher"
						doctype="Supplier"
						label="Crusher Supplier"
						:required="true"
						:disabled="isReadOnly"
						placeholder="Select Supplier"
					/>
					<Input
						v-model="crusherDate"
						type="date"
						label="Date"
						:disabled="isReadOnly"
					/>
				</div>
				<div class="space-y-2">
					<label class="block text-sm font-medium text-gray-700">
						Items <span class="text-red-500">*</span>
					</label>
					<LineItemsTable
						v-model="crusherItems"
						:columns="poItemColumns"
						child-doctype="Purchase Order Item"
						:disabled="isReadOnly"
						:default-row="{ schedule_date: doc.crusher_date || '' }"
						:item-details-context="crusherItemContext"
					/>
				</div>
			</section>

			<section class="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
				<h2 class="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
					Delivery Order
				</h2>
				<div class="mb-4 grid gap-4 md:grid-cols-3">
					<Link
						v-model="customer"
						doctype="Customer"
						label="Customer"
						:required="true"
						:disabled="isReadOnly"
						placeholder="Select Customer"
					/>
					<Input
						v-model="deliveryDate"
						type="date"
						label="Date"
						:disabled="isReadOnly"
					/>
					<Input
						v-model="deliveryTime"
						type="time"
						label="Time"
						:disabled="isReadOnly"
					/>
				</div>
				<div class="space-y-2">
					<label class="block text-sm font-medium text-gray-700">
						Items <span class="text-red-500">*</span>
					</label>
					<LineItemsTable
						v-model="deliveryItems"
						:columns="dnItemColumns"
						child-doctype="Delivery Note Item"
						:disabled="isReadOnly"
						:item-details-context="deliveryItemContext"
					/>
				</div>
			</section>
		</template>
	</div>
</template>

<script setup>
import LineItemsTable from "@/components/LineItemsTable.vue"
import {
	DN_ITEM_COLUMNS,
	PO_ITEM_COLUMNS,
	emptyMasterDataDoc,
	fetchProjectName,
	serializeMasterDataDoc,
	validateMasterData,
} from "@/utils/masterData"
import { createDocumentResource, createResource, toast } from "frappe-ui"
import { computed, reactive, ref, watch } from "vue"
import { useRoute, useRouter } from "vue-router"

const props = defineProps({
	name: {
		type: String,
		default: "",
	},
})

const route = useRoute()
const router = useRouter()

const isNew = computed(() => route.name === "MasterDataNew")
const saving = ref(false)
const validationErrors = ref([])
const poItemColumns = PO_ITEM_COLUMNS
const dnItemColumns = DN_ITEM_COLUMNS

const localDoc = reactive(emptyMasterDataDoc())
const docResource = ref(null)

function initDocResource(name) {
	if (!name || name === "new") {
		return
	}

	docResource.value = createDocumentResource({
		doctype: "Master Data",
		name,
		auto: true,
	})
}

watch(
	() => [route.name, props.name],
	() => {
		if (isNew.value) {
			docResource.value = null
			Object.assign(localDoc, emptyMasterDataDoc())
			validationErrors.value = []
			return
		}

		if (props.name) {
			initDocResource(props.name)
		}
	},
	{ immediate: true },
)

const doc = computed(() => {
	if (isNew.value) {
		return localDoc
	}
	return docResource.value?.doc || {}
})

const loading = computed(() => {
	if (isNew.value) {
		return false
	}
	return docResource.value?.get?.loading
})

const isReadOnly = computed(
	() => doc.value.docstatus === 1 || doc.value.docstatus === 2,
)

function bindField(fieldname) {
	return computed({
		get() {
			let value
			if (isNew.value) {
				value = localDoc[fieldname]
			} else {
				value = docResource.value?.doc?.[fieldname]
			}
			if (
				(fieldname === "items" || fieldname.endsWith("_items")) &&
				!value
			) {
				return []
			}
			return value
		},
		set(value) {
			setField(fieldname, value)
		},
	})
}

const company = bindField("company")
const taxi = bindField("taxi")
const taxiDate = bindField("taxi_date")
const crusher = bindField("crusher")
const crusherDate = bindField("crusher_date")
const customer = bindField("customer")
const deliveryDate = bindField("date")
const deliveryTime = bindField("time")
const taxiItems = bindField("taxi_items")
const crusherItems = bindField("crusher_items")
const deliveryItems = bindField("items")

const project = computed({
	get() {
		if (isNew.value) {
			return localDoc.project
		}
		return docResource.value?.doc?.project
	},
	set(value) {
		setField("project", value)
		if (!value) {
			setField("project_name", null)
			return
		}
		fetchProjectName(value)
			.then((projectName) => setField("project_name", projectName))
			.catch(() => {})
	},
})

const taxiItemContext = computed(() => ({
	company: doc.value.company,
	supplier: doc.value.taxi,
	transactionDate: doc.value.taxi_date,
}))

const crusherItemContext = computed(() => ({
	company: doc.value.company,
	supplier: doc.value.crusher,
	transactionDate: doc.value.crusher_date,
}))

const deliveryItemContext = computed(() => ({
	company: doc.value.company,
	customer: doc.value.customer,
	postingDate: doc.value.date,
}))

function setField(fieldname, value) {
	if (isNew.value) {
		localDoc[fieldname] = value
	} else if (docResource.value?.doc) {
		docResource.value.doc[fieldname] = value
	}
	validationErrors.value = []
}

function showError(error) {
	const message =
		error?.messages?.[0] ||
		error?.message ||
		(typeof error === "string" ? error : "Failed to save Master Data")
	toast.error(message)
}

const saveDoc = createResource({
	url: "greenwheels.api.master_data.save_master_data",
	onSuccess(data) {
		validationErrors.value = []
		if (isNew.value) {
			toast.success("Master Data created")
			router.replace({
				name: "MasterDataDetail",
				params: { name: data.name },
			})
			return
		}

		toast.success("Master Data saved")
		docResource.value?.reload()
	},
	onError(error) {
		showError(error)
	},
})

async function save() {
	const sourceDoc = isNew.value ? localDoc : docResource.value?.doc
	const payload = serializeMasterDataDoc(sourceDoc)

	const errors = validateMasterData(payload)
	validationErrors.value = errors
	if (errors.length) {
		toast.error(errors[0])
		return
	}

	saving.value = true
	try {
		await saveDoc.submit({ doc: payload })
	} catch (error) {
		showError(error)
	} finally {
		saving.value = false
	}
}
</script>
