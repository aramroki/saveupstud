import { describe, expect, it } from "vitest";
import kk from "../../src/messages/kk.json";
import ru from "../../src/messages/ru.json";
import { collectMessageKeys } from "../../src/lib/message-keys";

describe("message dictionaries", () => {
  it("keeps identical keys in ru.json and kk.json", () => {
    expect(collectMessageKeys(kk).sort()).toEqual(collectMessageKeys(ru).sort());
  });
});
