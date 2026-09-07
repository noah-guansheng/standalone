import { nextUniqueHandle, slugifyHandle } from "../slug"

describe("journal handle slug", () => {
  it("slugifies a title", () => {
    expect(slugifyHandle("Quiet Evening Guide")).toBe("quiet-evening-guide")
  })

  it("increments when the handle is taken", () => {
    expect(
      nextUniqueHandle("quiet-evening", new Set(["quiet-evening"]))
    ).toBe("quiet-evening-2")
  })
})
