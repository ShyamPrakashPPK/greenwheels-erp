import { frappeRequest } from "frappe-ui"

const PO_ITEM_COLUMNS = [
	{
		key: "item_code",
		label: "Item",
		type: "link",
		linkDoctype: "Item",
		placeholder: "Select item",
	},
	{ key: "qty", label: "Qty", type: "number" },
	{ key: "rate", label: "Rate", type: "number" },
	{ key: "schedule_date", label: "Required By", type: "date" },
]

const DN_ITEM_COLUMNS = [
	{
		key: "item_code",
		label: "Item",
		type: "link",
		linkDoctype: "Item",
		placeholder: "Select item",
	},
	{ key: "qty", label: "Qty", type: "number" },
	{ key: "rate", label: "Rate", type: "number" },
]

const TABLE_PARENTFIELDS = {
	taxi_items: "taxi_items",
	crusher_items: "crusher_items",
	items: "items",
}

export function emptyMasterDataDoc() {
	return {
		doctype: "Master Data",
		crusher_included: 0,
		taxi_items: [],
		crusher_items: [],
		items: [],
		taxi_taxes: [],
		crusher_taxes: [],
		taxes: [],
	}
}

function isInvalidQty(qty) {
	if (qty === undefined || qty === null || qty === "") return true
	return Number(qty) <= 0
}

export function validateMasterData(doc) {
	const errors = []

	if (!doc.project) errors.push("Project is required")
	if (!doc.company) errors.push("Company is required")
	if (!doc.taxi) errors.push("Taxi supplier is required")
	if (!doc.taxi_date) errors.push("Taxi date is required")
	if (!doc.customer) errors.push("Customer is required")
	if (!doc.date) errors.push("Delivery order date is required")

	if (!doc.taxi_items?.length) {
		errors.push("Add at least one Taxi PO item")
	} else {
		doc.taxi_items.forEach((row, index) => {
			if (!row.item_code) errors.push(`Taxi PO row ${index + 1}: item is required`)
			if (isInvalidQty(row.qty)) errors.push(`Taxi PO row ${index + 1}: qty is required`)
		})
	}

	if (!doc.crusher_included) {
		if (!doc.crusher) errors.push("Crusher supplier is required")
		if (!doc.crusher_date) errors.push("Crusher date is required")
		if (!doc.crusher_items?.length) {
			errors.push("Add at least one Crusher PO item")
		} else {
			doc.crusher_items.forEach((row, index) => {
				if (!row.item_code) errors.push(`Crusher PO row ${index + 1}: item is required`)
				if (isInvalidQty(row.qty)) {
					errors.push(`Crusher PO row ${index + 1}: qty is required`)
				}
			})
		}
	}

	if (!doc.items?.length) {
		errors.push("Add at least one Delivery Order item")
	} else {
		doc.items.forEach((row, index) => {
			if (!row.item_code) errors.push(`Delivery Order row ${index + 1}: item is required`)
			if (isInvalidQty(row.qty)) {
				errors.push(`Delivery Order row ${index + 1}: qty is required`)
			}
		})
	}

	return errors
}

function getChildDoctype(table) {
	if (table === "items") return "Delivery Note Item"
	return "Purchase Order Item"
}

function cleanChildRow(row, table, index) {
	const cleanRow = { ...row }
	delete cleanRow.__key

	cleanRow.doctype = cleanRow.doctype || getChildDoctype(table)
	cleanRow.parentfield = TABLE_PARENTFIELDS[table] || table
	cleanRow.idx = index + 1

	if (cleanRow.qty !== undefined && cleanRow.qty !== "") {
		cleanRow.qty = Number(cleanRow.qty)
	}
	if (cleanRow.rate !== undefined && cleanRow.rate !== "") {
		cleanRow.rate = Number(cleanRow.rate)
	}
	if (cleanRow.conversion_factor !== undefined && cleanRow.conversion_factor !== "") {
		cleanRow.conversion_factor = Number(cleanRow.conversion_factor)
	}

	return cleanRow
}

