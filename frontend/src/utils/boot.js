export async function initBoot() {
	if (import.meta.env.PROD) {
		return
	}

	if (window.csrf_token && window.site_name) {
		return
	}

	try {
		const response = await fetch(
			"/api/method/greenwheels.www.greenwheels.get_context_for_dev",
			{
				method: "POST",
				headers: {
					Accept: "application/json",
					"Content-Type": "application/json",
				},
				credentials: "include",
			},
		)

		if (!response.ok) {
			throw new Error(`Boot request failed (${response.status})`)
		}

		const json = await response.json()
		const boot = json.message || {}

		for (const [key, value] of Object.entries(boot)) {
			window[key] = value
		}
	} catch (error) {
		console.warn("Failed to load dev boot data:", error)
		window.site_name = window.site_name || "mysite.local"
	}
}
