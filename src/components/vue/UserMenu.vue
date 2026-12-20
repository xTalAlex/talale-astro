<template>
  <div
    v-if="$isAuthLoading"
    class="flex size-10 items-center justify-center"
    role="status"
    aria-label="Caricamento stato autenticazione"
  >
    <span class="loading loading-ring loading-xs size-6"></span>
  </div>
  <div v-else class="dropdown dropdown-end">
    <label tabindex="0" class="avatar btn btn-circle btn-ghost uppercase">
      <div v-if="$userInfo.avatar" class="h-8 w-8 rounded-full">
        <img
          :src="$userInfo.avatar"
          :alt="$userInfo.name"
          width="32"
          height="32"
          decoding="async"
        />
      </div>
      <div v-else class="h-6 w-6">
        <slot />
      </div>
    </label>
    <ul
      tabindex="0"
      class="menu-compact menu dropdown-content rounded-box bg-base-300 mt-3 w-52 p-2 shadow-sm"
    >
      <li v-if="$isLogged">
        <a href="/profile/">Profilo</a>
      </li>
      <li v-if="$isLogged && $userInfo.isAdmin">
        <a href="/admin">Admin</a>
      </li>
      <li v-if="!$isLogged">
        <button @click="handleLogin">Login</button>
      </li>
      <li v-if="$isLogged">
        <button @click="handleLogout">Logout</button>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { useStore } from "@nanostores/vue";

import { logout } from "@src/lib/authActions";
import { isAuthLoading, isLogged, userInfo } from "@src/lib/authStore";
import { openLoginModal } from "@src/lib/loginModalStore";

const $isAuthLoading = useStore(isAuthLoading);
const $isLogged = useStore(isLogged);
const $userInfo = useStore(userInfo);

const handleLogin = () => {
  openLoginModal();
};
const handleLogout = () => {
  void logout();
};
</script>
