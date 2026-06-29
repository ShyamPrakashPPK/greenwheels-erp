<template>
	<div class="flex min-h-screen items-center justify-center bg-emerald-950 px-4">
		<div class="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
			<div class="mb-6 flex items-center gap-3">
				<img
					:src="iconUrl"
					alt="Green Wheels"
					class="h-10 w-10 rounded-lg"
				/>
				<div>
					<h1 class="text-lg font-semibold text-gray-900">Green Wheels</h1>
					<p class="text-sm text-gray-500">Sign in to continue</p>
				</div>
			</div>

			<form class="flex flex-col space-y-4" @submit.prevent="submit">
				<Input
					v-model="email"
					required
					type="text"
					placeholder="Administrator"
					label="User ID"
				/>
				<Input
					v-model="password"
					required
					type="password"
					placeholder="••••••"
					label="Password"
				/>
				<Button
					type="submit"
					:loading="session.login.loading"
					variant="solid"
					class="w-full"
				>
					Login
				</Button>
			</form>
		</div>
	</div>
</template>

<script setup>
import { ref } from "vue"
import iconUrl from "@/assets/icon.svg"
import { session } from "../data/session"

const email = ref("")
const password = ref("")

function submit() {
	session.login.submit({
		email: email.value,
		password: password.value,
	})
}
</script>
