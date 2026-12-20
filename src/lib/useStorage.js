import { getCurrentInstance, onMounted, ref, watch } from "vue";

/**
 * @template T
 * @param {string} key
 * @param {T} [defaultVal]
 * @returns {import('vue').Ref<T | null>}
 */
export function useStorage(key, defaultVal = null) {
  const val = ref(defaultVal);

  function hydrate() {
    const storedVal = read();

    if (storedVal !== undefined && storedVal !== null) {
      val.value = storedVal;
    } else {
      write();
    }

    watch(val, write, { deep: true });
  }

  if (getCurrentInstance()) {
    onMounted(hydrate);
  } else {
    hydrate();
  }

  function read() {
    let result = null;

    if (typeof window !== "undefined" && window.localStorage) {
      try {
        const item = window.localStorage.getItem(key);
        result = item ? JSON.parse(item) : null;
      } catch (error) {
        console.warn(`Error reading localStorage key "${key}":`, error);
      }
    }

    return result;
  }

  function write() {
    if (typeof window !== "undefined" && window.localStorage) {
      if (val.value == null) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, JSON.stringify(val.value));
      }
    }
  }

  return val;
}
