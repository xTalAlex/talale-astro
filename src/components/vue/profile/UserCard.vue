<template>
  <div v-if="$isLogged" class="card bg-base-200 w-full shadow-xl sm:flex-row">
    <div class="grid w-full place-items-center p-4 py-8 sm:w-1/2 md:w-1/3">
      <div class="dropdown dropdown-top">
        <div tabindex="0">
          <div class="avatar">
            <div
              class="mask mask-squircle bg-base-content/10 grid h-24 w-24 place-items-center p-px"
            >
              <img
                v-if="$userInfo.avatar"
                :src="$userInfo.avatar"
                width="94"
                height="94"
                :alt="$userInfo.name"
                decoding="async"
                class="mask mask-squircle"
                @error="handleAvatarError"
              />
              <IconUser v-else class="h-12 w-12" aria-hidden="true" />
            </div>
          </div>
        </div>
        <div tabindex="0" class="dropdown-content py-2">
          <div
            class="card compact rounded-box bg-neutral text-neutral-content shadow-xl md:w-72"
          >
            <div class="card-body">
              <div class="card-title text-base font-extrabold capitalize">
                ID - {{ $userInfo.id }}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="w-full text-center">
        <div class="text-lg font-extrabold">{{ $userInfo.name }}</div>
        <div
          class="text-base-content/70 my-3 text-sm"
          :class="{ 'text-warning': !$userInfo.emailVerified }"
        >
          {{ $userInfo.email }}
        </div>
      </div>
      <div
        class="my-6 flex flex-col items-center justify-center space-y-1 sm:my-0"
      >
        <div class="badge badge-ghost cursor-default">
          Iscrizione: {{ formatDate($userInfo.createdAt) }}
        </div>
        <div class="badge badge-ghost cursor-default">
          Ultima Modifica: {{ formatDate($userInfo.updatedAt) }}
        </div>
      </div>
      <div
        class="badge badge-accent badge-sm mt-2 cursor-default py-4 font-bold tracking-wide"
      >
        {{ $userInfo.isAdmin ? "ADMIN" : "UTENTE" }}
      </div>
    </div>
    <div class="card w-full sm:w-1/2 md:w-2/3">
      <div class="card-body">
        <TabsWrapper header-class="card-title" :tabs="profileTabs">
          <TabItem :title="profileTabs[0]">
            <UserInfo />
          </TabItem>
          <TabItem :title="profileTabs[1]">
            <UserUpdateForm
              :default-name="$userInfo.name"
              :default-email="$userInfo.email"
              @user-updated="handleUpdate"
            />
          </TabItem>
          <TabItem :title="profileTabs[2]">
            <UserScreenRecordings />
          </TabItem>
        </TabsWrapper>
      </div>
    </div>
  </div>
  <div v-else class="grid place-items-center">
    <div v-if="$isAuthLoading" class="flex w-full justify-center">
      <div class="skeleton h-120 w-full max-w-full"></div>
    </div>
    <div v-else>
      <a class="link" @click="handleLogin">Sei disconnesso. Vai al Login.</a>
    </div>
  </div>
</template>

<script setup>
import { useStore } from "@nanostores/vue";

import TabItem from "@src/components/vue/common/TabItem.vue";
import TabsWrapper from "@src/components/vue/common/TabsWrapper.vue";
import UserInfo from "@src/components/vue/profile/UserInfo.vue";
import UserScreenRecordings from "@src/components/vue/profile/UserScreenRecordings.vue";
import UserUpdateForm from "@src/components/vue/profile/UserUpdateForm.vue";
import {
  isAuthLoading,
  isLogged,
  userInfo,
  refreshSession,
} from "@src/lib/authStore";
import { openLoginModal } from "@src/lib/loginModalStore";
import { formatDate } from "@src/lib/utils";

import IconUser from "~icons/pixelarticons/user";

const $isAuthLoading = useStore(isAuthLoading);
const $isLogged = useStore(isLogged);
const $userInfo = useStore(userInfo);

const profileTabs = ["Info", "Modifica", "Registrazioni"];

const handleLogin = () => {
  openLoginModal();
};
const handleAvatarError = () => {
  userInfo.setKey("avatar", null);
};
const handleUpdate = async () => {
  await refreshSession();
};
</script>
