import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi, describe, it, expect, beforeEach, afterEach } from "vitest";
import App from "./App";

const mockData = [
  { id: 1, title: "Title 1", body: "Body 1", userId: 1 },
  { id: 2, title: "Title 2", body: "Body 2", userId: 1 },
];

describe("App", () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches data and manages loading state correctly", async () => {
    let resolveFetch!: (value: Response) => void;
    const fetchPromise = new Promise<Response>((res) => {
      resolveFetch = res;
    });

    vi.mocked(fetch).mockReturnValueOnce(fetchPromise);

    render(<App />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    resolveFetch(new Response(JSON.stringify(mockData), { status: 200 }));

    await waitFor(() => {
      expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
    });

    expect(screen.getByText("Title 1")).toBeInTheDocument();
    expect(screen.getByText("Title 2")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(
      "https://jsonplaceholder.typicode.com/posts",
    );
  });

  it("debounces fetchData calls when update button is clicked repeatedly", async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify(mockData), { status: 200 }),
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
    });

    const fetchCallsAfterMount = vi.mocked(fetch).mock.calls.length;
    const button = screen.getAllByRole("button", { name: /update/i })[0];

    await userEvent.click(button);
    await userEvent.click(button);
    await userEvent.click(button);

    expect(vi.mocked(fetch).mock.calls.length).toBe(fetchCallsAfterMount);

    await new Promise(r => setTimeout(r, 600));

    await waitFor(() => {
      expect(vi.mocked(fetch).mock.calls.length).toBe(fetchCallsAfterMount + 1);
    });
  });
});
