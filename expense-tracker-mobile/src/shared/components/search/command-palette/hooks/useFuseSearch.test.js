import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";
import { useFuseSearch } from "./useFuseSearch";

const ACTIONS = [
  { id: "nav-budgets", name: "Budgets", subtitle: "finance", keywords: ["budgets"], category: "Navigation", section: "finance" },
  { id: "nav-categories", name: "Categories", subtitle: "finance", keywords: ["categories"], category: "Navigation", section: "finance" },
  { id: "nav-bills", name: "Bills", subtitle: "finance", keywords: ["bills"], category: "Navigation", section: "finance" },
];

function renderSearch(query) {
  return renderHook(
    ({ currentQuery }) =>
      useFuseSearch({
        actions: ACTIONS,
        query: currentQuery,
        currentRoute: "/dashboard",
        recentIds: [],
        frequencyMap: {},
      }),
    { initialProps: { currentQuery: query } },
  );
}

describe("useFuseSearch live results", () => {
  it("returns matches on the same render as the query changes, without a debounce", () => {
    const { result, rerender } = renderSearch("");
    expect(result.current.flatResults).toHaveLength(0);

    rerender({ currentQuery: "bud" });

    expect(result.current.flatResults.map((item) => item.id)).toContain("nav-budgets");
  });

  it("never reports loading, so the empty state cannot flash while typing", () => {
    const { result } = renderSearch("cat");
    expect(result.current.loading).toBe(false);
    expect(result.current.flatResults.map((item) => item.id)).toContain("nav-categories");
  });
});
