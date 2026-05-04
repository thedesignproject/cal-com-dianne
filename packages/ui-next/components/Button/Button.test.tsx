import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";

import { Button } from "./Button";

describe("Button", () => {
  it("renders the label as the accessible name and uses role=button (relationships.role)", () => {
    render(<Button>Save changes</Button>);
    expect(screen.getByRole("button", { name: "Save changes" })).not.toBeNull();
  });

  it("invokes onClick when activated", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("suppresses onClick when disabled (relationships.blocksWhen: disabled)", () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>
    );
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("suppresses onClick and announces aria-busy when loading (relationships.blocksWhen: loading)", () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>
    );
    const button = screen.getByRole("button");
    expect(button.getAttribute("aria-busy")).toBe("true");
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("forwards refs to the underlying <button>", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Save</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it("defaults type to 'button' so it never accidentally submits a form", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button").getAttribute("type")).toBe("button");
  });

  it("exposes the variant axis on data-variant for token-driven styling", () => {
    render(<Button variant="destructive">Delete</Button>);
    expect(screen.getByRole("button").getAttribute("data-variant")).toBe("destructive");
  });

  it("exposes the size axis on data-size for token-driven styling", () => {
    render(<Button size="sm">Save</Button>);
    expect(screen.getByRole("button").getAttribute("data-size")).toBe("sm");
  });
});
