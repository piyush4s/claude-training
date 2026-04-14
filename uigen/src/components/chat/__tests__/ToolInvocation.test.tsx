import { test, expect, describe, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocation } from "../ToolInvocation";

afterEach(() => {
  cleanup();
});

describe("ToolInvocation", () => {
  describe("Rendering states", () => {
    test("renders with spinner when state is 'call'", () => {
      const toolInvocation = {
        toolCallId: "123",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "call" as const,
      };

      render(<ToolInvocation toolInvocation={toolInvocation} />);

      expect(screen.getByText("Creating App.jsx")).toBeDefined();
      expect(screen.getByLabelText("In progress")).toBeDefined();
    });

    test("renders with green dot when state is 'result'", () => {
      const toolInvocation = {
        toolCallId: "123",
        toolName: "str_replace_editor",
        args: { command: "str_replace", path: "/Button.tsx" },
        state: "result" as const,
        result: "Success",
      };

      render(<ToolInvocation toolInvocation={toolInvocation} />);

      expect(screen.getByText("Editing Button.tsx")).toBeDefined();
      expect(screen.getByLabelText("Complete")).toBeDefined();
    });

    test("renders spinner when state is 'partial-call'", () => {
      const toolInvocation = {
        toolCallId: "123",
        toolName: "str_replace_editor",
        args: { command: "insert", path: "/utils.ts" },
        state: "partial-call" as const,
      };

      const { container } = render(
        <ToolInvocation toolInvocation={toolInvocation} />
      );

      expect(screen.getByText("Updating utils.ts")).toBeDefined();
      expect(container.querySelector('[aria-label="In progress"]')).toBeDefined();
    });

    test("renders spinner when result is falsy", () => {
      const toolInvocation = {
        toolCallId: "123",
        toolName: "str_replace_editor",
        args: { command: "view", path: "/App.jsx" },
        state: "result" as const,
        result: null,
      };

      const { container } = render(
        <ToolInvocation toolInvocation={toolInvocation} />
      );

      expect(screen.getByText("Viewing App.jsx")).toBeDefined();
      expect(container.querySelector('[aria-label="In progress"]')).toBeDefined();
    });
  });

  describe("str_replace_editor tool", () => {
    test("renders create command message", () => {
      const toolInvocation = {
        toolCallId: "1",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/src/components/Card.tsx" },
        state: "result" as const,
        result: "Created",
      };

      render(<ToolInvocation toolInvocation={toolInvocation} />);

      expect(screen.getByText("Creating Card.tsx")).toBeDefined();
    });

    test("renders str_replace command message", () => {
      const toolInvocation = {
        toolCallId: "2",
        toolName: "str_replace_editor",
        args: { command: "str_replace", path: "/src/App.jsx" },
        state: "call" as const,
      };

      render(<ToolInvocation toolInvocation={toolInvocation} />);

      expect(screen.getByText("Editing App.jsx")).toBeDefined();
    });

    test("renders insert command message", () => {
      const toolInvocation = {
        toolCallId: "3",
        toolName: "str_replace_editor",
        args: { command: "insert", path: "/src/index.ts" },
        state: "result" as const,
        result: "Inserted",
      };

      render(<ToolInvocation toolInvocation={toolInvocation} />);

      expect(screen.getByText("Updating index.ts")).toBeDefined();
    });

    test("renders view command message", () => {
      const toolInvocation = {
        toolCallId: "4",
        toolName: "str_replace_editor",
        args: { command: "view", path: "/src/utils/helper.ts" },
        state: "call" as const,
      };

      render(<ToolInvocation toolInvocation={toolInvocation} />);

      expect(screen.getByText("Viewing helper.ts")).toBeDefined();
    });

    test("renders undo_edit command message", () => {
      const toolInvocation = {
        toolCallId: "5",
        toolName: "str_replace_editor",
        args: { command: "undo_edit", path: "/src/App.jsx" },
        state: "result" as const,
        result: "Undone",
      };

      render(<ToolInvocation toolInvocation={toolInvocation} />);

      expect(screen.getByText("Undoing changes to App.jsx")).toBeDefined();
    });
  });

  describe("file_manager tool", () => {
    test("renders rename command message", () => {
      const toolInvocation = {
        toolCallId: "6",
        toolName: "file_manager",
        args: {
          command: "rename",
          path: "/src/OldComponent.tsx",
          new_path: "/src/NewComponent.tsx",
        },
        state: "result" as const,
        result: { success: true },
      };

      render(<ToolInvocation toolInvocation={toolInvocation} />);

      expect(
        screen.getByText("Renaming OldComponent.tsx → NewComponent.tsx")
      ).toBeDefined();
    });

    test("renders delete command message", () => {
      const toolInvocation = {
        toolCallId: "7",
        toolName: "file_manager",
        args: { command: "delete", path: "/src/Unused.tsx" },
        state: "call" as const,
      };

      render(<ToolInvocation toolInvocation={toolInvocation} />);

      expect(screen.getByText("Deleting Unused.tsx")).toBeDefined();
    });
  });

  describe("Edge cases", () => {
    test("handles missing path gracefully", () => {
      const toolInvocation = {
        toolCallId: "8",
        toolName: "str_replace_editor",
        args: { command: "create" },
        state: "call" as const,
      };

      render(<ToolInvocation toolInvocation={toolInvocation} />);

      expect(screen.getByText("Creating file")).toBeDefined();
    });

    test("handles unknown command gracefully", () => {
      const toolInvocation = {
        toolCallId: "9",
        toolName: "str_replace_editor",
        args: { command: "unknown", path: "/src/App.jsx" },
        state: "result" as const,
        result: "Done",
      };

      render(<ToolInvocation toolInvocation={toolInvocation} />);

      expect(screen.getByText("Modifying App.jsx")).toBeDefined();
    });

    test("handles unknown tool name", () => {
      const toolInvocation = {
        toolCallId: "10",
        toolName: "unknown_tool",
        args: { command: "process", path: "/src/data.json" },
        state: "call" as const,
      };

      render(<ToolInvocation toolInvocation={toolInvocation} />);

      expect(screen.getByText("unknown_tool")).toBeDefined();
    });

    test("handles empty args", () => {
      const toolInvocation = {
        toolCallId: "11",
        toolName: "str_replace_editor",
        args: {},
        state: "result" as const,
        result: "Done",
      };

      render(<ToolInvocation toolInvocation={toolInvocation} />);

      expect(screen.getByText("Modifying file")).toBeDefined();
    });
  });

  describe("Styling and accessibility", () => {
    test("applies correct CSS classes", () => {
      const toolInvocation = {
        toolCallId: "12",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "result" as const,
        result: "Created",
      };

      const { container } = render(
        <ToolInvocation toolInvocation={toolInvocation} />
      );

      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper.className).toContain("inline-flex");
      expect(wrapper.className).toContain("items-center");
      expect(wrapper.className).toContain("gap-2");
      expect(wrapper.className).toContain("bg-neutral-50");
      expect(wrapper.className).toContain("rounded-lg");
      expect(wrapper.className).toContain("border-neutral-200");
    });

    test("has accessible spinner label", () => {
      const toolInvocation = {
        toolCallId: "13",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "call" as const,
      };

      const { container } = render(
        <ToolInvocation toolInvocation={toolInvocation} />
      );

      const spinner = container.querySelector('[aria-label="In progress"]');
      expect(spinner).toBeDefined();
      expect(spinner?.tagName).toBe("svg");
    });

    test("has accessible completion indicator label", () => {
      const toolInvocation = {
        toolCallId: "14",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "result" as const,
        result: "Created",
      };

      const { container } = render(
        <ToolInvocation toolInvocation={toolInvocation} />
      );

      const completionDot = container.querySelector('[aria-label="Complete"]');
      expect(completionDot).toBeDefined();
      expect(completionDot?.className).toContain("bg-emerald-500");
    });
  });
});
