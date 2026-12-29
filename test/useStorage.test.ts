// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";

import { useStorage } from "@src/lib/useStorage";

import { stubLocalStorage, type MockStorage } from "./support/storage";

describe("useStorage", () => {
  let storage: MockStorage;

  beforeEach(() => {
    storage = stubLocalStorage();
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  it("should initialize with default value when localStorage is empty", () => {
    const val = useStorage("test_key", "default");
    expect(val.value).toBe("default");
    expect(storage.setItem).toHaveBeenCalledWith("test_key", '"default"');
  });

  it("should initialize with value from localStorage if exists", () => {
    storage.values.set("test_key", '"stored_value"');
    const val = useStorage("test_key", "default");
    expect(val.value).toBe("stored_value");
  });

  it("should update localStorage when the ref value changes", async () => {
    const val = useStorage("test_key", "default");
    val.value = "new_value";

    await nextTick();

    expect(storage.setItem).toHaveBeenCalledWith("test_key", '"new_value"');
  });

  it("should remove item from localStorage when value is set to null", async () => {
    const val = useStorage("test_key", "default");
    val.value = null;

    await nextTick();

    expect(storage.removeItem).toHaveBeenCalledWith("test_key");
  });

  it("should allow storing empty strings", async () => {
    const val = useStorage("test_key", "default");
    val.value = "";

    await nextTick();

    expect(storage.setItem).toHaveBeenCalledWith("test_key", '""');
  });

  it("should allow storing 0", async () => {
    const val = useStorage("test_key", 1);
    val.value = 0;

    await nextTick();

    expect(storage.setItem).toHaveBeenCalledWith("test_key", "0");
  });

  it("should allow storing false", async () => {
    const val = useStorage("test_key", true);
    val.value = false;

    await nextTick();

    expect(storage.setItem).toHaveBeenCalledWith("test_key", "false");
  });

  it("should handle invalid JSON in localStorage gracefully", () => {
    storage.values.set("test_key", "invalid_json{[");
    const val = useStorage("test_key", "fallback");

    expect(console.warn).toHaveBeenCalled();
    expect(val.value).toBe("fallback");
    expect(storage.setItem).toHaveBeenCalledWith("test_key", '"fallback"');
  });

  it("should handle SSR gracefully (window undefined)", () => {
    vi.unstubAllGlobals();

    const val = useStorage("test_key", "ssr_default");
    expect(val.value).toBe("ssr_default");

    val.value = "ssr_update";
  });
});