export function serializeMasterDataDoc(doc) {
	const payload = JSON.parse(JSON.stringify(doc))

	for (const table of ["taxi_items", "crusher_items", "items"]) {
		payload[table] = (payload[table] || []).map((row, index) =>
			cleanChildRow(row, table, index),
		)
	}

	payload.taxi_taxes = payload.taxi_taxes || []
	payload.crusher_taxes = payload.crusher_taxes || []
	payload.taxes = payload.taxes || []

	if (payload.crusher_included) {
		payload.crusher = null
		payload.crusher_date = null
		payload.crusher_items = []
		payload.crusher_taxes = []
	}

	return payload
}

export async function fetchProjectName(project) {
	if (!project) return null

	const value = await frappeRequest({
		url: "frappe.client.get_value",
		params: {
			doctype: "Project",
			filters: { name: project },
			fieldname: "project_name",
		},
	})
	return value?.project_name || null
}

function applyItemAmounts(row) {
	const qty = Number(row.qty) || 0
	const rate = Number(row.rate) || 0
	const discountAmount = Number(row.discount_amount) || 0

	row.amount = qty * rate
	row.base_amount = row.amount
	row.base_rate = rate
	row.net_amount = row.amount - discountAmount
	row.base_net_amount = row.net_amount

	return row
}

function applyItemDetailsToRow(row, itemDetails) {
	const updated = { ...row }

	if (itemDetails.item_name) {
		updated.item_name = itemDetails.item_name
	} else if (updated.item_code) {
		updated.item_name = updated.item_code
	}

	if (itemDetails.conversion_factor) {
		updated.conversion_factor = itemDetails.conversion_factor
	} else if (!updated.conversion_factor) {
		updated.conversion_factor = 1
	}

	if (itemDetails.uom && !updated.uom) {
		updated.uom = itemDetails.uom
	}

	if (itemDetails.stock_uom && !updated.stock_uom) {
		updated.stock_uom = itemDetails.stock_uom
	}

	if (!updated.rate || Number(updated.rate) === 0) {
		updated.rate =
			itemDetails.price_list_rate || itemDetails.rate || 0
	}

	return applyItemAmounts(updated)
}

export async function fetchPurchaseItemDetails(row, context) {
	const { company, supplier, transactionDate } = context
	if (!company || !supplier || !row.item_code) return row

	const itemDetails = await frappeRequest({
		url: "erpnext.stock.get_item_details.get_item_details",
		params: {
			doc: {
				doctype: "Purchase Order",
				company,
				supplier,
				transaction_date: transactionDate,
				conversion_rate: 1,
				buying_price_list: null,
				ignore_pricing_rule: 1,
			},
			args: {
				item_code: row.item_code,
				company,
				supplier,
				transaction_date: transactionDate,
				conversion_rate: 1,
				buying_price_list: null,
				price_list_currency: null,
				plc_conversion_rate: 1,
				ignore_pricing_rule: 1,
				doctype: "Purchase Order",
				qty: row.qty || 1,
				uom: row.uom,
				conversion_factor: row.conversion_factor,
			},
		},
	})

	return applyItemDetailsToRow(row, itemDetails || {})
}

export async function fetchDeliveryItemDetails(row, context) {
	const { company, customer, postingDate } = context
	if (!company || !customer || !row.item_code) return row

	const itemDetails = await frappeRequest({
		url: "erpnext.stock.get_item_details.get_item_details",
		params: {
			doc: {
				doctype: "Delivery Note",
				company,
				customer,
				posting_date: postingDate,
				conversion_rate: 1,
				selling_price_list: null,
				ignore_pricing_rule: 1,
			},
			args: {
				item_code: row.item_code,
				company,
				customer,
				transaction_date: postingDate,
				conversion_rate: 1,
				selling_price_list: null,
				price_list_currency: null,
				plc_conversion_rate: 1,
				ignore_pricing_rule: 1,
				doctype: "Delivery Note",
				qty: row.qty || 1,
				uom: row.uom,
				conversion_factor: row.conversion_factor,
			},
		},
	})

	return applyItemDetailsToRow(row, itemDetails || {})
}

export function recalculateRowAmounts(row) {
	return applyItemAmounts({ ...row })
}

export { PO_ITEM_COLUMNS, DN_ITEM_COLUMNS }
