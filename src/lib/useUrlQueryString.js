import { onBeforeUnmount, onMounted, ref } from "vue";

/**
 * Synchronizes a reactive value with a URL query-string parameter.
 *
 * @param {object} options
 * @param {string} options.key Query-string parameter name.
 * @param {string} options.defaultValue Value used when the parameter is missing or invalid.
 * @param {string[]|null} [options.allowedValues] Allowed values; no validation when `null`.
 * @param {boolean} [options.omitDefault] Removes the parameter when the value equals the default.
 * @returns {{ value: import("vue").Ref<string>, setValue: (nextValue: string, options?: { replace?: boolean }) => void }}
 */
export function useUrlQueryString({
  key,
  defaultValue,
  allowedValues = null,
  omitDefault = true,
}) {
  const value = ref(readQueryValue({ key, defaultValue, allowedValues }));

  const setValue = (nextValue, options = {}) => {
    if (nextValue !== value.value) {
      value.value = nextValue;
      writeQueryValue(nextValue, {
        key,
        defaultValue,
        omitDefault,
        ...options,
      });
    }
  };

  const handlePopState = () => {
    value.value = readQueryValue({ key, defaultValue, allowedValues });
  };

  onMounted(() => {
    writeQueryValue(value.value, {
      key,
      defaultValue,
      omitDefault,
      replace: true,
    });
    window.addEventListener("popstate", handlePopState);
  });

  onBeforeUnmount(() => {
    window.removeEventListener("popstate", handlePopState);
  });

  return { value, setValue };
}

/**
 * Reads and validates a query-string value.
 *
 * @param {object} options
 * @param {string} options.key Query-string parameter name.
 * @param {string} options.defaultValue Fallback value.
 * @param {string[]|null} options.allowedValues Allowed values; no validation when `null`.
 * @returns {string}
 */
const readQueryValue = ({ key, defaultValue, allowedValues }) => {
  let value = defaultValue;

  if (typeof window !== "undefined") {
    const raw = new URLSearchParams(window.location.search).get(key);
    const isValid =
      raw !== null && (allowedValues === null || allowedValues.includes(raw));

    if (isValid) {
      value = raw;
    }
  }

  return value;
};

/**
 * Writes a query-string value using the History API.
 *
 * @param {string} nextValue Value to write.
 * @param {object} options
 * @param {string} options.key Query-string parameter name.
 * @param {string} options.defaultValue Default value omitted when `omitDefault` is enabled.
 * @param {boolean} options.omitDefault Whether to remove the parameter for the default value.
 * @param {boolean} [options.replace] Use `replaceState` instead of `pushState`.
 */
const writeQueryValue = (
  nextValue,
  { key, defaultValue, omitDefault, replace = false },
) => {
  if (typeof window !== "undefined") {
    const url = new URL(window.location.href);

    if (omitDefault && nextValue === defaultValue) {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, nextValue);
    }

    const nextUrl = `${url.pathname}${url.search}${url.hash}`;

    if (replace) {
      window.history.replaceState(window.history.state, "", nextUrl);
    } else {
      window.history.pushState(window.history.state, "", nextUrl);
    }
  }
};
