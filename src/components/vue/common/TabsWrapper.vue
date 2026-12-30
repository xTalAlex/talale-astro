<template>
  <div>
    <div class="tabs-box tabs bg-base-300" :class="headerClass">
      <div
        v-for="(tabTitle, index) in tabTitles"
        :key="index"
        class="tab"
        :class="{ 'tab-active': tabTitle == selectedTabTitle }"
        @click="selectedTabTitle = tabTitle"
      >
        {{ tabTitle }}
      </div>
    </div>
    <slot />
  </div>
</template>

<script setup>
import { computed, provide, ref } from "vue";

import { useUrlQueryString } from "@src/lib/useUrlQueryString";
import { slugify } from "@src/lib/utils";

const props = defineProps({
  headerClass: {
    type: String,
    required: false,
    default: "",
  },
  tabs: {
    type: Array,
    required: true,
  },
});

const tabTitles = ref(props.tabs);
const tabSlugs = tabTitles.value.map((title) => slugify(title));

const { value: selectedSlug, setValue: setSelectedSlug } = useUrlQueryString({
  key: "tab",
  defaultValue: tabSlugs[0],
  allowedValues: tabSlugs,
  omitDefault: true,
});

const selectedTabTitle = computed({
  get: () =>
    tabTitles.value.find((title) => slugify(title) === selectedSlug.value) ??
    tabTitles.value[0],
  set: (title) => setSelectedSlug(slugify(title)),
});

provide("selectedTabTitle", selectedTabTitle);
</script>
